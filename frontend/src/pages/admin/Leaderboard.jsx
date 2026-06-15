import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Trophy, Medal } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Leaderboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/leaderboard').then(res => setStudents(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const medalColors = ['#fbbf24', '#94a3b8', '#d97706'];

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Trophy size={24} style={{ color: '#fbbf24' }} /> Student Leaderboard
      </h1>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr><th>Rank</th><th>Name</th><th>Branch</th><th>Year</th><th>Skills</th><th>Applications</th><th>Selected</th></tr>
          </thead>
          <tbody>
            {students.map((s, i) => (
              <tr key={s.id}>
                <td>
                  {i < 3 ? (
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: `${medalColors[i]}20`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Medal size={18} style={{ color: medalColors[i] }} />
                    </div>
                  ) : (
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)', paddingLeft: '0.5rem' }}>#{i + 1}</span>
                  )}
                </td>
                <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                <td>{s.branch || '—'}</td>
                <td>{s.graduation_year || '—'}</td>
                <td><span className="badge badge-primary">{s.skill_count}</span></td>
                <td>{s.application_count}</td>
                <td><span className="badge badge-success">{s.selected_count}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaderboard;
