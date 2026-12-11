import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiBriefcase, 
  FiUsers, 
  FiAward, 
  FiCheckSquare, 
  FiVideo, 
  FiTrendingUp, 
  FiPlusCircle, 
  FiAlertTriangle, 
  FiCheckCircle, 
  FiClock, 
  FiArrowRight 
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext';
import { VERIFICATION_STATUS } from '../../utils/constants';
import StatCard from '../../components/cards/StatCard';
import Button from '../../components/common/Button';

const ReferrerDashboard = () => {
  const { currentUser, isVerifiedReferrer } = useAuth();
  const { jobs, applications, certificates, assessments, mockInterviews } = useApp();
  const navigate = useNavigate();

  const isPending = currentUser?.verificationStatus === VERIFICATION_STATUS.PENDING;

  // Filter jobs owned by or affiliated with this referrer
  const myJobs = useMemo(
    () => jobs.filter((j) => j.referrerId === currentUser?.id || j.referrerCompany === currentUser?.company),
    [jobs, currentUser]
  );

  const myJobIds = new Set(myJobs.map((j) => j.id));

  // Filter applications for my jobs
  const myApplications = useMemo(
    () => applications.filter((app) => myJobIds.has(app.jobId) || app.referrerId === currentUser?.id),
    [applications, myJobIds, currentUser]
  );

  // Metrics
  const totalJobs = myJobs.length;
  const activeJobs = myJobs.filter((j) => j.status === 'Active').length;
  const totalApplications = myApplications.length;
  const pendingCerts = certificates.filter((c) => c.status === VERIFICATION_STATUS.PENDING).length;
  const pendingAssessments = myApplications.filter((a) => a.assessmentStatus === 'Pending').length;
  const pendingInterviews = myApplications.filter((a) => a.assessmentStatus === 'Passed' && a.interviewStatus !== 'Completed').length;
  const pendingReferralDecisions = myApplications.filter(
    (a) => a.status === 'Referral Requested' || a.status === 'Under Referrer Review'
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          background: 'var(--gradient-card)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-secondary">{currentUser?.referrerCategory}</span>
            {isVerifiedReferrer ? (
              <span className="badge badge-success">
                <FiCheckCircle style={{ marginRight: '4px' }} /> Verified Employee
              </span>
            ) : (
              <span className="badge badge-warning">
                <FiClock style={{ marginRight: '4px' }} /> Pending Verification
              </span>
            )}
          </div>

          <h1 style={{ fontSize: '1.85rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
            Welcome, {currentUser?.name}! 👋
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: 0, maxWidth: '640px' }}>
            {currentUser?.designation} at <strong style={{ color: 'var(--text-main)' }}>{currentUser?.company}</strong>. Review pre-vetted candidates, audit certificates, and approve employee referrals.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {isVerifiedReferrer ? (
            <Link to="/referrer/create-job">
              <Button variant="secondary" icon={FiPlusCircle}>
                Post New Vacancy
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled title="Verification required to publish vacancies">
              Verification Required
            </Button>
          )}
          <Link to="/referrer/referral-requests">
            <Button variant="outline" icon={FiTrendingUp}>
              Referral Requests ({pendingReferralDecisions})
            </Button>
          </Link>
        </div>
      </div>

      {/* Unverified Warning Banner if pending */}
      {isPending && (
        <div style={{
          backgroundColor: 'var(--color-warning-bg)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          borderRadius: 'var(--radius-lg)',
          padding: '18px 24px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '14px',
        }}>
          <FiAlertTriangle color="var(--color-warning)" size={26} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: 'var(--color-warning)', fontSize: '1rem', display: 'block', marginBottom: '4px' }}>
              Referrer Account Pending Platform Admin Verification
            </strong>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', margin: 0, lineHeight: 1.5 }}>
              Under platform rules, new referrers cannot post vacancies or submit referrals until verified by Admin. You may preview candidate applications and certificates in the meantime. Log in as <code>admin@skill2refer.com</code> to verify this account.
            </p>
          </div>
        </div>
      )}

      {/* Dashboard Metrics Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '18px',
      }}>
        <StatCard
          title="Total Vacancies"
          value={totalJobs}
          icon={FiBriefcase}
          badgeText={`${activeJobs} Active`}
          badgeType="primary"
          color="var(--color-secondary)"
        />
        <StatCard
          title="Candidate Applications"
          value={totalApplications}
          icon={FiUsers}
          badgeText="Total"
          badgeType="secondary"
          color="#38BDF8"
        />
        <StatCard
          title="Pending Certificates"
          value={pendingCerts}
          icon={FiAward}
          badgeText="To Audit"
          badgeType="warning"
          color="var(--color-warning)"
        />
        <StatCard
          title="Pending Referral Decisions"
          value={pendingReferralDecisions}
          icon={FiTrendingUp}
          badgeText="Action Needed"
          badgeType={pendingReferralDecisions > 0 ? 'error' : 'success'}
          color="var(--color-primary)"
        />
      </div>

      {/* Main Grid: Recent Applications & Job-wise candidate stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px',
      }}>
        {/* Recent Applications Column */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              Recent Candidate Submissions
            </h3>
            <Link to="/referrer/candidate-applications" style={{ fontSize: '0.85rem', color: 'var(--color-secondary)', fontWeight: 600 }}>
              View All ({totalApplications}) →
            </Link>
          </div>

          {myApplications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No applications submitted yet for your vacancies.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myApplications.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                      {app.candidateName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Applying for: <strong>{app.jobTitle}</strong>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Assessment: {app.assessmentScore ? `${app.assessmentScore}% (${app.assessmentStatus})` : 'Pending'} • Interview: {app.interviewScore ? `${app.interviewScore}/100` : 'Pending'}
                    </div>
                  </div>

                  <Link to="/referrer/referral-requests">
                    <Button variant="outline" size="sm">
                      Review Candidate →
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Job-wise Candidate Stats Column */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              Vacancy Pipeline Overview
            </h3>
            <Link to="/referrer/manage-jobs" style={{ fontSize: '0.85rem', color: 'var(--color-secondary)', fontWeight: 600 }}>
              Manage Vacancies →
            </Link>
          </div>

          {myJobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
              No vacancies created yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {myJobs.map((job) => {
                const applicants = myApplications.filter((a) => a.jobId === job.id);
                const approvedCount = applicants.filter((a) => a.status === 'Approved' || a.status === 'Referral Submitted').length;

                return (
                  <div
                    key={job.id}
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <span className="badge badge-primary" style={{ fontSize: '0.68rem', marginBottom: '4px' }}>
                          {job.status}
                        </span>
                        <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>
                          {job.title}
                        </h4>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                        Fee: ${job.referralFee}
                      </span>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      paddingTop: '8px',
                      borderTop: '1px solid var(--border-color)',
                    }}>
                      <span>Applicants: <strong>{applicants.length}</strong></span>
                      <span>Approved Referrals: <strong>{approvedCount}</strong></span>
                      <Link to="/referrer/candidate-applications" style={{ color: 'var(--color-primary)' }}>
                        Inspect Candidates →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReferrerDashboard;
