import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, GraduationCap, Building2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    if (data.password !== data.confirm_password) {
      return toast.error("Passwords do not match");
    }
    setLoading(true);
    try {
      const payload = { ...data, role };
      const response = await authRegister(payload);
      toast.success(response.message || 'Account created successfully!');
      navigate('/verify-email', { state: { email: data.email, role } });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem', background: 'var(--bg-secondary)'
    }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: '500px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem', color: '#fff'
          }}>
            <UserPlus size={28} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Create Account
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Join CareerBridge today</p>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          {/* Role Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              { id: 'student', label: 'I\'m a Student', icon: GraduationCap, desc: 'Looking for jobs', color: '#6366f1' },
              { id: 'company', label: 'I\'m a Company', icon: Building2, desc: 'Hiring talent', color: '#06b6d4' },
            ].map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  border: `2px solid ${role === r.id ? r.color : 'var(--border)'}`,
                  background: role === r.id ? `${r.color}10` : 'transparent',
                  cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.375rem',
                  transition: 'all 0.2s', color: role === r.id ? r.color : 'var(--text-secondary)',
                }}
              >
                <r.icon size={24} />
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{r.label}</span>
                <span style={{ fontSize: '0.6875rem', opacity: 0.7 }}>{r.desc}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {role === 'student' ? (
              <>
                <div className="input-group">
                  <label>Full Name</label>
                  <input className={`input ${errors.full_name ? 'input-error' : ''}`} placeholder="John Doe"
                    {...register('full_name', { required: 'Full name is required' })} />
                  {errors.full_name && <span className="error-text">{errors.full_name.message}</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label>Branch</label>
                    <input className="input" placeholder="Computer Science" {...register('branch')} />
                  </div>
                  <div className="input-group">
                    <label>Graduation Year</label>
                    <input className={`input ${errors.graduation_year ? 'input-error' : ''}`} type="number" placeholder="2026" 
                      {...register('graduation_year', { valueAsNumber: true, required: 'Graduation year is required' })} />
                    {errors.graduation_year && <span className="error-text">{errors.graduation_year.message}</span>}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="input-group">
                  <label>Company Name</label>
                  <input className={`input ${errors.company_name ? 'input-error' : ''}`} placeholder="TechCorp Inc."
                    {...register('company_name', { required: 'Company name is required' })} />
                  {errors.company_name && <span className="error-text">{errors.company_name.message}</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label>Industry</label>
                    <input className="input" placeholder="Technology" {...register('industry')} />
                  </div>
                  <div className="input-group">
                    <label>Website</label>
                    <input className="input" placeholder="https://example.com" {...register('website')} />
                  </div>
                </div>
              </>
            )}

            <div className="input-group">
              <label>Email</label>
              <input type="email" className={`input ${errors.email ? 'input-error' : ''}`} placeholder="you@example.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/, message: 'Invalid email' } })} />
              {errors.email && <span className="error-text">{errors.email.message}</span>}
            </div>

            <div className="input-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.password ? 'input-error' : ''}`}
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  placeholder="Min. 8 characters, special char"
                  {...register('password', { 
                    required: 'Password is required', 
                    minLength: { value: 8, message: 'Min 8 characters' },
                    pattern: { value: /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/, message: 'Must contain uppercase, lowercase, number, and special character' }
                  })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: 0 }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="error-text">{errors.password.message}</span>}
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.confirm_password ? 'input-error' : ''}`}
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  placeholder="Confirm password"
                  {...register('confirm_password', { required: 'Please confirm your password' })}
                />
              </div>
              {errors.confirm_password && <span className="error-text">{errors.confirm_password.message}</span>}
            </div>

            <div className="input-group">
              <label>Phone</label>
              <input className={`input ${errors.phone ? 'input-error' : ''}`} placeholder="+91 9876543210" 
                {...register('phone', { required: 'Phone number is required' })} />
              {errors.phone && <span className="error-text">{errors.phone.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
