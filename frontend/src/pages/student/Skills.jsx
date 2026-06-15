import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, X, Sparkles, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => { fetchSkills(); }, []);

  const fetchSkills = async () => {
    try {
      const [mySkills, allSkillsRes] = await Promise.all([
        api.get('/students/skills'),
        api.get('/skills')
      ]);
      setSkills(mySkills.data);
      setAllSkills(allSkillsRes.data);
    } catch (error) {
      toast.error('Failed to load skills');
    } finally { setLoading(false); }
  };

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    try {
      const res = await api.post('/students/skills', { skill_name: newSkill.trim() });
      setSkills(prev => [...prev, res.data.skill]);
      setNewSkill('');
      setSuggestions([]);
      toast.success('Skill added');
    } catch (error) {
      toast.error('Failed to add skill');
    }
  };

  const removeSkill = async (skillId) => {
    try {
      await api.delete(`/students/skills/${skillId}`);
      setSkills(prev => prev.filter(s => s.id !== skillId));
      toast.success('Skill removed');
    } catch (error) {
      toast.error('Failed to remove skill');
    }
  };

  const handleInputChange = (value) => {
    setNewSkill(value);
    if (value.length >= 2) {
      const filtered = allSkills.filter(s =>
        s.skill_name.toLowerCase().includes(value.toLowerCase()) &&
        !skills.find(ms => ms.id === s.id)
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleResumeExtract = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setParsing(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await api.post('/ai/parse-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const extractedSkills = res.data.skills || [];
      if (extractedSkills.length > 0) {
        await api.post('/students/skills/bulk', { skills: extractedSkills });
        await fetchSkills();
        toast.success(`${extractedSkills.length} skills extracted from resume`);
      } else {
        toast.error('No skills found in resume');
      }
    } catch (error) {
      toast.error('Failed to parse resume');
    } finally { setParsing(false); }
  };

  if (loading) return <LoadingSpinner />;

  const skillColors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

  return (
    <div style={{ paddingTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>My Skills</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{skills.length} skills added</p>
        </div>
        <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
          <Upload size={16} /> {parsing ? 'Extracting...' : 'Extract from Resume'}
          <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleResumeExtract} disabled={parsing} />
        </label>
      </div>

      {/* Add Skill */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Add New Skill</h3>
        <div style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}>
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="Type a skill name..."
            value={newSkill}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSkill()}
          />
          <button className="btn btn-primary" onClick={addSkill}><Plus size={16} /> Add</button>
          {suggestions.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: '80px', zIndex: 20,
              background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px',
              marginTop: '4px', boxShadow: 'var(--shadow-lg)', overflow: 'hidden'
            }}>
              {suggestions.map(s => (
                <div key={s.id} style={{
                  padding: '0.5rem 0.75rem', cursor: 'pointer', fontSize: '0.875rem',
                  color: 'var(--text-primary)', borderBottom: '1px solid var(--border)'
                }}
                  onClick={() => { setNewSkill(s.skill_name); setSuggestions([]); }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {s.skill_name}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Skills Grid */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem' }}>Your Skills</h3>
        {skills.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-tertiary)' }}>
            <Sparkles size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
            <p>No skills added yet. Start adding your skills or extract them from your resume.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {skills.map((skill, i) => {
              const color = skillColors[i % skillColors.length];
              return (
                <div key={skill.id} className="animate-fade-in" style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.5rem 0.875rem', borderRadius: '999px',
                  background: `${color}15`, border: `1px solid ${color}30`,
                  color: color, fontWeight: 500, fontSize: '0.8125rem',
                  transition: 'all 0.2s'
                }}>
                  {skill.skill_name}
                  <button onClick={() => removeSkill(skill.id)} style={{
                    background: 'none', border: 'none', cursor: 'pointer', color: color,
                    padding: 0, display: 'flex', opacity: 0.6
                  }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Skills;
