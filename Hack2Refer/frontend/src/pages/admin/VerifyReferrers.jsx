import React, { useState } from 'react';
import {
  FiShield,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertTriangle,
  FiEye,
  FiFileText,
  FiSearch,
  FiFilter,
  FiDownload,
  FiRotateCcw,
  FiMessageSquare,
  FiInfo,
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext';
import { VERIFICATION_STATUS, ROLES } from '../../utils/constants';

const VerifyReferrers = () => {
  const { users, currentUser, verifyReferrerStatus } = useAuth();
  const { verificationLogs, addVerificationLog } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [proofModalReferrer, setProofModalReferrer] = useState(null);
  const [decisionModal, setDecisionModal] = useState({
    isOpen: false,
    referrer: null,
    action: '', // 'Approved', 'Rejected', 'Additional Information Required', 'Revoked'
    reason: '',
  });

  const [feedbackMessage, setFeedbackMessage] = useState(null);

  // All referrers
  const referrers = users.filter((u) => u.role === ROLES.REFERRER);

  const pendingCount = referrers.filter(
    (r) => r.verificationStatus === VERIFICATION_STATUS.PENDING
  ).length;
  const verifiedCount = referrers.filter(
    (r) => r.verificationStatus === VERIFICATION_STATUS.APPROVED
  ).length;
  const rejectedCount = referrers.filter(
    (r) =>
      r.verificationStatus === VERIFICATION_STATUS.REJECTED ||
      r.verificationStatus === VERIFICATION_STATUS.REVOKED
  ).length;

  const filteredReferrers = referrers.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.company && r.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.designation && r.designation.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'All' ||
      r.verificationStatus === statusFilter ||
      (!r.verificationStatus && statusFilter === VERIFICATION_STATUS.PENDING);

    return matchesSearch && matchesStatus;
  });

  const openDecisionModal = (referrer, action) => {
    setDecisionModal({
      isOpen: true,
      referrer,
      action,
      reason: '',
    });
  };

  const handleExecuteDecision = async () => {
    const { referrer, action, reason } = decisionModal;
    if (!referrer || !action) return;

    if (
      (action === VERIFICATION_STATUS.REJECTED ||
        action === VERIFICATION_STATUS.REVOKED ||
        action === VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED) &&
      !reason.trim()
    ) {
      alert('A formal justification reason is mandatory for this verification decision.');
      return;
    }

    const adminName = currentUser?.name || 'Admin Supervisor';
    const res = await verifyReferrerStatus(referrer.id, action, reason, adminName);

    if (res.success) {
      await addVerificationLog();

      setFeedbackMessage({
        type: 'success',
        text: `Verification status for ${referrer.name} updated to "${action}".`,
      });

      setDecisionModal({ isOpen: false, referrer: null, action: '', reason: '' });
      setTimeout(() => setFeedbackMessage(null), 4000);
    } else {
      setFeedbackMessage({
        type: 'error',
        text: res.error || res.message || 'Verification decision failed.',
      });
      setTimeout(() => setFeedbackMessage(null), 4000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
      {/* Title & Stats */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h2
            style={{
              fontSize: '1.4rem',
              color: 'var(--text-main)',
              margin: '0 0 4px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <FiShield color="var(--color-primary-light)" />
            Referrer Verification Center
          </h2>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Validate employment badges and partner authorization contracts. Unverified referrers cannot publish vacancies.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge-warning">{pendingCount} Pending</span>
          <span className="badge badge-success">{verifiedCount} Verified</span>
          <span className="badge badge-error">{rejectedCount} Rejected / Revoked</span>
        </div>
      </div>

      {/* Action Notification */}
      {feedbackMessage && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid var(--color-success)',
            color: 'var(--color-success)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FiCheckCircle />
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flex: 1,
            minWidth: '260px',
            backgroundColor: 'var(--bg-tertiary)',
            padding: '8px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
          }}
        >
          <FiSearch color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search referrer by name, corporate email, company, or title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-main)',
              fontSize: '0.88rem',
              width: '100%',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 12px',
              fontSize: '0.85rem',
              outline: 'none',
            }}
          >
            <option value="All">All Statuses ({referrers.length})</option>
            <option value={VERIFICATION_STATUS.PENDING}>
              Pending Verification ({pendingCount})
            </option>
            <option value={VERIFICATION_STATUS.APPROVED}>
              Verified ({verifiedCount})
            </option>
            <option value={VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED}>
              Info Required
            </option>
            <option value={VERIFICATION_STATUS.REJECTED}>Rejected</option>
            <option value={VERIFICATION_STATUS.REVOKED}>Revoked</option>
          </select>
        </div>
      </div>

      {/* Referrers Queue Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.88rem',
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderBottom: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                <th style={{ padding: '14px 20px' }}>Referrer</th>
                <th style={{ padding: '14px 16px' }}>Category</th>
                <th style={{ padding: '14px 16px' }}>Company & Designation</th>
                <th style={{ padding: '14px 16px' }}>Proof Document</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 16px' }}>Submission Date</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReferrers.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No referrers found in this filter view.
                  </td>
                </tr>
              ) : (
                filteredReferrers.map((r) => {
                  const isVerified =
                    r.verificationStatus === VERIFICATION_STATUS.APPROVED;
                  const isPending =
                    !r.verificationStatus ||
                    r.verificationStatus === VERIFICATION_STATUS.PENDING;
                  const isRejected =
                    r.verificationStatus === VERIFICATION_STATUS.REJECTED;
                  const isRevoked =
                    r.verificationStatus === VERIFICATION_STATUS.REVOKED;
                  const isInfoReq =
                    r.verificationStatus ===
                    VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED;

                  return (
                    <tr
                      key={r.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: isPending ? 'rgba(245, 158, 11, 0.02)' : 'transparent',
                      }}
                      className="table-row-hover"
                    >
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={r.avatar}
                            alt={r.name}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: isVerified
                                ? '2px solid var(--color-success)'
                                : isPending
                                ? '2px solid var(--color-warning)'
                                : '2px solid var(--color-danger)',
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                              {r.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {r.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'rgba(99, 102, 241, 0.12)',
                            color: 'var(--color-primary-light)',
                            fontWeight: '600',
                          }}
                        >
                          {r.referrerCategory || 'Company Employee'}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                          {r.company}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {r.designation}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <button
                          onClick={() => setProofModalReferrer(r)}
                          style={{
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '4px 8px',
                            color: 'var(--color-primary-light)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.78rem',
                          }}
                          className="hover-bright"
                        >
                          <FiFileText />
                          <span>{r.proofName || 'proof.pdf'}</span>
                        </button>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          className={`badge ${
                            isVerified
                              ? 'badge-success'
                              : isPending
                              ? 'badge-warning'
                              : isInfoReq
                              ? 'badge-purple'
                              : 'badge-error'
                          }`}
                        >
                          {r.verificationStatus || 'Pending Verification'}
                        </span>
                      </td>

                      <td
                        style={{
                          padding: '14px 16px',
                          color: 'var(--text-secondary)',
                          fontSize: '0.8rem',
                        }}
                      >
                        {r.createdAt
                          ? new Date(r.createdAt).toLocaleDateString()
                          : 'Jan 2026'}
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: '6px',
                            flexWrap: 'wrap',
                          }}
                        >
                          {/* If not verified, can Approve */}
                          {!isVerified && (
                            <Button
                              variant="success"
                              size="sm"
                              icon={FiCheckCircle}
                              onClick={() =>
                                openDecisionModal(r, VERIFICATION_STATUS.APPROVED)
                              }
                            >
                              Approve
                            </Button>
                          )}

                          {/* If pending or info required, can Reject */}
                          {(isPending || isInfoReq) && (
                            <Button
                              variant="danger"
                              size="sm"
                              icon={FiXCircle}
                              onClick={() =>
                                openDecisionModal(r, VERIFICATION_STATUS.REJECTED)
                              }
                            >
                              Reject
                            </Button>
                          )}

                          {/* If pending, can Request Info */}
                          {isPending && (
                            <Button
                              variant="outline"
                              size="sm"
                              icon={FiMessageSquare}
                              onClick={() =>
                                openDecisionModal(
                                  r,
                                  VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED
                                )
                              }
                            >
                              Request Info
                            </Button>
                          )}

                          {/* If verified, can Revoke */}
                          {isVerified && (
                            <Button
                              variant="danger"
                              size="sm"
                              icon={FiRotateCcw}
                              onClick={() =>
                                openDecisionModal(r, VERIFICATION_STATUS.REVOKED)
                              }
                            >
                              Revoke
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification History Log Section */}
      <div className="card" style={{ padding: '24px' }}>
        <h3
          style={{
            fontSize: '1.05rem',
            color: 'var(--text-main)',
            margin: '0 0 6px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FiClock color="var(--color-primary-light)" />
          Referrer Verification Audit Trail
        </h3>
        <p
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            marginBottom: '16px',
          }}
        >
          Historical log of administrative approval, rejection, and revocation actions.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {verificationLogs.map((log) => (
            <div
              key={log.id}
              style={{
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                    {log.referrerName} ({log.company})
                  </span>
                  <span
                    className={`badge ${
                      log.action === 'Approved'
                        ? 'badge-success'
                        : log.action === 'Pending Verification'
                        ? 'badge-warning'
                        : 'badge-error'
                    }`}
                    style={{ fontSize: '0.72rem' }}
                  >
                    {log.action}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                    lineHeight: '1.4',
                  }}
                >
                  {log.reason}
                </div>
              </div>

              <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <div>By: {log.adminName || 'Admin Supervisor'}</div>
                <div>{new Date(log.date).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Proof Inspection Modal */}
      {proofModalReferrer && (
        <Modal
          isOpen={Boolean(proofModalReferrer)}
          onClose={() => setProofModalReferrer(null)}
          title={`Authorization Document: ${proofModalReferrer.name}`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div
              style={{
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Document Filename</div>
                <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)' }}>
                  {proofModalReferrer.proofName || 'corporate-proof.pdf'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Submitted by {proofModalReferrer.name} &bull; {proofModalReferrer.company}
                </div>
              </div>

              <a
                href={proofModalReferrer.proofUrl || '#'}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <Button variant="outline" size="sm" icon={FiDownload}>
                  Download Document
                </Button>
              </a>
            </div>

            {/* Simulated Document Viewer */}
            <div
              style={{
                height: '320px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#0F172A',
                border: '2px dashed var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(99, 102, 241, 0.2)',
                  color: 'var(--color-primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '14px',
                }}
              >
                <FiFileText size={32} />
              </div>
              <h4 style={{ color: 'var(--text-main)', margin: '0 0 6px 0' }}>
                Corporate Verification Credential Preview
              </h4>
              <p
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  maxWidth: '440px',
                  margin: 0,
                  lineHeight: '1.5',
                }}
              >
                Document verified on corporate letterhead for{' '}
                <strong>{proofModalReferrer.company}</strong> under category:{' '}
                <em>{proofModalReferrer.referrerCategory}</em>.
              </p>
              <div
                style={{
                  marginTop: '16px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.78rem',
                  color: 'var(--color-success)',
                }}
              >
                <FiCheckCircle /> Cryptographic Signature Intact (Simulated)
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setProofModalReferrer(null)}
              >
                Close Viewer
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Decision Modal (Approve, Reject, Revoke, Request Info) */}
      {decisionModal.isOpen && (
        <Modal
          isOpen={decisionModal.isOpen}
          onClose={() =>
            setDecisionModal({ isOpen: false, referrer: null, action: '', reason: '' })
          }
          title={`${decisionModal.action}: ${decisionModal.referrer?.name}`}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor:
                  decisionModal.action === VERIFICATION_STATUS.APPROVED
                    ? 'rgba(16, 185, 129, 0.1)'
                    : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${
                  decisionModal.action === VERIFICATION_STATUS.APPROVED
                    ? 'rgba(16, 185, 129, 0.3)'
                    : 'rgba(239, 68, 68, 0.3)'
                }`,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <FiInfo
                size={22}
                color={
                  decisionModal.action === VERIFICATION_STATUS.APPROVED
                    ? 'var(--color-success)'
                    : 'var(--color-danger)'
                }
                style={{ flexShrink: 0, marginTop: '2px' }}
              />
              <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
                {decisionModal.action === VERIFICATION_STATUS.APPROVED ? (
                  <span>
                    Approving <strong>{decisionModal.referrer?.name}</strong> will grant them full
                    verified referrer privileges. They will be immediately permitted to post job
                    vacancies and evaluate candidate referral requests.
                  </span>
                ) : decisionModal.action === VERIFICATION_STATUS.REVOKED ? (
                  <span>
                    Revoking verification for <strong>{decisionModal.referrer?.name}</strong> will
                    freeze their job posting capabilities and block new referral authorizations.
                  </span>
                ) : (
                  <span>
                    Rejecting or requesting information will notify the referrer and provide them with
                    feedback regarding their credentials.
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                Administrative Decision Reason / Note:
                {decisionModal.action !== VERIFICATION_STATUS.APPROVED && (
                  <span style={{ color: 'var(--color-danger)' }}> * (Mandatory)</span>
                )}
              </label>
              <textarea
                rows="3"
                placeholder={
                  decisionModal.action === VERIFICATION_STATUS.APPROVED
                    ? 'Optional confirmation note (e.g., Corporate ID verified against registry).'
                    : 'Mandatory rationale for rejection, revocation, or additional requirements...'
                }
                value={decisionModal.reason}
                onChange={(e) =>
                  setDecisionModal({ ...decisionModal, reason: e.target.value })
                }
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '10px',
              }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setDecisionModal({ isOpen: false, referrer: null, action: '', reason: '' })
                }
              >
                Cancel
              </Button>
              <Button
                variant={
                  decisionModal.action === VERIFICATION_STATUS.APPROVED
                    ? 'success'
                    : 'danger'
                }
                size="sm"
                onClick={handleExecuteDecision}
              >
                Confirm {decisionModal.action}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default VerifyReferrers;
