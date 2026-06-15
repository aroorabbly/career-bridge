import { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { Sparkles, TrendingUp, AlertCircle, Briefcase, Zap, CheckCircle2 } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Recommendations = () => {
  const [matchResults, setMatchResults] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [skillsRes, jobsRes] = await Promise.all([
        api.get('/students/skills'),
        api.get('/jobs?limit=20')
      ]);
      setSkills(skillsRes.data);
      const studentSkills = skillsRes.data.map(s => s.skill_name);
      const jobs = jobsRes.data.jobs || [];

      const matches = await Promise.all(
        jobs.map(async (job) => {
          let jobSkills = [];
          try { jobSkills = typeof job.required_skills === 'string' ? JSON.parse(job.required_skills) : job.required_skills || []; } catch {}
          if (jobSkills.length === 0) return { ...job, matchScore: 100, missingSkills: [], recommendations: [] };
          try {
            const res = await api.post('/ai/match', { student_skills: studentSkills, job_skills: jobSkills });
            return { ...job, ...res.data };
          } catch {
            return { ...job, matchScore: 0, missingSkills: jobSkills, recommendations: [] };
          }
        })
      );

      matches.sort((a, b) => b.matchScore - a.matchScore);
      setMatchResults(matches);
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally { setLoading(false); }
  };

  const getScoreColor = (score) => score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';

  // Process data for the chart
  const chartData = useMemo(() => {
    const allMissing = {};
    const threshold = skills.length === 0 ? 0 : 40; // If no skills, analyze all jobs
    matchResults.forEach(job => {
      if(job.matchScore >= threshold) { 
        (job.missingSkills || []).forEach(s => {
          allMissing[s] = (allMissing[s] || 0) + 1;
        });
      }
    });
    return Object.entries(allMissing)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [matchResults, skills.length]);

  if (loading) return <LoadingSpinner text="AI is scanning the job market..." />;

  const topMatches = matchResults.filter(m => m.matchScore >= 80);

  return (
    <div style={{ paddingTop: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header Section */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ background: 'var(--primary-light)', padding: '0.5rem', borderRadius: '12px', color: 'white', display: 'flex' }}>
              <Sparkles size={24} />
            </span>
            AI Career Insights
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem' }}>
            Personalized job recommendations based on your {skills.length} skills.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="card glass-card animate-pop-in" style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>{topMatches.length}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginTop: '0.25rem' }}>Perfect Matches</p>
          </div>
          <div className="card glass-card animate-pop-in stagger-1" style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)', lineHeight: 1 }}>{skills.length}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginTop: '0.25rem' }}>Analyzed Skills</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {/* AI Skill Gap Analysis Chart */}
        <div className="card glass-card animate-pop-in stagger-2" style={{ padding: '1.5rem', gridColumn: '1 / -1', minHeight: '320px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} style={{ color: 'var(--secondary)' }} /> AI Skill Gap Analysis
            </h2>
            <div className="badge" style={{ background: 'var(--secondary)', color: 'white', opacity: 0.9 }}>
              <Zap size={12} style={{ marginRight: '4px' }}/> Top Missing Skills
            </div>
          </div>
          
          {chartData.length > 0 && (
            <div style={{ background: 'var(--primary-50)', border: '1px solid var(--primary-100)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <Sparkles size={20} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--primary-700)', marginBottom: '0.25rem' }}>AI Executive Summary</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Based on current market trends, mastering <strong style={{color:'var(--primary-600)'}}>{chartData[0]?.name}</strong> {chartData.length > 1 && <span>and <strong style={{color:'var(--primary-600)'}}>{chartData[1]?.name}</strong></span>} will immediately boost your resume score for up to <strong style={{color:'var(--text-primary)'}}>{chartData[0]?.count + (chartData[1]?.count || 0)}</strong> new job opportunities. Focus your learning on these highly demanded skills!
                </p>
              </div>
            </div>
          )}

          {chartData.length > 0 ? (
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 600 }} />
                  <Tooltip 
                    cursor={{fill: 'var(--bg-tertiary)'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-lg)', background: 'var(--bg-card)' }}
                    formatter={(value) => [`Missed in ${value} jobs`, 'Frequency']}
                  />
                  <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={24}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? 'var(--accent)' : 'var(--secondary)'} opacity={1 - (index * 0.15)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '220px', color: 'var(--text-tertiary)' }}>
              <CheckCircle2 size={48} style={{ color: 'var(--success)', opacity: 0.5, marginBottom: '1rem' }} />
              <p>{skills.length === 0 ? "You haven't added any skills yet. Upload your resume to extract skills!" : "You have all the required skills for these jobs!"}</p>
            </div>
          )}
        </div>
      </div>

      {/* Top Job Recommendations */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Briefcase size={22} style={{ color: 'var(--primary)' }} /> Top Matches For You
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {matchResults.slice(0, 9).map((job, i) => {
          const color = getScoreColor(job.matchScore);
          const isTopMatch = job.matchScore >= 80;
          
          return (
            <div key={job.id} className="card glass-card animate-slide-in-up" 
                 style={{ 
                   padding: '1.5rem', animationDelay: `${i * 0.1}s`,
                   borderTop: isTopMatch ? `4px solid ${color}` : undefined,
                   position: 'relative', overflow: 'hidden'
                 }}>
              
              {isTopMatch && (
                <div style={{ position: 'absolute', top: '-15px', right: '-15px', width: '60px', height: '60px', background: `${color}20`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={20} style={{ color, transform: 'translate(-5px, 5px)' }} />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem', lineHeight: 1.3 }}>{job.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>{job.company_name}</p>
                </div>
                
                <div style={{
                  background: `${color}15`, color, padding: '0.5rem', borderRadius: '12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column', flexShrink: 0, minWidth: '65px', border: `1px solid ${color}30`
                }}>
                  <span style={{ fontWeight: 900, fontSize: '1.25rem', lineHeight: 1 }}>{job.matchScore}%</span>
                  <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700 }}>Match</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>
                  <span>Skill Alignment</span>
                  <span style={{ color }}>{job.matchScore >= 80 ? 'Excellent' : job.matchScore >= 50 ? 'Good' : 'Low'}</span>
                </div>
                <div className="progress-bar" style={{ height: '6px', background: 'var(--bg-tertiary)' }}>
                  <div className="progress-bar-fill" style={{ width: `${job.matchScore}%`, background: color }} />
                </div>
              </div>

              {/* Missing Skills */}
              {job.missingSkills?.length > 0 ? (
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <AlertCircle size={12} /> Missing Requirements
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {job.missingSkills.slice(0, 3).map((s, i) => (
                      <span key={i} style={{ 
                        background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', 
                        padding: '0.25rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 500
                      }}>{s}</span>
                    ))}
                    {job.missingSkills.length > 3 && (
                      <span style={{ background: 'transparent', color: 'var(--text-tertiary)', fontSize: '0.75rem', padding: '0.25rem' }}>
                        +{job.missingSkills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.8125rem', fontWeight: 600, padding: '0.5rem', background: 'var(--success-light)', borderRadius: '8px' }}>
                  <CheckCircle2 size={16} /> You meet all requirements!
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Recommendations;
