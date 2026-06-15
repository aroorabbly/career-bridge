import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Edit2, Trash2, Users, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs/company/my-jobs').then(res => setJobs(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleActive = async (job) => {
    try {
      await api.put(`/jobs/${job.id}`, { ...job, is_active: job.is_active ? 0 : 1, required_skills: typeof job.required_skills === 'string' ? JSON.parse(job.required_skills) : job.required_skills });
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, is_active: j.is_active ? 0 : 1 } : j));
      toast.success(job.is_active ? 'Job deactivated' : 'Job activated');
    } catch { toast.error('Failed to update job'); }
  };

  const deleteJob = async (jobId) => {
    if (!confirm('Are you sure you want to delete this job?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      toast.success('Job deleted');
    } catch { toast.error('Failed to delete job'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Manage Jobs ({jobs.length})</h1>

      {jobs.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
          <p>No jobs posted yet</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Type</th>
                <th>Location</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job.id}>
                  <td style={{ fontWeight: 600 }}>{job.title}</td>
                  <td><span className="badge badge-primary">{job.job_type}</span></td>
                  <td>{job.location || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Users size={14} style={{ color: 'var(--text-tertiary)' }} /> {job.applicant_count || 0}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${job.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {job.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button className="btn btn-icon btn-ghost btn-sm" title={job.is_active ? 'Deactivate' : 'Activate'} onClick={() => toggleActive(job)}>
                        {job.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button className="btn btn-icon btn-ghost btn-sm" style={{ color: 'var(--danger)' }} title="Delete" onClick={() => deleteJob(job.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageJobs;
