import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiFileText, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle, 
  FiVideo, 
  FiTrendingUp, 
  FiArrowRight, 
  FiBriefcase,
  FiLock 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';

const MyApplications = () => {
  const { applications } = useApp();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const myApplications = applications.filter((app) => app.candidateId === currentUser?.id);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
      case 'Payment Successful':
      case 'Referral Submitted':
      case 'Selected':
        return 'badge-success';
      case 'Payment Pending':
      case 'Under Referrer Review':
        return 'badge-warning';
      case 'Rejected':
      case 'Not Selected':
        return 'badge-error';
      default:
        return 'badge-primary';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
            My Referral Applications
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
            Track the status of all your submitted job applications and verification milestones.
          </p>
        </div>
        <Link to="/candidate/browse-jobs">
          <Button variant="primary" icon={FiBriefcase} size="sm">
            Browse More Jobs
          </Button>
        </Link>
      </div>

      {/* Applications List */}
      {myApplications.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiFileText size={48} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Applications Yet
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Discover openings posted by verified company employees and request your referral.
          </p>
          <Link to="/candidate/browse-jobs">
            <Button variant="primary">Browse Open Vacancies</Button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {myApplications.map((app) => (
            <div
              key={app.id}
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              {/* Top Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-secondary">{app.company}</span>
                    <span className={`badge ${getStatusBadge(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {app.jobTitle}
                  </h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Referrer: <strong>{app.referrerName}</strong> ({app.referrerCompany}) • Applied on: {new Date(app.applicationDate).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Link to={`/candidate/job-details/${app.jobId}`}>
                    <Button variant="outline" size="sm">
                      Job Details
                    </Button>
                  </Link>
                  <Link to="/candidate/referral-tracking">
                    <Button variant="primary" size="sm" icon={FiTrendingUp}>
                      Track Progress
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Progress Milestones Strip */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
                backgroundColor: 'var(--bg-secondary)',
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                border: '1px solid var(--border-color)',
              }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', marginBottom: '2px' }}>
                    Technical Assessment
                  </span>
                  {app.assessmentStatus === 'Passed' ? (
                    <span style={{ color: 'var(--color-success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FiCheckCircle /> Passed ({app.assessmentScore}%)
                    </span>
                  ) : app.assessmentStatus === 'Failed' ? (
                    <span style={{ color: 'var(--color-error)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FiAlertCircle /> Retake Required
                    </span>
                  ) : (
                    <Link to="/candidate/technical-assessment" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                      Take Assessment →
                    </Link>
                  )}
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', marginBottom: '2px' }}>
                    AI Mock Interview
                  </span>
                  {app.interviewStatus === 'Completed' ? (
                    <span style={{ color: 'var(--color-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FiCheckCircle /> Completed ({app.interviewScore}/100)
                    </span>
                  ) : app.assessmentStatus === 'Passed' ? (
                    <Link to="/candidate/mock-interview" style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>
                      Attend Interview →
                    </Link>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FiLock size={12} /> Pass Assessment First
                    </span>
                  )}
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', marginBottom: '2px' }}>
                    Referral Fee Status
                  </span>
                  {app.paymentStatus === 'Paid' ? (
                    <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                      Paid (${app.referralFee})
                    </span>
                  ) : app.status === 'Approved' || app.status === 'Payment Pending' ? (
                    <Link to="/candidate/payments" style={{ color: 'var(--color-warning)', fontWeight: 700 }}>
                      Pay ${app.referralFee} (Simulated) →
                    </Link>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>
                      Pending Approval
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
