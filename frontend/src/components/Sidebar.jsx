import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Receipt,
  Database,
  Upload,
  FileText,
  User,
  LogOut,
  Shield,
} from 'lucide-react';

const navGroups = [
  {
    label: 'Core',
    items: [
      { to: '/dashboard',  label: 'Dashboard',      icon: LayoutDashboard },
      { to: '/ask-cfo',    label: '2ASK Copilot',   icon: MessageSquare },
      { to: '/planning',   label: 'Planning',        icon: Calendar },
      { to: '/invoices',   label: 'Invoices',        icon: Receipt },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/transactions', label: 'Tax Passport',      icon: Database },
      { to: '/upload',       label: 'Upload Documents',  icon: Upload },
      { to: '/audit',        label: 'Audit',             icon: FileText },
      { to: '/profile',      label: 'Profile',           icon: User },
    ],
  },
];

const Sidebar = ({ setAuth }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth(false);
    navigate('/login');
  };

  return (
    <aside
      style={{
        width: 250,
        minWidth: 250,
        height: '100vh',
        position: 'sticky',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        borderRight: '1px solid var(--border-primary)',
        padding: '40px 20px',
        overflowY: 'auto',
        zIndex: 20,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48, paddingLeft: 8 }}>
        <div
          style={{
            width: 32, height: 32,
            borderRadius: 10,
            backgroundColor: '#000',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        >
          <Shield size={16} color="#FFF" />
        </div>
        <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, letterSpacing: '-0.04em', color: '#000' }}>
          2ASK
        </span>
      </div>

      {/* Nav Groups */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 32 }}>
        {navGroups.map((group) => (
          <div key={group.label}>
            <p
              style={{
                fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.1em', color: 'var(--text-muted)',
                paddingLeft: 12, marginBottom: 12,
              }}
            >
              {group.label}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: isActive ? 700 : 500,
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                    backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
                    color: isActive ? '#000' : 'var(--text-secondary)',
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={18} strokeWidth={isActive ? 2.5 : 2} color={isActive ? '#000' : 'var(--text-secondary)'} />
                      <span style={{ opacity: isActive ? 1 : 0.8 }}>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div style={{ borderTop: '1px solid var(--border-primary)', paddingTop: 24, marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', marginBottom: 8 }}>
          <div
            style={{
              width: 32, height: 32, borderRadius: 10,
              backgroundColor: 'var(--bg-tertiary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: '#000',
              flexShrink: 0,
            }}
          >
            {(user.name?.[0] || 'U').toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#000', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.name || 'User'}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              @ledger_verified
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 12px', borderRadius: 12, background: 'transparent',
            border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            color: 'var(--red)',
            transition: 'background 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255, 59, 48, 0.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut size={14} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
