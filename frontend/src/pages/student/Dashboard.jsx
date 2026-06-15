import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { FileText, Clock, CheckCircle2, XCircle, Star, Briefcase, Sparkles, ArrowRight } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appsRes, jobsRes] = await Promise.all([
        api.get('/applications/my-applications'),
        api.get('/jobs?limit=5')
      ]);
      setApplications(appsRes.data);
      setRecentJobs(jobsRes.data.jobs || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const stats = [
    { label: 'Total Applications', value: applications.length, icon: FileText, color: '#6366f1', bg: '#eef2ff' },
    { label: 'Pending', value: applications.filter(a => a.status === 'Applied').length, icon: Clock, color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Shortlisted', value: applications.filter(a => a.status === 'Shortlisted').length, icon: Star, color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Selected', value: applications.filter(a => a.status === 'Selected').length, icon: CheckCircle2, color: '#10b981', bg: '#d1fae5' },
    { label: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length, icon: XCircle, color: '#ef4444', bg: '#fee2e2' },
  ];

  return (
    <div style={{ paddingTop: '1rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
          Welcome back, {user?.full_name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Here's what's happening with your job search.</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {stats.map((stat, i) => (
          <div key={i} className="stat-card animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: stat.color, borderRadius: '16px 16px 0 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{stat.label}</p>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: stat.color }}>{stat.value}</p>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={22} style={{ color: stat.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Applications */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)' }}>Recent Applications</h2>
            <Link to="/student/applications" style={{ color: 'var(--primary)', fontSize: '0.8125rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {applications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-tertiary)' }}>
              <Briefcase size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
              <p>No applications yet</p>
              <Link to="/student/jobs" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>Browse Jobs</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {applications.slice(0, 5).map(app => (
                <div key={app.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-secondary)', gap: '0.75rem'
                }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.job_title}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{app.company_name}</p>
                  </div>
                  <span className={`badge status-${app.status.toLowerCase()}`}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Jobs */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)' }}>Latest Jobs</h2>
            <Link to="/student/jobs" style={{ color: 'var(--primary)', fontSize: '0.8125rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Browse All <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentJobs.map(job => (
              <div key={job.id} style={{
                padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-secondary)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem'
              }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{job.company_name} • {job.location}</p>
                </div>
                <span className="badge badge-primary" style={{ whiteSpace: 'nowrap' }}>{job.job_type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI CTA */}
      <div className="card" style={{
        marginTop: '1.5rem', padding: '1.5rem',
        background: 'linear-gradient(135deg, #6366f115, #06b6d415)',
        border: '1px solid var(--primary-100)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Sparkles size={24} style={{ color: 'var(--primary)' }} />
          <div>
            <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Get AI-Powered Recommendations</p>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>See how your skills match with job requirements and get personalized learning paths.</p>
          </div>
        </div>
        <Link to="/student/recommendations" className="btn btn-primary">View Insights <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
};

export default Dashboard;
