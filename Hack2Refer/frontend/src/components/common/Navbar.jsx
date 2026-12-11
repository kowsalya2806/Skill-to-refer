import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBriefcase, FiMenu, FiX, FiShield, FiLogOut, FiUser } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import Button from './Button';

const Navbar = () => {
  const { isAuthenticated, currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardPath = () => {
    if (!currentUser) return '/';
    switch (currentUser.role) {
      case ROLES.ADMIN:
        return '/admin/dashboard';
      case ROLES.REFERRER:
        return '/referrer/dashboard';
      case ROLES.CANDIDATE:
      default:
        return '/candidate/dashboard';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backgroundColor: 'rgba(11, 15, 25, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-color)',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '74px',
      }}>
        {/* Brand Logo */}
        <Link 
          to="/" 
          style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
        >
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: 'var(--shadow-glow)',
          }}>
            <FiBriefcase size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                Skill<span style={{ color: 'var(--color-primary)' }}>2</span>Refer
              </span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1 }}>
              Prove Skills • Earn Referrals
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="navbar-links" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <a href="/#how-it-works" style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500 }}>
            How It Works
          </a>
          <a href="/#roles" style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500 }}>
            Roles
          </a>
          <Link to="/referrer-portal" style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500 }}>
            Referrer Portal
          </Link>

          <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border-color)' }} />

          {isAuthenticated && currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Link
                to={getDashboardPath()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{ width: '24px', height: '24px', borderRadius: '50%' }}
                />
                <span>Dashboard ({currentUser.role})</span>
              </Link>
              <Button
                size="sm"
                variant="outline"
                icon={FiLogOut}
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'none',
            color: 'var(--text-main)',
            fontSize: '1.5rem',
            padding: '8px',
          }}
          className="mobile-toggle-btn"
        >
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-color)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-secondary)' }}>Home</Link>
          <a href="/#how-it-works" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-secondary)' }}>How It Works</a>
          <a href="/#roles" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-secondary)' }}>Roles</a>
          <Link to="/referrer-portal" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-secondary)' }}>Referrer Portal</Link>
          <hr style={{ borderColor: 'var(--border-color)', margin: '4px 0' }} />
          {isAuthenticated && currentUser ? (
            <>
              <Link to={getDashboardPath()} onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" style={{ width: '100%' }}>Go to Dashboard</Button>
              </Link>
              <Button variant="outline" onClick={handleLogout} style={{ width: '100%' }}>Sign Out</Button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" style={{ width: '100%' }}>Sign In</Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" style={{ width: '100%' }}>Get Started</Button>
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
