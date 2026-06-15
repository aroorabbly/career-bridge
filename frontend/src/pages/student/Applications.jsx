import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Calendar, ExternalLink, Building2 } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/applications/my-applications').then(res => setApplications(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>My Applications</h1>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['all', 'Applied', 'Shortlisted', 'Selected', 'Rejected'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f)}>
            {f === 'all' ? `All (${applications.length})` : `${f} (${applications.filter(a => a.status === f).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-tertiary)' }}>No applications found</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Company</th>
                <th>Type</th>
                <th>Status</th>
                <th>Interview</th>
                <th>Applied</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(app => (
                <tr key={app.id}>
                  <td style={{ fontWeight: 600 }}>{app.job_title}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Building2 size={14} style={{ color: 'var(--text-tertiary)' }} />
                      {app.company_name}
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{app.job_type}</span></td>
                  <td><span className={`badge status-${app.status.toLowerCase()}`}>{app.status}</span></td>
                  <td>
                    {app.interview_date ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
                        <Calendar size={14} style={{ color: 'var(--primary)' }} />
                        {new Date(app.interview_date).toLocaleDateString()}
                        {app.meeting_link && (
                          <a href={app.meeting_link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    ) : <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>—</span>}
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>
                    {new Date(app.applied_at).toLocaleDateString()}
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

export default Applications;
