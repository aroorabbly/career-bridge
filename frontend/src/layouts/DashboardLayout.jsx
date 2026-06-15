import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <div className="hide-mobile">
          <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </div>
        <main style={{
          flex: 1,
          padding: '1.5rem',
          maxWidth: '100%',
          overflow: 'auto',
          background: 'var(--bg-secondary)',
          position: 'relative'
        }}>
          <button
            className="btn btn-icon btn-ghost hide-mobile"
            onClick={() => setCollapsed(!collapsed)}
            style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', zIndex: 10 }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
