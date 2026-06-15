import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, ArrowRight, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const VerifyEmail = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { verifyEmail } = useAuth();
  
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  const email = state?.email;
  const role = state?.role;

  useEffect(() => {
    if (!email || !role) {
      navigate('/login');
    }
  }, [email, role, navigate]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error('Please enter a 6-digit code');

    setLoading(true);
    try {
      const user = await verifyEmail(email, role, otp);
      toast.success('Email verified successfully!');
      
      switch (user.role) {
        case 'student': navigate('/student/dashboard'); break;
        case 'company': navigate('/company/dashboard'); break;
        default: navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setResendLoading(true);
    try {
      await api.post('/auth/resend-otp', { email, role });
      toast.success('A new code has been sent to your email.');
      setTimer(60);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to resend code');
    } finally {
      setResendLoading(false);
    }
  };

  if (!email || !role) return null;

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem', background: 'var(--bg-secondary)'
    }}>
      <div className="animate-fade-in card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-50)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)'
          }}>
            <Mail size={32} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Check your email</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            We sent a 6-digit verification code to <br/><strong>{email}</strong>
          </p>
        </div>

        <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="input-group">
            <input
              type="text"
              maxLength="6"
              className="input"
              style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5em', padding: '1rem' }}
              placeholder="------"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading || otp.length !== 6}>
            {loading ? <Loader size={20} className="animate-spin" /> : 'Verify Email'}
            {!loading && <ArrowRight size={20} style={{ marginLeft: '0.5rem' }} />}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Didn't receive the code?{' '}
            <button 
              type="button" 
              onClick={handleResend} 
              disabled={timer > 0 || resendLoading}
              style={{ 
                background: 'none', border: 'none', color: timer > 0 ? 'var(--text-tertiary)' : 'var(--primary)', 
                fontWeight: 600, cursor: timer > 0 ? 'not-allowed' : 'pointer' 
              }}
            >
              {resendLoading ? 'Sending...' : timer > 0 ? `Resend in ${timer}s` : 'Click to resend'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
