import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Notification from '../components/common/Notification';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { FiMenu, FiUser, FiBriefcase, FiHelpCircle, FiSend, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useApp } from '../context/AppContext';

const CandidateLayout = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportForm, setSupportForm] = useState({
    category: 'Referral Process',
    subject: '',
    description: '',
    priority: 'Medium',
  });
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  const { currentUser } = useAuth();
  const { submitComplaint } = useApp();
  const location = useLocation();

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportForm.subject.trim() || !supportForm.description.trim()) {
      return;
    }

    submitComplaint({
      submittedBy: currentUser?.name || 'Candidate',
      userEmail: currentUser?.email || 'candidate@skill2refer.com',
      userRole: 'candidate',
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
        category: 'Referral Process',
        subject: '',
        description: '',
        priority: 'Medium',
      });
    }, 2500);
  };

  // Determine page title from path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('browse-jobs')) return 'Browse Vacancies';
    if (path.includes('job-details')) return 'Vacancy Details';
    if (path.includes('my-applications')) return 'My Applications';
    if (path.includes('my-certificates')) return 'My Certificates';
    if (path.includes('technical-assessment')) return 'Technical Assessment';
    if (path.includes('mock-interview')) return 'AI Mock Interview';
    if (path.includes('interview-report')) return 'AI Interview Report';
    if (path.includes('referral-tracking')) return 'Referral Tracking';
    if (path.includes('payments')) return 'Simulated Payments';
    if (path.includes('profile')) return 'Candidate Profile';
    return 'Candidate Dashboard';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <Sidebar
        isMobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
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
          {/* Left: Mobile hamburger & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setMobileSidebarOpen(true)}
              style={{
                color: 'var(--text-main)',
                fontSize: '1.4rem',
                display: 'none',
              }}
              className="mobile-hamburger-btn"
            >
              <FiMenu />
            </button>
            <div>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0, fontWeight: 700 }}>
                {getPageTitle()}
              </h2>
            </div>
          </div>

          {/* Right: Support, Notifications & Profile Pill */}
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
              title="Report an issue or submit a grievance"
            >
              <FiHelpCircle size={15} />
              <span>Support</span>
            </button>

            <Notification />

            <Link
              to="/candidate/profile"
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
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                alt={currentUser?.name}
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {currentUser?.name?.split(' ')[0] || 'Candidate'}
              </span>
            </Link>
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <main style={{ flex: 1, padding: '28px 24px' }}>
          <Outlet />
        </main>

        {/* Support / Grievance Submission Modal */}
        {supportModalOpen && (
          <Modal
            isOpen={supportModalOpen}
            onClose={() => setSupportModalOpen(false)}
            title="Submit Support Request / Grievance"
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
                  Ticket Logged Successfully
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Your grievance has been submitted to the Skill2Refer administrative review desk.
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
                    <option value="Referral Process">Referral Process</option>
                    <option value="Assessment Dispute">Assessment Dispute</option>
                    <option value="Certificate Verification">Certificate Verification</option>
                    <option value="Payment Simulation">Payment Simulation</option>
                    <option value="Platform Usability">Platform Usability</option>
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
                    placeholder="Brief summary of the issue..."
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
                    placeholder="Describe the issue or assistance required in detail..."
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
                    Submit Ticket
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

export default CandidateLayout;
