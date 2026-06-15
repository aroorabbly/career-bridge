import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchCompanies(); }, [page]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/companies', { params: { search, page, limit: 15 } });
      setCompanies(res.data.companies);
      setPagination(res.data.pagination);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: '1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Companies</h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
          <input className="input" style={{ width: '100%', paddingLeft: '2.25rem' }} placeholder="Search companies..."
            value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchCompanies()} />
        </div>
        <button className="btn btn-primary" onClick={() => { setPage(1); fetchCompanies(); }}>Search</button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Company</th><th>Email</th><th>Industry</th><th>Location</th><th>Size</th><th>Jobs</th></tr></thead>
            <tbody>
              {companies.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.company_name}</td>
                  <td style={{ fontSize: '0.8125rem' }}>{c.email}</td>
                  <td>{c.industry || '—'}</td>
                  <td>{c.location || '—'}</td>
                  <td>{c.size || '—'}</td>
                  <td><span className="badge badge-primary">{c.job_count}</span></td>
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

export default Companies;
