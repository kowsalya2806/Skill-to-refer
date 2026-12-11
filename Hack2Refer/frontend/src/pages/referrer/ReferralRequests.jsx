import React, { useState, useMemo } from 'react';
import { 
  FiTrendingUp, 
  FiCheckCircle, 
  FiXCircle, 
  FiClock, 
  FiDollarSign, 
  FiAward, 
  FiFileText, 
  FiVideo, 
  FiSend, 
  FiEye, 
  FiAlertTriangle,
  FiUserCheck 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const ReferralRequests = () => {
  const { applications, jobs, decideReferralRequest, markReferralSubmitted } = useApp();
  const { currentUser, isVerifiedReferrer } = useAuth();

  const [activeDecisionApp, setActiveDecisionApp] = useState(null);
  const [decisionType, setDecisionType] = useState('Approve'); // 'Approve' | 'Reject'
  const [feedbackText, setFeedbackText] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // Filter applications for this referrer's vacancies
  const myJobs = useMemo(
    () => jobs.filter((j) => j.referrerId === currentUser?.id || j.referrerCompany === currentUser?.company),
    [jobs, currentUser]
  );
  const myJobIds = new Set(myJobs.map((j) => j.id));

  const myApplications = useMemo(
    () => applications.filter((app) => myJobIds.has(app.jobId) || app.referrerId === currentUser?.id),
    [applications, myJobIds, currentUser]
  );

  const handleOpenDecisionModal = (app, type) => {
    if (!isVerifiedReferrer) {
      toast.error('Only verified referrers can approve or reject referrals.');
      return;
    }
    setActiveDecisionApp(app);
    setDecisionType(type);
    setFeedbackText(
      type === 'Approve'
        ? 'Candidate has successfully proven technical competence and passed skill checks. Approved for corporate referral!'
        : 'Candidate does not meet current experience or skill requirements.'
    );
    setRejectionReason(
      type === 'Reject' ? 'Experience or assessment threshold requirements not satisfied.' : ''
    );
  };

  const handleConfirmDecision = async () => {
    if (!activeDecisionApp) return;

    const res = await decideReferralRequest(
      activeDecisionApp.id,
      decisionType,
      rejectionReason,
      feedbackText,
      currentUser.name
    );

    if (!res.success) {
      toast.error(res.error || res.message || 'Failed to submit referral decision.');
      return;
    }

    if (decisionType === 'Approve') {
      toast.success(
        `Referral request approved for ${activeDecisionApp.candidateName}! Candidate can now complete simulated payment.`
      );
    } else {
      toast.info(`Referral request rejected for ${activeDecisionApp.candidateName}.`);
    }

    setActiveDecisionApp(null);
  };

  const handleMarkSubmitted = async (app) => {
    if (!isVerifiedReferrer) {
      toast.error('Only verified referrers can submit referrals.');
      return;
    }
    const res = await markReferralSubmitted(app.id);
    if (res.success) {
      toast.success(
        `Referral for ${app.candidateName} marked as submitted to ${app.company} internal portal!`
      );
    } else {
      toast.error(res.error || res.message || 'Failed to mark referral as submitted.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Referral Requests & Decisions
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Make final referral approval decisions based on verified certificates, MCQ assessment scores, and AI mock interview evaluations.
        </p>
      </div>

      {!isVerifiedReferrer && (
        <div style={{
          backgroundColor: 'var(--color-warning-bg)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <FiAlertTriangle color="var(--color-warning)" size={24} style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>
            <strong>Verification Pending:</strong> Only verified referrers can make referral approval decisions or submit candidates to internal corporate portals.
          </div>
        </div>
      )}

      {/* Applications List */}
      {myApplications.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiTrendingUp size={44} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Referral Requests Pending
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            When candidates apply and complete the skill pipeline, they will appear here for decision.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {myApplications.map((app) => {
            const isApproved = app.status === 'Approved';
            const isPaymentPending = app.status === 'Payment Pending';
            const isPaid = app.paymentStatus === 'Paid';
            const isSubmitted = app.status === 'Referral Submitted';
            const isRejected = app.status === 'Rejected';

            return (
              <div
                key={app.id}
                className="card"
                style={{
                  padding: '28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  border: isSubmitted
                    ? '1px solid rgba(34, 197, 94, 0.4)'
                    : isApproved
                    ? '1px solid rgba(99, 102, 241, 0.4)'
                    : '1px solid var(--border-color)',
                }}
              >
                {/* Top Details */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span className="badge badge-secondary">{app.company}</span>
                      <span className={`badge ${isSubmitted || isPaid ? 'badge-success' : isRejected ? 'badge-error' : 'badge-primary'}`}>
                        {app.status}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', margin: '4px 0' }}>
                      {app.candidateName}
                    </h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Applying for: <strong>{app.jobTitle}</strong> • {app.candidateEmail}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Simulated Fee</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                      ${app.referralFee}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isPaid ? 'var(--color-success)' : 'var(--text-muted)' }}>
                      {isPaid ? '✓ Paid by Candidate' : 'Fee Pending Approval/Payment'}
                    </div>
                  </div>
                </div>

                {/* Candidate Proof & Performance Strip */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  backgroundColor: 'var(--bg-secondary)',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.82rem',
                }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      Assessment Performance
                    </span>
                    <strong style={{ color: app.assessmentStatus === 'Passed' ? 'var(--color-success)' : 'var(--text-main)', fontSize: '0.95rem' }}>
                      {app.assessmentScore ? `${app.assessmentScore}% (${app.assessmentStatus})` : 'Pending'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      AI Mock Interview Score
                    </span>
                    <strong style={{ color: 'var(--color-secondary)', fontSize: '0.95rem' }}>
                      {app.interviewScore ? `${app.interviewScore}/100` : 'Pending'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      Application Stage
                    </span>
                    <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
                      {app.status}
                    </strong>
                  </div>
                </div>

                {/* Feedback Note if any */}
                {app.feedback && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', backgroundColor: 'rgba(23, 31, 46, 0.8)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <strong style={{ color: 'var(--text-main)' }}>Referrer Feedback:</strong> {app.feedback}
                  </div>
                )}

                {/* Referrer Decision Action Bar */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap', alignItems: 'center' }}>
                  {/* If not yet decided */}
                  {!isApproved && !isPaid && !isSubmitted && !isRejected && (
                    <>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={FiXCircle}
                        onClick={() => handleOpenDecisionModal(app, 'Reject')}
                        disabled={!isVerifiedReferrer}
                      >
                        Reject Referral
                      </Button>
                      <Button
                        variant="success"
                        size="sm"
                        icon={FiCheckCircle}
                        onClick={() => handleOpenDecisionModal(app, 'Approve')}
                        disabled={!isVerifiedReferrer}
                      >
                        Approve Referral
                      </Button>
                    </>
                  )}

                  {/* If Approved and Awaiting Payment */}
                  {(isApproved || isPaymentPending) && !isPaid && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-warning)', fontWeight: 600 }}>
                      ⏳ Awaiting candidate simulated fee payment (${app.referralFee})
                    </span>
                  )}

                  {/* If Paid, Allow Referrer to Submit to Portal */}
                  {isPaid && !isSubmitted && (
                    <Button
                      variant="primary"
                      icon={FiSend}
                      onClick={() => handleMarkSubmitted(app)}
                      disabled={!isVerifiedReferrer}
                    >
                      Mark Referral as Submitted to {app.company} Portal
                    </Button>
                  )}

                  {/* If already submitted */}
                  {isSubmitted && (
                    <span className="badge badge-success" style={{ padding: '8px 16px', fontSize: '0.88rem' }}>
                      <FiCheckCircle style={{ marginRight: '6px' }} />
                      Submitted to Internal Company Portal
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Decision Modal */}
      <Modal
        isOpen={Boolean(activeDecisionApp)}
        onClose={() => setActiveDecisionApp(null)}
        title={decisionType === 'Approve' ? 'Approve Referral Request' : 'Reject Referral Request'}
        maxWidth="500px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setActiveDecisionApp(null)}>
              Cancel
            </Button>
            <Button
              variant={decisionType === 'Approve' ? 'success' : 'danger'}
              onClick={handleConfirmDecision}
            >
              Confirm {decisionType}
            </Button>
          </>
        }
      >
        {activeDecisionApp && (
          <div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Making referral decision for <strong>{activeDecisionApp.candidateName}</strong> applying for{' '}
              <strong>{activeDecisionApp.jobTitle}</strong>.
            </p>

            {decisionType === 'Reject' && (
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Rejection Reason *
                </label>
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Assessment score or experience requirements not met."
                />
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Feedback for Candidate
              </label>
              <textarea
                rows={3}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Add constructive feedback..."
              />
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              * Decision will update the candidate's Referral Tracking milestone timeline in real time.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ReferralRequests;
