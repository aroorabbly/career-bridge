import { Target, Heart, Award, Users } from 'lucide-react';

const About = () => {
  return (
    <div style={{ padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div className="animate-fade-in" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
            About CareerBridge
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.7 }}>
            Bridging the gap between talented students and leading companies through AI-powered matching technology.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          {[
            { icon: Target, title: 'Our Mission', desc: 'To empower every student with the tools and opportunities to launch a successful career.', color: '#6366f1' },
            { icon: Heart, title: 'Our Values', desc: 'Transparency, innovation, and equal opportunity for all students regardless of background.', color: '#ef4444' },
            { icon: Award, title: 'Our Impact', desc: '500+ students placed in top companies with an average 95% satisfaction rate.', color: '#f59e0b' },
            { icon: Users, title: 'Our Community', desc: 'A growing network of 150+ verified companies and thousands of active students.', color: '#10b981' },
          ].map((item, i) => (
            <div key={i} className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${item.color}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <item.icon size={24} style={{ color: item.color }} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{item.title}</h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>How It Works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '2rem', marginTop: '1.5rem' }}>
            {[
              { step: '01', title: 'Create Profile', desc: 'Sign up and build your professional profile with skills and resume.' },
              { step: '02', title: 'Get Matched', desc: 'Our AI engine matches you with the most relevant job opportunities.' },
              { step: '03', title: 'Apply & Track', desc: 'Apply with one click and track your application status in real-time.' },
              { step: '04', title: 'Get Hired', desc: 'Attend interviews and land your dream job or internship.' },
            ].map((item, i) => (
              <div key={i}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.875rem', margin: '0 auto 0.75rem'
                }}>{item.step}</div>
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem', fontSize: '0.9375rem' }}>{item.title}</h4>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
