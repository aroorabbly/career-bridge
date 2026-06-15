import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, Loader, GraduationCap, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Please enter your email');

    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email, role });
      toast.success('If an account exists, a reset code has been sent.');
      navigate('/reset-password', { state: { email, role } });
    } catch (error) {
      // Don't leak existence explicitly if possible, but handle network errors
      toast.error(error.response?.data?.error || 'Failed to request reset code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem', background: 'var(--bg-secondary)'
    }}>
      <div className="animate-fade-in card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
          <ArrowLeft size={16} style={{ marginRight: '0.5rem' }} /> Back to login
        </Link>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Forgot password?</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            No worries, we'll send you reset instructions.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {[
            { id: 'student', label: 'Student', icon: GraduationCap, color: '#0A66C2' },
            { id: 'company', label: 'Company', icon: Building2, color: '#334155' },
          ].map(r => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              style={{
                padding: '0.75rem', borderRadius: '10px',
                border: `2px solid ${role === r.id ? r.color : 'var(--border)'}`,
                background: role === r.id ? `${r.color}10` : 'transparent',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                color: role === r.id ? r.color : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s'
              }}
            >
              <r.icon size={18} /> {r.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="input-group">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input
                type="email"
                className="input"
                style={{ paddingLeft: '2.75rem' }}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <Loader size={20} className="animate-spin" /> : 'Send reset instructions'}
            {!loading && <ArrowRight size={20} style={{ marginLeft: '0.5rem' }} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
