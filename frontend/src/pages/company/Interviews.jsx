import { useState, useEffect } from 'react';
import api from '../../services/api';
import { CalendarClock, Plus, ExternalLink, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Interviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ application_id: '', interview_date: '', interview_time: '', meeting_link: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/interviews/company'),
      api.get('/applications/company/all')
    ]).then(([intRes, appRes]) => {
      setInterviews(intRes.data);
      setApplications(appRes.data.filter(a => a.status !== 'Rejected'));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/interviews', form);
      toast.success('Interview scheduled!');
      setShowForm(false);
      setForm({ application_id: '', interview_date: '', interview_time: '', meeting_link: '', notes: '' });
      const res = await api.get('/interviews/company');
      setInterviews(res.data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to schedule interview');
    } finally { setSubmitting(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ paddingTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>Interviews</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Schedule Interview
        </button>
      </div>

      {/* Schedule Form */}
      {showForm && (
        <div className="card animate-fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem' }}>Schedule New Interview</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Select Applicant</label>
              <select className="input" required value={form.application_id} onChange={e => setForm({ ...form, application_id: e.target.value })}>
                <option value="">Choose an applicant...</option>
                {applications.map(app => (
                  <option key={app.id} value={app.id}>{app.full_name} — {app.job_title}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label>Date</label>
                <input className="input" type="date" required value={form.interview_date} onChange={e => setForm({ ...form, interview_date: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Time</label>
                <input className="input" type="time" required value={form.interview_time} onChange={e => setForm({ ...form, interview_time: e.target.value })} />
              </div>
            </div>
            <div className="input-group">
              <label>Meeting Link</label>
              <input className="input" placeholder="https://meet.google.com/..." value={form.meeting_link} onChange={e => setForm({ ...form, meeting_link: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Scheduling...' : 'Schedule'}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Interview List */}
      {interviews.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
          <CalendarClock size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p>No interviews scheduled yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {interviews.map(int => (
            <div key={int.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{int.full_name}</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{int.job_title}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                    {new Date(int.interview_date).toLocaleDateString()} at {int.interview_time}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{int.email} • {int.phone}</p>
                </div>
                {int.meeting_link && (
                  <a href={int.meeting_link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                    <Video size={14} /> Join
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Interviews;
