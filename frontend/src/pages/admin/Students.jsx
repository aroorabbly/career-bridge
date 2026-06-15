import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search, GraduationCap } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchStudents(); }, [page]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/students', { params: { search, page, limit: 15 } });
      setStudents(res.data.students);
      setPagination(res.data.pagination);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Students</h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
          <input className="input" style={{ width: '100%', paddingLeft: '2.25rem' }} placeholder="Search students..."
            value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchStudents()} />
        </div>
        <button className="btn btn-primary" onClick={() => { setPage(1); fetchStudents(); }}>Search</button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Branch</th><th>Year</th><th>Skills</th><th>Applications</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                  <td style={{ fontSize: '0.8125rem' }}>{s.email}</td>
                  <td>{s.branch || '—'}</td>
                  <td>{s.graduation_year || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', maxWidth: '200px' }}>
                      {(s.skills || '').split(',').slice(0, 3).map((sk, i) => sk.trim() && (
                        <span key={i} className="badge badge-primary" style={{ fontSize: '0.6875rem' }}>{sk.trim()}</span>
                      ))}
                    </div>
                  </td>
                  <td><span className="badge badge-info">{s.application_count}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</button>
          <span style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
};

export default Students;
