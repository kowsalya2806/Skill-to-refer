import React, { useState } from 'react';
import { Outlet, NavLink, Link, useLocation } from 'react-router-dom';
import Notification from '../components/common/Notification';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { 
  FiHome, 
  FiBriefcase, 
  FiUsers, 
  FiAward, 
  FiCheckSquare, 
  FiVideo, 
  FiTrendingUp, 
  FiUser, 
  FiLogOut, 
  FiMenu, 
  FiX, 
  FiCheckCircle, 
  FiClock, 
  FiAlertTriangle,
  FiHelpCircle,
  FiSend
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useApp } from '../context/AppContext';
import { VERIFICATION_STATUS } from '../utils/constants';

const ReferrerLayout = () => {
  const { currentUser, logout, isVerifiedReferrer } = useAuth();
  const { submitComplaint } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportSubmitted, setSupportSubmitted] = useState(false);
  const [supportForm, setSupportForm] = useState({
    category: 'Referrer Verification',
    subject: '',
    description: '',
    priority: 'Medium',
  });
  const location = useLocation();

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportForm.subject.trim() || !supportForm.description.trim()) {
      return;
    }

    submitComplaint({
      submittedBy: currentUser?.name || 'Referrer',
      userEmail: currentUser?.email || 'referrer@skill2refer.com',
      userRole: 'referrer',
      userId: currentUser?.id,
      category: supportForm.category,
      subject: supportForm.subject,
      description: supportForm.description,
      priority: supportForm.priority,
    });

    setSupportSubmitted(true);
    setTimeout(() => {
      setSupportSubmitted(false);
      setSupportModalOpen(false);
      setSupportForm({
        category: 'Referrer Verification',
        subject: '',
        description: '',
        priority: 'Medium',
      });
    }, 2500);
  };

  const isPending = currentUser?.verificationStatus === VERIFICATION_STATUS.PENDING;

  const navItems = [
    { label: 'Dashboard', path: '/referrer/dashboard', icon: FiHome },
    { label: 'Manage Jobs', path: '/referrer/manage-jobs', icon: FiBriefcase },
    { label: 'Applications', path: '/referrer/candidate-applications', icon: FiUsers },
    { label: 'Verify Certificates', path: '/referrer/certificate-verification', icon: FiAward },
    { label: 'Assessments', path: '/referrer/manage-assessments', icon: FiCheckSquare },
    { label: 'Manage Interviews', path: '/referrer/manage-interviews', icon: FiVideo },
    { label: 'Referral Decisions', path: '/referrer/referral-requests', icon: FiTrendingUp },
    { label: 'Referrer Profile', path: '/referrer/profile', icon: FiUser },
  ];

  const isNavItemActive = (itemPath, navIsActive) => {
    if (navIsActive) return true;
    if (itemPath === '/referrer/manage-jobs' && location.pathname.startsWith('/referrer/create-job')) {
      return true;
    }
    if (itemPath === '/referrer/manage-assessments' && location.pathname.startsWith('/referrer/create-assessment')) {
      return true;
    }
    return false;
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('create-job')) return 'Create & Publish Vacancy';
    if (path.includes('manage-jobs')) return 'Manage Vacancies';
    if (path.includes('candidate-applications')) return 'Candidate Applications';
    if (path.includes('certificate-verification')) return 'Candidate Certificate Verification';
    if (path.includes('create-assessment')) return 'Create Technical Assessment';
    if (path.includes('manage-assessments')) return 'Manage Skill Assessments';
    if (path.includes('manage-interviews')) return 'Interview Reviews & Evaluation';
    if (path.includes('referral-requests')) return 'Referral Requests & Decisions';
    if (path.includes('profile')) return 'Referrer Profile';
    return 'Referrer Dashboard';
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

      {/* Referrer Sidebar */}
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
        className={`dashboard-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
      >
        {/* Brand Header */}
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
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}>
              <FiAward size={20} />
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                Skill<span style={{ color: 'var(--color-secondary)' }}>2</span>Refer
              </div>
              <span className="badge badge-secondary" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>
                Referrer Portal
              </span>
            </div>
          </div>
          {mobileOpen && (
            <button onClick={() => setMobileOpen(false)} style={{ color: 'var(--text-muted)' }}>
              <FiX size={20} />
            </button>
          )}
        </div>

        {/* Verification Status Pill under Brand */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
          {isVerifiedReferrer ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--color-success)' }}>
              <FiCheckCircle /> Verified Employee ({currentUser?.company})
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--color-warning)' }}>
              <FiClock /> Verification Pending
            </div>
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
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `sidebar-link ${isNavItemActive(item.path, isActive) ? 'active' : ''}`}
                style={({ isActive }) => {
                  const active = isNavItemActive(item.path, isActive);
                  return {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.88rem',
                    fontWeight: active ? 600 : 500,
                    color: active ? 'var(--color-secondary)' : 'var(--text-secondary)',
                    backgroundColor: active ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                    border: active ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                    transition: 'all var(--transition-fast)',
                  };
                }}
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'}
                alt={currentUser?.name}
                style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {currentUser?.name || 'Referrer'}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {currentUser?.company || 'Company'}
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

      {/* Main Content Viewport */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Navbar */}
        <header style={{
          height: '70px',
          borderBottom: '1px solid var(--border-color)',
          backgroundColor: 'rgba(11, 15, 25, 0.85)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setMobileOpen(true)}
              style={{
                color: 'var(--text-main)',
                fontSize: '1.4rem',
                display: 'none',
              }}
              className="mobile-hamburger-btn"
            >
              <FiMenu />
            </button>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0, fontWeight: 700 }}>
              {getPageTitle()}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={() => setSupportModalOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
              title="Report an issue or submit an administrative inquiry"
            >
              <FiHelpCircle size={15} />
              <span>Support</span>
            </button>

            <Notification />
            <Link
              to="/referrer/profile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                textDecoration: 'none',
              }}
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'}
                alt={currentUser?.name}
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {currentUser?.name?.split(' ')[0] || 'Referrer'}
              </span>
            </Link>
          </div>
        </header>

        {/* Unverified Referrer Restriction Notice Banner */}
        {isPending && (
          <div style={{
            backgroundColor: 'var(--color-warning-bg)',
            borderBottom: '1px solid rgba(245, 158, 11, 0.4)',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <FiAlertTriangle color="var(--color-warning)" size={20} style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
              <strong>Verification Pending:</strong> Your referrer credentials are under review by Platform Admin. You may inspect candidate applications, but publishing jobs and approving referrals are restricted until approval.
            </div>
          </div>
        )}

        {/* Nested Referrer Pages */}
        <main style={{ flex: 1, padding: '28px 24px' }}>
          <Outlet />
        </main>

        {/* Support / Grievance Submission Modal */}
        {supportModalOpen && (
          <Modal
            isOpen={supportModalOpen}
            onClose={() => setSupportModalOpen(false)}
            title="Submit Support Request / Admin Inquiry"
            size="md"
          >
            {supportSubmitted ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '24px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <FiCheckCircle size={44} color="var(--color-success)" />
                <h4 style={{ color: 'var(--text-main)', margin: 0 }}>
                  Inquiry Submitted
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Your support ticket has been forwarded to the Platform Administrator for resolution.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSupportSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      color: 'var(--text-secondary)',
                      marginBottom: '4px',
                    }}
                  >
                    Category:
                  </label>
                  <select
                    value={supportForm.category}
                    onChange={(e) =>
                      setSupportForm({ ...supportForm, category: e.target.value })
                    }
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      outline: 'none',
                    }}
                  >
                    <option value="Referrer Verification">Referrer Verification</option>
                    <option value="Candidate Applications">Candidate Applications</option>
                    <option value="Platform Usability">Platform Usability</option>
                    <option value="Policy Inquiry">Policy Inquiry</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      color: 'var(--text-secondary)',
                      marginBottom: '4px',
                    }}
                  >
                    Subject / Summary:
                  </label>
                  <input
                    type="text"
                    placeholder="Brief summary of inquiry..."
                    value={supportForm.subject}
                    onChange={(e) =>
                      setSupportForm({ ...supportForm, subject: e.target.value })
                    }
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      outline: 'none',
                    }}
                    required
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      color: 'var(--text-secondary)',
                      marginBottom: '4px',
                    }}
                  >
                    Detailed Explanation:
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Describe your inquiry in detail..."
                    value={supportForm.description}
                    onChange={(e) =>
                      setSupportForm({ ...supportForm, description: e.target.value })
                    }
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      outline: 'none',
                      resize: 'vertical',
                    }}
                    required
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    marginTop: '8px',
                  }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={() => setSupportModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit" icon={FiSend}>
                    Submit Inquiry
                  </Button>
                </div>
              </form>
            )}
          </Modal>
        )}
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .mobile-hamburger-btn {
            display: flex !important;
          }
          .dashboard-sidebar {
            position: fixed !important;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .dashboard-sidebar.mobile-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default ReferrerLayout;
