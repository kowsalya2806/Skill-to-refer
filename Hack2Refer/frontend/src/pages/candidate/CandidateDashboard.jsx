import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiFileText, 
  FiClock, 
  FiCheckSquare, 
  FiVideo, 
  FiTrendingUp, 
  FiBriefcase, 
  FiArrowRight, 
  FiAward,
  FiAlertCircle
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/cards/StatCard';
import JobCard from '../../components/cards/JobCard';
import Button from '../../components/common/Button';

const CandidateDashboard = () => {
  const { currentUser } = useAuth();
  const { applications, jobs, certificates, assessmentResults, mockInterviews, applyForJob } = useApp();
  const navigate = useNavigate();

  const myApplications = useMemo(
    () => applications.filter((app) => app.candidateId === currentUser?.id),
    [applications, currentUser]
  );

  const totalApplications = myApplications.length;
  const pendingApplications = myApplications.filter(
    (app) => app.status === 'Referral Requested' || app.status === 'Under Referrer Review'
  ).length;
  const approvedReferrals = myApplications.filter(
    (app) => app.status === 'Approved' || app.status === 'Payment Pending' || app.status === 'Payment Successful' || app.status === 'Referral Submitted'
  ).length;
  const completedAssessments = assessmentResults.filter(
    (r) => r.candidateId === currentUser?.id
  ).length;
  const completedInterviews = mockInterviews.filter(
    (i) => i.candidateId === currentUser?.id
  ).length;

  // Recommended jobs (jobs user hasn't applied to yet)
  const appliedJobIds = new Set(myApplications.map((app) => app.jobId));
  const recommendedJobs = jobs.filter((job) => !appliedJobIds.has(job.id)).slice(0, 3);

  const handleApply = (jobId) => {
    navigate(`/candidate/job-details/${jobId}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          background: 'var(--gradient-card)',
          border: '1px solid var(--border-primary)',
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '10px' }}>
            Job Seeker Hub
          </span>
          <h1 style={{ fontSize: '1.85rem', color: 'var(--text-main)', marginBottom: '6px' }}>
            Welcome back, {currentUser?.name}! 👋
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: 0, maxWidth: '600px' }}>
            Complete certificates, technical assessments, and AI mock interviews to earn verified employee referrals.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/candidate/browse-jobs">
            <Button variant="primary" icon={FiBriefcase}>
              Explore Jobs
            </Button>
          </Link>
          <Link to="/candidate/my-certificates">
            <Button variant="outline" icon={FiAward}>
              My Certificates
            </Button>
          </Link>
        </div>
      </div>

      {/* Action alert if referral approved and awaiting payment */}
      {myApplications.some((a) => a.status === 'Approved' || a.status === 'Payment Pending') && (
        <div
          style={{
            backgroundColor: 'rgba(34, 197, 94, 0.12)',
            border: '1px solid rgba(34, 197, 94, 0.4)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FiAlertCircle color="var(--color-success)" size={24} />
            <div>
              <strong style={{ color: 'var(--color-success)', display: 'block' }}>
                Referral Approved & Awaiting Simulated Payment!
              </strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Your referrer approved your application. Complete the simulated referral fee payment to proceed with portal submission.
              </span>
            </div>
          </div>
          <Link to="/candidate/payments">
            <Button variant="success" size="sm">
              Complete Payment →
            </Button>
          </Link>
        </div>
      )}

      {/* Metrics Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '18px',
      }}>
        <StatCard
          title="Total Applications"
          value={totalApplications}
          icon={FiFileText}
          badgeText="Active"
          badgeType="primary"
          color="var(--color-primary)"
        />
        <StatCard
          title="Pending Applications"
          value={pendingApplications}
          icon={FiClock}
          badgeText="In Review"
          badgeType="warning"
          color="var(--color-warning)"
        />
        <StatCard
          title="Completed Assessments"
          value={completedAssessments}
          icon={FiCheckSquare}
          badgeText="Technical"
          badgeType="secondary"
          color="var(--color-secondary)"
        />
        <StatCard
          title="AI Mock Interviews"
          value={completedInterviews}
          icon={FiVideo}
          badgeText="Simulated"
          badgeType="primary"
          color="#38BDF8"
        />
        <StatCard
          title="Approved Referrals"
          value={approvedReferrals}
          icon={FiTrendingUp}
          badgeText="Milestones"
          badgeType="success"
          color="var(--color-success)"
        />
      </div>

      {/* Main Content Grid: Recent Applications & Recommended Jobs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px',
      }}>
        {/* Recent Applications Column */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              Recent Applications
            </h3>
            <Link to="/candidate/my-applications" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600 }}>
              View All ({totalApplications}) →
            </Link>
          </div>

          {myApplications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
              <FiFileText size={36} style={{ marginBottom: '10px', opacity: 0.5 }} />
              <p style={{ margin: '0 0 16px 0' }}>You haven't applied for any referrals yet.</p>
              <Link to="/candidate/browse-jobs">
                <Button variant="primary" size="sm">
                  Browse Open Vacancies
                </Button>
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {myApplications.slice(0, 3).map((app) => (
                <div
                  key={app.id}
                  style={{
                    padding: '16px',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="badge badge-secondary" style={{ fontSize: '0.68rem' }}>
                        {app.company}
                      </span>
                      <span className="badge badge-primary" style={{ fontSize: '0.68rem' }}>
                        {app.status}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                      {app.jobTitle}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Referrer: {app.referrerName} • Applied: {new Date(app.applicationDate).toLocaleDateString()}
                    </div>
                  </div>
                  <Link to="/candidate/referral-tracking">
                    <Button variant="outline" size="sm">
                      Track Progress →
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workflow Quick-Launch Card */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>
            Next Steps in Your Referral Journey
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Step 1: Upload Certificates */}
            <Link
              to="/candidate/my-certificates"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                textDecoration: 'none',
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(139, 92, 246, 0.15)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <FiAward size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  1. Upload External Certificates
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {certificates.length} certificate(s) uploaded
                </div>
              </div>
              <FiArrowRight color="var(--text-muted)" />
            </Link>

            {/* Step 2: Complete Assessment */}
            <Link
              to="/candidate/technical-assessment"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                textDecoration: 'none',
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                color: 'var(--color-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <FiCheckSquare size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  2. Pass Assigned Technical Assessment
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Timed MCQ tests to verify core stack skills
                </div>
              </div>
              <FiArrowRight color="var(--text-muted)" />
            </Link>

            {/* Step 3: Attend AI Mock Interview */}
            <Link
              to="/candidate/mock-interview"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                textDecoration: 'none',
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <FiVideo size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  3. Attend AI Mock Interview
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Video or text response with automated feedback
                </div>
              </div>
              <FiArrowRight color="var(--text-muted)" />
            </Link>

            {/* Step 4: Referral Tracking & Payment */}
            <Link
              to="/candidate/referral-tracking"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                textDecoration: 'none',
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                color: 'var(--color-warning)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <FiTrendingUp size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  4. Track Decisions & Simulated Fees
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Transparent 9-stage progression timeline
                </div>
              </div>
              <FiArrowRight color="var(--text-muted)" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recommended Jobs Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: '0 0 4px 0' }}>
              Recommended Referral Vacancies
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              Posted by verified company employees matched to your profile
            </p>
          </div>
          <Link to="/candidate/browse-jobs">
            <Button variant="ghost" size="sm">
              Browse All Jobs →
            </Button>
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
        }}>
          {recommendedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onApply={handleApply}
              isApplied={appliedJobIds.has(job.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
