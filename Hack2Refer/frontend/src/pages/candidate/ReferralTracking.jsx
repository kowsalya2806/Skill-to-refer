import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle, 
  FiDollarSign, 
  FiSend, 
  FiUserCheck, 
  FiCalendar, 
  FiAward,
  FiArrowRight 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';

// The 9 canonical stages specified in the project requirements
const ALL_STAGES = [
  { id: 'Referral Requested', label: '1. Referral Requested', desc: 'Application submitted with candidate qualifications' },
  { id: 'Under Referrer Review', label: '2. Under Referrer Review', desc: 'Referrer reviews certificates, assessment & interview scores' },
  { id: 'Approved', label: '3. Approved / Rejected', desc: 'Referrer decision based on demonstrated technical skills' },
  { id: 'Payment Pending', label: '4. Payment Pending', desc: 'Awaiting candidate simulated referral fee confirmation' },
  { id: 'Payment Successful', label: '5. Payment Successful', desc: 'Simulated fee processed and verified' },
  { id: 'Referral Submitted', label: '6. Referral Submitted', desc: 'Employee submits resume to company internal talent system' },
  { id: 'Application Under Review', label: '7. Application Under Review', desc: 'Corporate talent acquisition reviews referred candidate' },
  { id: 'Interview Scheduled', label: '8. Interview Scheduled', desc: 'Company schedules formal technical rounds with candidate' },
  { id: 'Selected', label: '9. Selected / Hired', desc: 'Final hiring offer extended' },
];

const ReferralTracking = () => {
  const { applications } = useApp();
  const { currentUser } = useAuth();

  const myApplications = applications.filter((app) => app.candidateId === currentUser?.id);
  const [selectedAppId, setSelectedAppId] = useState(
    myApplications[0]?.id || null
  );

  const selectedApp = myApplications.find((app) => app.id === selectedAppId) || myApplications[0];

  const getStageIndex = (status) => {
    switch (status) {
      case 'Referral Requested':
        return 0;
      case 'Under Referrer Review':
        return 1;
      case 'Approved':
        return 2;
      case 'Payment Pending':
        return 3;
      case 'Payment Successful':
        return 4;
      case 'Referral Submitted':
        return 5;
      case 'Application Under Review':
        return 6;
      case 'Interview Scheduled':
        return 7;
      case 'Selected':
        return 8;
      case 'Rejected':
      case 'Not Selected':
        return -1;
      default:
        return 0;
    }
  };

  const currentStageIndex = selectedApp ? getStageIndex(selectedApp.status) : 0;
  const isRejected = selectedApp?.status === 'Rejected' || selectedApp?.status === 'Not Selected';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Referral Progress Tracking
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Follow your application milestone progression from initial referral request to company hire.
        </p>
      </div>

      {myApplications.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '10px' }}>No Applications to Track</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Apply for an opening to begin tracking your referral progression.
          </p>
          <Link to="/candidate/browse-jobs">
            <Button variant="primary">Browse Openings</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Application Selector Tabs */}
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
            {myApplications.map((app) => (
              <button
                key={app.id}
                onClick={() => setSelectedAppId(app.id)}
                style={{
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  backgroundColor: selectedApp?.id === app.id ? 'var(--color-primary)' : 'var(--bg-secondary)',
                  color: selectedApp?.id === app.id ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span>{app.company}</span>
                <span style={{ opacity: 0.8, fontSize: '0.78rem' }}>• {app.status}</span>
              </button>
            ))}
          </div>

          {/* Selected Application Progress Card */}
          {selectedApp && (
            <div className="card" style={{ padding: '32px' }}>
              {/* Application Summary Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '20px',
                marginBottom: '28px',
                flexWrap: 'wrap',
                gap: '16px',
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-secondary">{selectedApp.company}</span>
                    <span className={`badge ${selectedApp.status === 'Approved' || selectedApp.status === 'Referral Submitted' ? 'badge-success' : 'badge-primary'}`}>
                      Current Status: {selectedApp.status}
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.4rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {selectedApp.jobTitle}
                  </h2>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Referrer: <strong>{selectedApp.referrerName}</strong> ({selectedApp.referrerCompany}) • Applied on {new Date(selectedApp.applicationDate).toLocaleDateString()}
                  </div>
                </div>

                {/* Contextual Action Button */}
                {(selectedApp.status === 'Approved' || selectedApp.status === 'Payment Pending') && (
                  <Link to="/candidate/payments">
                    <Button variant="success" icon={FiDollarSign}>
                      Complete Simulated Payment (${selectedApp.referralFee})
                    </Button>
                  </Link>
                )}
              </div>

              {/* Status Alert Banner */}
              {isRejected ? (
                <div style={{
                  backgroundColor: 'var(--color-error-bg)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <FiAlertCircle color="var(--color-error)" size={24} />
                  <div>
                    <strong style={{ color: 'var(--color-error)', display: 'block' }}>Application Closed ({selectedApp.status})</strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      The referrer has reviewed your submission and decided not to proceed at this time. You may apply for other openings.
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid var(--border-primary)',
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <FiCheckCircle color="var(--color-primary)" size={22} />
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>
                    <strong>Active Milestone:</strong> {selectedApp.status}.{' '}
                    {selectedApp.status === 'Referral Submitted' &&
                      'Your employee referrer has lodged your profile in the internal employee referral portal.'}
                    {selectedApp.status === 'Approved' &&
                      'Referral approved! Proceed to simulated payment to complete portal submission.'}
                  </div>
                </div>
              )}

              {/* Vertical Visual Timeline Stepper */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0', position: 'relative' }}>
                {ALL_STAGES.map((stage, idx) => {
                  const isCompleted = currentStageIndex > idx;
                  const isCurrent = currentStageIndex === idx;

                  return (
                    <div
                      key={stage.id}
                      style={{
                        display: 'flex',
                        gap: '20px',
                        position: 'relative',
                        paddingBottom: idx === ALL_STAGES.length - 1 ? 0 : '28px',
                      }}
                    >
                      {/* Connecting Line */}
                      {idx !== ALL_STAGES.length - 1 && (
                        <div
                          style={{
                            position: 'absolute',
                            left: '17px',
                            top: '36px',
                            bottom: 0,
                            width: '2px',
                            backgroundColor: isCompleted ? 'var(--color-success)' : 'var(--border-color)',
                          }}
                        />
                      )}

                      {/* Milestone Icon Node */}
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isCompleted
                            ? 'var(--color-success)'
                            : isCurrent
                            ? 'var(--color-primary)'
                            : 'var(--bg-secondary)',
                          color: isCompleted || isCurrent ? '#ffffff' : 'var(--text-muted)',
                          border: `2px solid ${isCompleted ? 'var(--color-success)' : isCurrent ? 'var(--color-primary)' : 'var(--border-color)'}`,
                          zIndex: 2,
                          flexShrink: 0,
                          boxShadow: isCurrent ? 'var(--shadow-glow)' : 'none',
                        }}
                      >
                        {isCompleted ? <FiCheckCircle size={18} /> : idx + 1}
                      </div>

                      {/* Stage Content */}
                      <div style={{ flex: 1, paddingTop: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <h4 style={{
                            fontSize: '1rem',
                            margin: 0,
                            color: isCurrent ? 'var(--color-primary)' : isCompleted ? 'var(--text-main)' : 'var(--text-muted)',
                            fontWeight: isCurrent || isCompleted ? 700 : 500,
                          }}>
                            {stage.label}
                          </h4>
                          {isCurrent && (
                            <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>
                              In Progress
                            </span>
                          )}
                          {isCompleted && (
                            <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                              Completed
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                          {stage.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReferralTracking;
