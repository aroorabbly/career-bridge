import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { Send, X, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills(prev => [...prev, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setSkills(prev => prev.filter(s => s !== skill));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/jobs', { ...data, required_skills: skills });
      toast.success('Job posted successfully!');
      navigate('/company/manage-jobs');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to post job');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Post New Job</h1>

      <div className="card" style={{ padding: '2rem', maxWidth: '700px' }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="input-group">
            <label>Job Title *</label>
            <input className={`input ${errors.title ? 'input-error' : ''}`} placeholder="e.g. Full Stack Developer"
              {...register('title', { required: 'Job title is required' })} />
            {errors.title && <span className="error-text">{errors.title.message}</span>}
          </div>

          <div className="input-group">
            <label>Description *</label>
            <textarea className={`input ${errors.description ? 'input-error' : ''}`} rows={5}
              placeholder="Describe the role, responsibilities, and requirements..."
              {...register('description', { required: 'Description is required' })} />
            {errors.description && <span className="error-text">{errors.description.message}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label>Location</label>
              <input className="input" placeholder="e.g. Bangalore, India" {...register('location')} />
            </div>
            <div className="input-group">
              <label>Job Type</label>
              <select className="input" {...register('job_type')}>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label>Salary</label>
              <input className="input" placeholder="e.g. ₹8,00,000 - ₹12,00,000" {...register('salary')} />
            </div>
            <div className="input-group">
              <label>Application Deadline</label>
              <input className="input" type="date" {...register('deadline')} />
            </div>
          </div>

          {/* Required Skills */}
          <div className="input-group">
            <label>Required Skills</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="input" style={{ flex: 1 }} placeholder="Type a skill and press Add"
                value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
              <button type="button" className="btn btn-secondary" onClick={addSkill}><Plus size={16} /> Add</button>
            </div>
            {skills.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.5rem' }}>
                {skills.map(s => (
                  <span key={s} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                    padding: '0.375rem 0.75rem', borderRadius: '999px',
                    background: 'var(--primary-50)', color: 'var(--primary)',
                    fontSize: '0.8125rem', fontWeight: 500
                  }}>
                    {s}
                    <button type="button" onClick={() => removeSkill(s)} style={{
                      background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', padding: 0, display: 'flex'
                    }}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: '0.5rem' }}>
            <Send size={16} /> {loading ? 'Posting...' : 'Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostJob;
