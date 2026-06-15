import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Bookmark, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const SavedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/saved-jobs').then(res => setJobs(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const unsaveJob = async (jobId) => {
    try {
      await api.delete(`/students/saved-jobs/${jobId}`);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      toast.success('Job removed from saved');
    } catch { toast.error('Failed to remove job'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
        Saved Jobs ({jobs.length})
      </h1>
      {jobs.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Bookmark size={48} style={{ color: 'var(--text-tertiary)', opacity: 0.5, marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-tertiary)' }}>No saved jobs yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {jobs.map(job => (
            <div key={job.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{job.title}</h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{job.company_name} • {job.location} • {job.job_type}</p>
              </div>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => unsaveJob(job.id)}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
