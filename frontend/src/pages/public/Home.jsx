import { Link } from 'react-router-dom';
import { Briefcase, Users, Building2, Sparkles, ArrowRight, TrendingUp, Shield, Zap, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import student1 from '../../assets/student1.png';
import student2 from '../../assets/student2.png';
import student3 from '../../assets/student3.png';
import student4 from '../../assets/student4.png';

const Home = () => {
  const stats = [
    { value: '500+', label: 'Students Placed', icon: Users },
    { value: '150+', label: 'Companies', icon: Building2 },
    { value: '1000+', label: 'Jobs Posted', icon: Briefcase },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
  ];

  const features = [
    { icon: Sparkles, title: 'AI-Powered Matching', desc: 'Our AI engine analyzes your skills and matches you with the most relevant job opportunities automatically.', color: '#6366f1' },
    { icon: Shield, title: 'Verified Companies', desc: 'All companies on our platform are verified to ensure a safe and trustworthy job search experience.', color: '#06b6d4' },
    { icon: Zap, title: 'Instant Applications', desc: 'Apply to jobs with a single click. Your profile and resume are automatically shared with recruiters.', color: '#f59e0b' },
    { icon: TrendingUp, title: 'Skill Gap Analysis', desc: 'Get personalized recommendations on which skills to learn to increase your chances of landing the job.', color: '#10b981' },
  ];

  return (
    <div>
      {/* Internshala-Inspired Hero Section */}
      <section style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '5rem 1.5rem',
        background: '#f4f8fc', // Very light blue background
        minHeight: '600px',
        display: 'flex',
        alignItems: 'center',
        backgroundImage: `radial-gradient(circle at 20px 20px, rgba(0,0,0,0.03) 2px, transparent 0)`,
        backgroundSize: '40px 40px'
      }}>
        
        {/* Subtle scattered icon elements (emulating the sketches in the background) */}
        <Zap style={{ position: 'absolute', top: '15%', left: '45%', color: '#6366f1', opacity: 0.2 }} size={32} />
        <Briefcase style={{ position: 'absolute', bottom: '20%', right: '15%', color: '#10b981', opacity: 0.2 }} size={24} />
        <TrendingUp style={{ position: 'absolute', top: '25%', right: '5%', color: '#f59e0b', opacity: 0.2 }} size={40} />
        <Sparkles style={{ position: 'absolute', bottom: '15%', left: '35%', color: '#06b6d4', opacity: 0.2 }} size={28} />

        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center', position: 'relative', zIndex: 1 }}>
          
          {/* Left Text Column */}
          <div className="animate-slide-in-left">
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#3b82f6', marginBottom: '0.5rem' }}>
              Welcome to CareerBridge
            </h3>
            <h1 style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
              fontWeight: 900,
              color: '#1e3a8a', // Deep navy blue
              lineHeight: 1.15,
              marginBottom: '1.25rem',
              letterSpacing: '-0.025em'
            }}>
              Connect With Your<br />
              <span style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 600 }}>Dream Career Today</span>
            </h1>
            
            <p style={{
              fontSize: '1.25rem',
              color: '#1e40af', // slightly lighter navy
              fontWeight: 600,
              marginBottom: '2.5rem',
            }}>
              Discover top companies, bridge the skill gap, and unlock new opportunities tailored for your growth.
            </p>

            <Link to="/register" className="btn" style={{
              background: '#3b82f6', color: '#fff', fontWeight: 700,
              boxShadow: '0 8px 25px rgba(59, 130, 246, 0.4)', fontSize: '1.125rem',
              padding: '1rem 2.5rem', borderRadius: '12px'
            }}>
              Participate now
            </Link>
          </div>

          {/* Right Photos Column */}
          <div className="animate-slide-in-right" style={{ position: 'relative', height: '450px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            
            {/* Yellow Pill */}
            <div style={{
              position: 'absolute', left: '0%', bottom: '10%', width: '130px', height: '260px',
              borderRadius: '65px 65px 0 65px', background: '#fef08a', overflow: 'hidden',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)', zIndex: 2
            }}>
              <img src={student1} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.1) translateY(10%)' }} />
            </div>

            {/* Green Pill */}
            <div style={{
              position: 'absolute', left: '25%', top: '5%', width: '130px', height: '280px',
              borderRadius: '65px 65px 65px 0', background: '#bbf7d0', overflow: 'hidden',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)', zIndex: 1
            }}>
              <img src={student2} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.2)' }} />
            </div>

            {/* Purple Pill */}
            <div style={{
              position: 'absolute', right: '25%', bottom: '0%', width: '130px', height: '260px',
              borderRadius: '65px 65px 65px 65px', background: '#e9d5ff', overflow: 'hidden',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)', zIndex: 3
            }}>
              <img src={student3} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.2) translateY(5%)' }} />
            </div>

            {/* Pink Pill */}
            <div style={{
              position: 'absolute', right: '0%', top: '15%', width: '130px', height: '280px',
              borderRadius: '0 65px 65px 65px', background: '#fbcfe8', overflow: 'hidden',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)', zIndex: 2
            }}>
              <img src={student4} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.1) translateY(5%)' }} />
            </div>

            {/* Connecting dashed line */}
            <div style={{
              position: 'absolute', top: '50%', left: '-10%', right: '-10%', height: '2px',
              background: 'linear-gradient(90deg, transparent 0%, #94a3b8 50%, transparent 100%)',
              backgroundSize: '20px 2px', zIndex: 0, transform: 'rotate(-10deg)', opacity: 0.5
            }}></div>

          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border)',
        padding: '0 1.5rem',
      }}>
        <div style={{
          maxWidth: '1100px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1px',
        }}>
          {stats.map((stat, i) => (
            <div key={i} className={`animate-count stagger-${i + 1}`} style={{
              padding: '1.75rem 1rem',
              textAlign: 'center',
            }}>
              <stat.icon size={24} style={{ color: 'var(--primary)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{stat.value}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
              Why Choose CareerBridge?
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
              Everything you need to launch your career, powered by cutting-edge AI technology.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.5rem'
          }}>
            {features.map((feature, i) => (
              <div key={i} className="card glass-card animate-slide-in-up" style={{
                padding: '2rem',
                animationDelay: `${i * 0.1}s`,
                cursor: 'default'
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: `${feature.color}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1.25rem'
                }}>
                  <feature.icon size={24} style={{ color: feature.color }} />
                </div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  {feature.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '5rem 1.5rem',
        background: 'var(--bg-card)',
        textAlign: 'center',
        borderTop: '1px solid var(--border)'
      }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
            Ready to Start Your Career Journey?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.7 }}>
            Join thousands of students who have already found their dream jobs through CareerBridge.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              I'm a Student <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              I'm a Company
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
