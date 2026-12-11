import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiHome, 
  FiBriefcase, 
  FiFileText, 
  FiAward, 
  FiCheckSquare, 
  FiVideo, 
  FiTrendingUp, 
  FiCreditCard, 
  FiUser, 
  FiLogOut,
  FiX
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = ({ isMobileOpen, onClose }) => {
  const { currentUser, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/candidate/dashboard', icon: FiHome },
    { label: 'Browse Jobs', path: '/candidate/browse-jobs', icon: FiBriefcase },
    { label: 'My Applications', path: '/candidate/my-applications', icon: FiFileText },
    { label: 'My Certificates', path: '/candidate/my-certificates', icon: FiAward },
    { label: 'Technical Assessment', path: '/candidate/technical-assessment', icon: FiCheckSquare },
    { label: 'AI Mock Interview', path: '/candidate/mock-interview', icon: FiVideo },
    { label: 'Referral Tracking', path: '/candidate/referral-tracking', icon: FiTrendingUp },
    { label: 'Payments', path: '/candidate/payments', icon: FiCreditCard },
    { label: 'Profile', path: '/candidate/profile', icon: FiUser },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 90,
          }}
        />
      )}

      <aside
        style={{
          width: '260px',
          backgroundColor: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'sticky',
          top: 0,
          zIndex: 95,
          transition: 'transform var(--transition-normal)',
        }}
        className={`dashboard-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}
      >
        {/* Sidebar Brand Header */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
            }}>
              <FiBriefcase size={20} />
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                Skill<span style={{ color: 'var(--color-primary)' }}>2</span>Refer
              </div>
              <span className="badge badge-primary" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>
                Candidate Portal
              </span>
            </div>
          </div>
          {isMobileOpen && (
            <button onClick={onClose} style={{ color: 'var(--text-muted)' }}>
              <FiX size={20} />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--color-primary-light)' : 'transparent',
                  border: isActive ? '1px solid var(--border-primary)' : '1px solid transparent',
                  transition: 'all var(--transition-fast)',
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Mini Profile & Logout Footer */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--border-color)',
          backgroundColor: 'rgba(11, 15, 25, 0.4)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                alt={currentUser?.name}
                style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {currentUser?.name || 'Candidate'}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {currentUser?.email}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              style={{
                color: 'var(--text-muted)',
                padding: '6px',
                borderRadius: 'var(--radius-sm)',
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-error)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
