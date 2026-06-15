import { useState, useEffect } from 'react';
import api from '../../services/api';
import { CheckCircle, XCircle, FileText, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Applicants = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    api.get('/jobs/company/my-jobs').then(res => {
      setJobs(res.data);
      if (res.data.length > 0) selectJob(res.data[0].id);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const selectJob = async (jobId) => {
    setSelectedJob(jobId);
    setLoadingApplicants(true);
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setApplicants(res.data);
    } catch { toast.error('Failed to load applicants'); }
    finally { setLoadingApplicants(false); }
  };

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      toast.success(`Applicant ${status.toLowerCase()}`);
    } catch { toast.error('Failed to update status'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Applicants</h1>

      {/* Job Selector */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {jobs.map(job => (
          <button key={job.id}
            className={`btn btn-sm ${selectedJob === job.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => selectJob(job.id)}>
            {job.title} ({job.applicant_count || 0})
          </button>
        ))}
      </div>

      {loadingApplicants ? <LoadingSpinner /> : (
        applicants.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            <p>No applicants for this job yet</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Branch</th>
                  <th>Skills</th>
                  <th>Status</th>
                  <th>Resume</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map(app => (
                  <tr key={app.id}>
                    <td style={{ fontWeight: 600 }}>{app.full_name}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{app.email}</td>
                    <td>{app.branch || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', maxWidth: '200px' }}>
                        {(app.skills || '').split(',').slice(0, 3).map((s, i) => s.trim() && (
                          <span key={i} className="badge badge-primary" style={{ fontSize: '0.6875rem' }}>{s.trim()}</span>
                        ))}
                      </div>
                    </td>
                    <td><span className={`badge status-${app.status.toLowerCase()}`}>{app.status}</span></td>
                    <td>
                      {app.resume_url ? (
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                          <FileText size={14} /> View
                        </a>
                      ) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        {app.status !== 'Shortlisted' && app.status !== 'Selected' && (
                          <button className="btn btn-sm btn-success" onClick={() => updateStatus(app.id, 'Shortlisted')}>
                            <CheckCircle size={14} /> Shortlist
                          </button>
                        )}
                        {app.status === 'Shortlisted' && (
                          <button className="btn btn-sm btn-success" onClick={() => updateStatus(app.id, 'Selected')}>
                            <CheckCircle size={14} /> Select
                          </button>
                        )}
                        {app.status !== 'Rejected' && app.status !== 'Selected' && (
                          <button className="btn btn-sm btn-danger" onClick={() => updateStatus(app.id, 'Rejected')}>
                            <XCircle size={14} /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
};

export default Applicants;
