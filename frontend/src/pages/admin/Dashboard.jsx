import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Users, Building2, Briefcase, FileText, TrendingUp, Award } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setStats(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const cards = [
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users, color: '#6366f1', bg: '#eef2ff' },
    { label: 'Total Companies', value: stats?.totalCompanies || 0, icon: Building2, color: '#06b6d4', bg: '#cffafe' },
    { label: 'Total Jobs', value: stats?.totalJobs || 0, icon: Briefcase, color: '#10b981', bg: '#d1fae5' },
    { label: 'Total Applications', value: stats?.totalApplications || 0, icon: FileText, color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Placement Rate', value: `${stats?.placementRate || 0}%`, icon: TrendingUp, color: '#8b5cf6', bg: '#ede9fe' },
    { label: 'Students Selected', value: stats?.totalSelected || 0, icon: Award, color: '#ec4899', bg: '#fce7f3' },
  ];

  const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const statusData = (stats?.statusDistribution || []).map((item, i) => ({
    name: item.status,
    value: item.count,
    fill: COLORS[i % COLORS.length]
  }));

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '2rem' }}>Admin Dashboard</h1>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {cards.map((card, i) => (
          <div key={i} className="stat-card animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: card.color, borderRadius: '16px 16px 0 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{card.label}</p>
                <p style={{ fontSize: '1.75rem', fontWeight: 800, color: card.color }}>{card.value}</p>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <card.icon size={22} style={{ color: card.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Top Skills Bar Chart */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Top Skills Among Students</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={(stats?.topSkills || []).slice(0, 8)} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis dataKey="skill_name" type="category" width={90} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="student_count" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Application Status Pie */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Applications by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hiring Trends */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Hiring Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={stats?.hiringTrends || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
            <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="Applications" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Most Applied Jobs */}
      <div className="card" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Most Applied Jobs</h3>
        <div className="table-container" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr><th>Job Title</th><th>Company</th><th>Applications</th></tr>
            </thead>
            <tbody>
              {(stats?.mostAppliedJobs || []).map((job, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{job.title}</td>
                  <td>{job.company_name}</td>
                  <td><span className="badge badge-primary">{job.application_count}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
