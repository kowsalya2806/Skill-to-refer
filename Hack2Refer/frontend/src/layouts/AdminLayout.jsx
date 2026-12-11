import React, { useState } from 'react';
import { Outlet, NavLink, Link, useLocation } from 'react-router-dom';
import Notification from '../components/common/Notification';
import {
  FiHome,
  FiUsers,
  FiShield,
  FiBriefcase,
  FiDollarSign,
  FiAlertCircle,
  FiBarChart2,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiCheckCircle,
  FiAlertTriangle,
  FiSettings,
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useApp } from '../context/AppContext';
import { VERIFICATION_STATUS, COMPLAINT_STATUS } from '../utils/constants';

const AdminLayout = () => {
  const { currentUser, logout, users } = useAuth();
  const { complaints } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Dynamic counts for badge indicators
  const pendingReferrersCount = users.filter(
    (u) =>
      u.role === 'referrer' &&
      u.verificationStatus === VERIFICATION_STATUS.PENDING
  ).length;

  const openComplaintsCount = complaints.filter(
    (c) => c.status === COMPLAINT_STATUS.OPEN || c.status === COMPLAINT_STATUS.UNDER_REVIEW
  ).length;

  const navItems = [
    { label: 'Admin Dashboard', path: '/admin/dashboard', icon: FiHome },
    { label: 'Manage Users', path: '/admin/users', icon: FiUsers },
    {
      label: 'Verify Referrers',
      path: '/admin/verify-referrers',
      icon: FiShield,
      badge: pendingReferrersCount > 0 ? pendingReferrersCount : null,
      badgeColor: 'var(--color-warning)',
    },
    { label: 'Manage Vacancies', path: '/admin/vacancies', icon: FiBriefcase },
    { label: 'Manage Payments', path: '/admin/payments', icon: FiDollarSign },
    {
      label: 'Complaints',
      path: '/admin/complaints',
      icon: FiAlertCircle,
      badge: openComplaintsCount > 0 ? openComplaintsCount : null,
      badgeColor: 'var(--color-danger)',
    },
    { label: 'Reports & Analytics', path: '/admin/reports', icon: FiBarChart2 },
    { label: 'Admin Profile', path: '/admin/profile', icon: FiUser },
  ];

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('verify-referrers')) return 'Referrer Verification Center';
    if (path.includes('users')) return 'Platform User Management';
    if (path.includes('vacancies')) return 'Job Vacancy Moderation';
    if (path.includes('payments')) return 'Simulated Payment Transactions';
    if (path.includes('complaints')) return 'Complaints & Support Tickets';
    if (path.includes('reports')) return 'Platform Reports & Analytics';
    if (path.includes('profile')) return 'Administrator Profile';
    return 'Admin Dashboard';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            zIndex: 90,
          }}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        style={{
          width: '270px',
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
        className={`dashboard-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '24px 20px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #EF4444, #8B5CF6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: '800',
                fontSize: '1.1rem',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.35)',
              }}
            >
              S2R
            </div>
            <div>
              <span
                style={{
                  fontSize: '1.1rem',
                  fontWeight: '700',
                  color: 'var(--text-main)',
                  letterSpacing: '-0.02em',
                  display: 'block',
                }}
              >
                Skill2Refer
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  color: '#EF4444',
                  fontWeight: '700',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <FiShield style={{ fontSize: '0.75rem' }} /> Admin Portal
              </span>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="mobile-close-btn"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'none',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Admin Authority Banner */}
        <div
          style={{
            margin: '14px 16px',
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: 'rgba(239, 68, 68, 0.2)',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FiShield size={15} />
          </div>
          <div>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: '700',
                color: '#EF4444',
                letterSpacing: '-0.01em',
              }}
            >
              Platform Supervisor
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              Full Governance Access
            </div>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav
          style={{
            flex: 1,
            padding: '8px 14px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  backgroundColor: isActive
                    ? 'rgba(239, 68, 68, 0.15)'
                    : 'transparent',
                  border: isActive
                    ? '1px solid rgba(239, 68, 68, 0.35)'
                    : '1px solid transparent',
                  fontWeight: isActive ? '600' : '500',
                  fontSize: '0.88rem',
                  textDecoration: 'none',
                  transition: 'var(--transition-fast)',
                }}
                className="dashboard-nav-item"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Icon
                    style={{
                      fontSize: '1.15rem',
                      color: isActive ? '#EF4444' : 'var(--text-muted)',
                      transition: 'color var(--transition-fast)',
                    }}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    style={{
                      backgroundColor: item.badgeColor,
                      color: '#fff',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      padding: '2px 7px',
                      borderRadius: '10px',
                      lineHeight: '1.2',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Card & Sign Out */}
        <div
          style={{
            padding: '16px',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-tertiary)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <Link
              to="/admin/profile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                overflow: 'hidden',
                flex: 1,
              }}
            >
              <img
                src={
                  currentUser?.avatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
                }
                alt={currentUser?.name}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #EF4444',
                  flexShrink: 0,
                }}
              />
              <div style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    color: 'var(--text-main)',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {currentUser?.name || 'Admin User'}
                </div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: '#EF4444',
                    fontWeight: '600',
                  }}
                >
                  Administrator
                </div>
              </div>
            </Link>

            <button
              onClick={logout}
              title="Sign Out"
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#EF4444',
                padding: '8px',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all var(--transition-fast)',
              }}
            >
              <FiLogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Header */}
        <header
          style={{
            height: '70px',
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'sticky',
            top: 0,
            zIndex: 80,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setMobileOpen(true)}
              className="mobile-hamburger-btn"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-main)',
                cursor: 'pointer',
                padding: '4px',
                display: 'none',
              }}
            >
              <FiMenu size={22} />
            </button>

            <div>
              <h1
                style={{
                  fontSize: '1.25rem',
                  fontWeight: '700',
                  color: 'var(--text-main)',
                  margin: 0,
                  letterSpacing: '-0.01em',
                }}
              >
                {getPageTitle()}
              </h1>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>Skill2Refer</span> &bull; <span>Governance Portal</span>
              </div>
            </div>
          </div>

          {/* Right Header Utilities */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Notification Bell */}
            <Notification />

            {/* Admin Avatar Link */}
            <Link
              to="/admin/profile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                padding: '4px 8px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-color)',
              }}
            >
              <img
                src={
                  currentUser?.avatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
                }
                alt={currentUser?.name}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '1.5px solid #EF4444',
                }}
              />
              <span
                style={{
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  color: 'var(--text-main)',
                }}
              >
                {currentUser?.name?.split(' ')[0] || 'Admin'}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Content Body */}
        <main
          style={{
            flex: 1,
            padding: '30px 28px',
            backgroundColor: 'var(--bg-primary)',
            overflowY: 'auto',
          }}
        >
          <Outlet />
        </main>

        {/* Global Security Disclaimer Footer */}
        <footer
          style={{
            padding: '12px 28px',
            backgroundColor: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div>
            &copy; 2026 Skill2Refer Platform. Administrative Governance System.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-block',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
              }}
            />
            <span>Demo Mode (Local Storage Mock Simulation)</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
