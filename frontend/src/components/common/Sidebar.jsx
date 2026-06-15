import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, User, Wrench, Briefcase, FileText, Sparkles,
  Building2, PlusCircle, FolderOpen, Users, CalendarClock,
  BarChart3, GraduationCap, Trophy, BookmarkIcon
} from 'lucide-react';

const Sidebar = ({ collapsed, onToggle }) => {
  const { user } = useAuth();
  const location = useLocation();

  const studentLinks = [
    { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/student/profile', icon: User, label: 'Profile' },
    { to: '/student/skills', icon: Wrench, label: 'Skills' },
    { to: '/student/jobs', icon: Briefcase, label: 'Browse Jobs' },
    { to: '/student/applications', icon: FileText, label: 'Applications' },
    { to: '/student/saved-jobs', icon: BookmarkIcon, label: 'Saved Jobs' },
    { to: '/student/recommendations', icon: Sparkles, label: 'AI Insights' },
  ];

  const companyLinks = [
    { to: '/company/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/company/post-job', icon: PlusCircle, label: 'Post Job' },
    { to: '/company/manage-jobs', icon: FolderOpen, label: 'Manage Jobs' },
    { to: '/company/applicants', icon: Users, label: 'Applicants' },
    { to: '/company/interviews', icon: CalendarClock, label: 'Interviews' },
    { to: '/company/profile', icon: Building2, label: 'Company Profile' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/students', icon: GraduationCap, label: 'Students' },
    { to: '/admin/companies', icon: Building2, label: 'Companies' },
    { to: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/admin/leaderboard', icon: Trophy, label: 'Leaderboard' },
  ];

  const links = user?.role === 'student' ? studentLinks
    : user?.role === 'company' ? companyLinks
    : adminLinks;

  const roleLabel = user?.role === 'student' ? 'Student Portal'
    : user?.role === 'company' ? 'Company Portal'
    : 'Admin Panel';

  const roleColor = user?.role === 'student' ? '#6366f1'
    : user?.role === 'company' ? '#06b6d4'
    : '#f59e0b';

  return (
    <aside style={{
      width: collapsed ? '72px' : '260px',
      minHeight: 'calc(100vh - 64px)',
      background: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border)',
      transition: 'width 0.3s ease',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: '64px',
      overflowY: 'auto',
      overflowX: 'hidden',
    }}>
      {/* Role Badge */}
      {!collapsed && (
        <div style={{
          padding: '1.25rem 1rem',
          borderBottom: '1px solid var(--border)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem',
            borderRadius: '12px',
            background: `${roleColor}15`,
            border: `1px solid ${roleColor}30`,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${roleColor}, ${roleColor}cc)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: '0.875rem'
            }}>
              {(user?.full_name || user?.company_name || 'U')[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user?.full_name || user?.company_name}
              </div>
              <div style={{ fontSize: '0.6875rem', color: roleColor, fontWeight: 500 }}>
                {roleLabel}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav style={{ padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
        {links.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <NavLink
              key={to}
              to={to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: collapsed ? '0.75rem' : '0.625rem 0.875rem',
                borderRadius: '10px',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--primary-50)' : 'transparent',
                transition: 'all 0.2s ease',
                justifyContent: collapsed ? 'center' : 'flex-start',
                position: 'relative',
              }}
              title={collapsed ? label : undefined}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'var(--bg-tertiary)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute', left: collapsed ? '50%' : 0, bottom: collapsed ? 0 : '50%',
                  width: collapsed ? '50%' : '3px', height: collapsed ? '3px' : '50%',
                  background: 'var(--primary)', borderRadius: '0 3px 3px 0',
                  transform: collapsed ? 'translateX(-50%)' : 'translateY(50%)'
                }} />
              )}
              <Icon size={20} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
