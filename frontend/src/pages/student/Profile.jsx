import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { Save, Upload, User, Camera, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/students/profile');
      setProfile(res.data);
      reset(res.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await api.put('/students/profile', data);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      return toast.error('Only image files are allowed');
    }
    if (file.size > 2 * 1024 * 1024) {
      return toast.error('Avatar must be under 2MB');
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await api.post('/students/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(prev => ({ ...prev, avatar_url: res.data.avatar_url }));
      toast.success('Profile picture updated!');
    } catch (error) {
      toast.error('Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      // 1. Upload to backend
      const res = await api.post('/students/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(prev => ({ ...prev, resume_url: res.data.resume_url }));
      toast.success('Resume uploaded successfully');

      // 2. Send to AI for parsing
      toast('AI is analyzing your resume...', { icon: '🤖' });
      const aiRes = await api.post('/ai/parse-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const extractedSkills = aiRes.data.skills || [];
      if (extractedSkills.length > 0) {
        // 3. Save extracted skills
        await api.post('/students/skills/bulk', { skills: extractedSkills });
        toast.success(
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={16} style={{ color: '#10b981' }} />
            <span>AI extracted {extractedSkills.length} new skills!</span>
          </div>
        );
        fetchProfile(); // Refresh to show new skills if displayed elsewhere
      }

    } catch (error) {
      console.error(error);
      toast.error('Failed to process resume completely');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ paddingTop: '1rem', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Cover / Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
        height: '160px', borderRadius: '16px 16px 0 0', position: 'relative',
        marginBottom: '4rem'
      }}>
        <div style={{
          position: 'absolute', bottom: '-50px', left: '2rem',
          display: 'flex', alignItems: 'flex-end', gap: '1.5rem'
        }}>
          {/* Avatar Upload */}
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '120px', height: '120px', borderRadius: '50%',
              background: 'var(--bg-secondary)', border: '4px solid var(--bg-primary)',
              overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
            }}>
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <User size={48} style={{ color: 'var(--text-tertiary)' }} />
              )}
            </div>
            
            <button
              onClick={() => document.getElementById('avatar-upload').click()}
              className="btn btn-icon"
              style={{
                position: 'absolute', bottom: 0, right: 0,
                background: 'var(--primary)', color: 'white',
                border: '4px solid var(--bg-primary)', padding: '0.5rem',
                borderRadius: '50%', width: '40px', height: '40px'
              }}
              disabled={uploadingAvatar}
            >
              {uploadingAvatar ? <LoadingSpinner size="sm" /> : <Camera size={16} />}
            </button>
            <input id="avatar-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarUpload} />
          </div>
          <div style={{ paddingBottom: '0.5rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{profile?.full_name}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{profile?.branch} • Class of {profile?.graduation_year}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', padding: '0 1rem' }}>
        {/* Profile Form */}
        <div className="card glass-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={20} style={{ color: 'var(--primary)' }} /> Personal Information
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Full Name</label>
              <input className={`input ${errors.full_name ? 'input-error' : ''}`}
                {...register('full_name', { required: 'Required' })} />
              {errors.full_name && <span className="error-text">{errors.full_name.message}</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label>Phone</label>
                <input className="input" {...register('phone')} />
              </div>
              <div className="input-group">
                <label>Branch</label>
                <input className="input" {...register('branch')} />
              </div>
            </div>
            <div className="input-group">
              <label>Graduation Year</label>
              <input className="input" type="number" {...register('graduation_year')} />
            </div>
            <div className="input-group">
              <label>Bio</label>
              <textarea className="input" rows={3} placeholder="Tell us about yourself..." {...register('bio')} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Resume Upload */}
        <div className="card glass-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Upload size={20} style={{ color: 'var(--primary)' }} /> Resume & AI Analysis
          </h2>
          <div style={{
            border: '2px dashed var(--border)', borderRadius: '12px',
            padding: '2.5rem 2rem', textAlign: 'center',
            background: 'var(--bg-secondary)', cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative', overflow: 'hidden'
          }}
            onClick={() => document.getElementById('resume-upload').click()}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--bg-primary)'; }}
            onDragLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-secondary)'; }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.background = 'var(--bg-secondary)';
              const file = e.dataTransfer.files[0];
              if (file) {
                const input = document.getElementById('resume-upload');
                const dt = new DataTransfer();
                dt.items.add(file);
                input.files = dt.files;
                handleResumeUpload({ target: { files: [file] } });
              }
            }}
          >
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'inline-flex', background: 'var(--primary-light)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
                <Upload size={32} style={{ color: 'var(--primary)' }} />
              </div>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1.125rem' }}>
                {uploading ? 'Analyzing Resume...' : 'Upload your Resume'}
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Drag and drop or click here.<br/>
                <span style={{ color: 'var(--primary)', fontWeight: 500 }}><Sparkles size={12} style={{display:'inline', marginRight:'2px'}}/> AI will automatically extract your skills!</span>
              </p>
            </div>
            {uploading && (
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: 'var(--border)' }}>
                <div className="progress-bar-fill" style={{ width: '100%', animation: 'loading 2s infinite ease-in-out', background: 'var(--primary)' }} />
              </div>
            )}
            <input id="resume-upload" type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleResumeUpload} />
          </div>

          {profile?.resume_url && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', borderRadius: '12px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ background: '#ef444420', padding: '0.5rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '1.25rem' }}>📄</span>
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Current Resume</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>PDF Document</p>
                </div>
              </div>
              <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary">View File</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
