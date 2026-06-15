import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Briefcase, Users, CheckCircle2, CalendarClock, TrendingUp, PlusCircle, ArrowRight } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/companies/dashboard').then(res => setStats(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const cards = [
    { label: 'Total Jobs Posted', value: stats?.totalJobs || 0, icon: Briefcase, color: '#6366f1', bg: '#eef2ff' },
    { label: 'Active Jobs', value: stats?.activeJobs || 0, icon: TrendingUp, color: '#10b981', bg: '#d1fae5' },
    { label: 'Total Applicants', value: stats?.totalApplicants || 0, icon: Users, color: '#06b6d4', bg: '#cffafe' },
    { label: 'Shortlisted', value: stats?.shortlisted || 0, icon: CheckCircle2, color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Upcoming Interviews', value: stats?.upcomingInterviews || 0, icon: CalendarClock, color: '#8b5cf6', bg: '#ede9fe' },
  ];

  return (
    <div style={{ paddingTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
            Welcome, {user?.company_name} 🏢
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Here's your recruitment overview.</p>
        </div>
        <Link to="/company/post-job" className="btn btn-primary"><PlusCircle size={16} /> Post New Job</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {cards.map((card, i) => (
          <div key={i} className="stat-card animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: card.color, borderRadius: '16px 16px 0 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{card.label}</p>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: card.color }}>{card.value}</p>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <card.icon size={22} style={{ color: card.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <Link to="/company/manage-jobs" className="card" style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: '#6366f115', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={24} style={{ color: '#6366f1' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Manage Jobs</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Edit, activate, or remove job postings</p>
          </div>
          <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
        </Link>

        <Link to="/company/applicants" className="card" style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: '#06b6d415', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} style={{ color: '#06b6d4' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>View Applicants</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Review and shortlist candidates</p>
          </div>
          <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
        </Link>

        <Link to="/company/interviews" className="card" style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: '#8b5cf615', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CalendarClock size={24} style={{ color: '#8b5cf6' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Interviews</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Schedule and manage interviews</p>
          </div>
          <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
