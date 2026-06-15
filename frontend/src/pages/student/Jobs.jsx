import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Search, MapPin, Clock, DollarSign, Briefcase, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Jobs = () => {
  const { isAuthenticated, user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [applying, setApplying] = useState(null);

  useEffect(() => { fetchJobs(); }, [page, jobType]);
  useEffect(() => {
    if (isAuthenticated && user?.role === 'student') fetchSavedJobs();
  }, [isAuthenticated]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, search, job_type: jobType || undefined };
      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs || []);
      setPagination(res.data.pagination || {});
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally { setLoading(false); }
  };

  const fetchSavedJobs = async () => {
    try {
      const res = await api.get('/students/saved-jobs');
      setSavedJobs(new Set(res.data.map(j => j.id)));
    } catch {}
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const toggleSave = async (jobId) => {
    if (!isAuthenticated) return toast.error('Please login to save jobs');
    try {
      if (savedJobs.has(jobId)) {
        await api.delete(`/students/saved-jobs/${jobId}`);
        setSavedJobs(prev => { const n = new Set(prev); n.delete(jobId); return n; });
        toast.success('Job unsaved');
      } else {
        await api.post('/students/saved-jobs', { job_id: jobId });
        setSavedJobs(prev => new Set(prev).add(jobId));
        toast.success('Job saved');
      }
    } catch { toast.error('Failed to save job'); }
  };

  const applyForJob = async (jobId) => {
    if (!isAuthenticated) return toast.error('Please login to apply');
    setApplying(jobId);
    try {
      await api.post('/applications', { job_id: jobId });
      toast.success('Application submitted!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to apply');
    } finally { setApplying(null); }
  };

  const parseSkills = (skills) => {
    if (!skills) return [];
    if (typeof skills === 'string') {
      try { return JSON.parse(skills); } catch { return []; }
    }
    return skills;
  };

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Browse Jobs</h1>

      {/* Search & Filters */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input className="input" style={{ width: '100%', paddingLeft: '2.25rem' }}
              placeholder="Search jobs, companies..." value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input" value={jobType} onChange={(e) => { setJobType(e.target.value); setPage(1); }}
            style={{ minWidth: '150px' }}>
            <option value="">All Types</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Internship">Internship</option>
            <option value="Contract">Contract</option>
          </select>
          <button type="submit" className="btn btn-primary"><Search size={16} /> Search</button>
        </form>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {jobs.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
              <Briefcase size={48} style={{ color: 'var(--text-tertiary)', marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No jobs found</p>
              <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search or filters</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
              {jobs.map((job, i) => {
                const skills = parseSkills(job.required_skills);
                return (
                  <div key={job.id} className="card animate-fade-in" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', animationDelay: `${i * 0.05}s` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{job.title}</h3>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 500 }}>{job.company_name}</p>
                      </div>
                      {isAuthenticated && user?.role === 'student' && (
                        <button onClick={() => toggleSave(job.id)} className="btn btn-icon btn-ghost" style={{ padding: '0.25rem' }}>
                          {savedJobs.has(job.id) ? <BookmarkCheck size={18} style={{ color: 'var(--primary)' }} /> : <Bookmark size={18} />}
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {job.location && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={14} /> {job.location}</span>}
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Briefcase size={14} /> {job.job_type}</span>
                      {job.salary && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><DollarSign size={14} /> {job.salary}</span>}
                    </div>

                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem', flex: 1,
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {job.description}
                    </p>

                    {skills.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1rem' }}>
                        {skills.slice(0, 4).map((s, i) => (
                          <span key={i} className="badge badge-primary">{s}</span>
                        ))}
                        {skills.length > 4 && <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}>+{skills.length - 4}</span>}
                      </div>
                    )}

                    {job.deadline && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={12} /> Deadline: {new Date(job.deadline).toLocaleDateString()}
                      </p>
                    )}

                    {isAuthenticated && user?.role === 'student' && (
                      <button className="btn btn-primary btn-sm" style={{ width: '100%' }}
                        onClick={() => applyForJob(job.id)} disabled={applying === job.id}>
                        <Send size={14} /> {applying === job.id ? 'Applying...' : 'Apply Now'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '2rem' }}>
              <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft size={16} /> Prev
              </button>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', padding: '0 1rem' }}>
                Page {page} of {pagination.totalPages}
              </span>
              <button className="btn btn-secondary btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;
