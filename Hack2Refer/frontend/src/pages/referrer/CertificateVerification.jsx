import React, { useState } from 'react';
import { 
  FiAward, 
  FiCheckCircle, 
  FiXCircle, 
  FiAlertCircle, 
  FiExternalLink, 
  FiEye, 
  FiCheck, 
  FiX 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import { VERIFICATION_STATUS } from '../../utils/constants';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const CertificateVerification = () => {
  const { certificates, verifyCertificate } = useApp();
  const { currentUser, isVerifiedReferrer } = useAuth();

  const [filter, setFilter] = useState('All');
  const [previewCert, setPreviewCert] = useState(null);

  // Reject / Additional Info Action Modal
  const [actionCert, setActionCert] = useState(null);
  const [actionType, setActionType] = useState('Reject'); // 'Reject' | 'Additional Info'
  const [actionReason, setActionReason] = useState('');

  const filteredCerts = certificates.filter((c) => {
    if (filter === 'All') return true;
    return c.status === filter;
  });

  const handleApprove = async (cert) => {
    if (!isVerifiedReferrer) {
      toast.error('Only verified referrers can audit certificates.');
      return;
    }
    const res = await verifyCertificate(
      cert.id,
      VERIFICATION_STATUS.APPROVED,
      'Credential verified by referrer.',
      currentUser.name
    );
    if (res.success) {
      toast.success(`Certificate "${cert.name}" approved!`);
    } else {
      toast.error(res.error || res.message || 'Failed to approve certificate.');
    }
  };

  const handleOpenActionModal = (cert, type) => {
    if (!isVerifiedReferrer) {
      toast.error('Only verified referrers can audit certificates.');
      return;
    }
    setActionCert(cert);
    setActionType(type);
    setActionReason(
      type === 'Reject'
        ? 'Certificate ID could not be validated on the issuer verification portal.'
        : 'Please provide a clearer PDF copy or updated verification link.'
    );
  };

  const handleConfirmAction = async () => {
    if (!actionCert) return;
    const newStatus =
      actionType === 'Reject'
        ? VERIFICATION_STATUS.REJECTED
        : VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED;

    const res = await verifyCertificate(actionCert.id, newStatus, actionReason, currentUser.name);
    if (res.success) {
      toast.info(`Certificate updated: ${newStatus}`);
      setActionCert(null);
      setActionReason('');
    } else {
      toast.error(res.error || res.message || 'Failed to update certificate status.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Candidate Certificate Verification
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Inspect submitted external course certificates, verify online credentials, and approve, reject, or request information.
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['All', VERIFICATION_STATUS.PENDING, VERIFICATION_STATUS.APPROVED, VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED, VERIFICATION_STATUS.REJECTED].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 600,
              backgroundColor: filter === st ? 'var(--color-secondary)' : 'var(--bg-secondary)',
              color: filter === st ? '#ffffff' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
            }}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Certificates List */}
      {filteredCerts.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiAward size={44} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Certificates to Review
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Uploaded certificates from candidate referral requests will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredCerts.map((cert) => {
            const isApproved = cert.status === VERIFICATION_STATUS.APPROVED;
            const isRejected = cert.status === VERIFICATION_STATUS.REJECTED;

            return (
              <div
                key={cert.id}
                className="card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '18px',
                }}
              >
                {/* Certificate Details */}
                <div style={{ flex: 1, minWidth: '300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-primary">{cert.issuer}</span>
                    <span className={`badge ${isApproved ? 'badge-success' : isRejected ? 'badge-error' : 'badge-warning'}`}>
                      {cert.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {cert.name}
                  </h3>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    Credential ID: <code>{cert.certificateId}</code> • Issued on {new Date(cert.issueDate).toLocaleDateString()}
                  </div>

                  {cert.notes && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', maxWidth: '600px' }}>
                      Notes: {cert.notes}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={FiEye}
                    onClick={() => setPreviewCert(cert)}
                  >
                    Inspect Proof
                  </Button>

                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'none' }}
                    >
                      <Button variant="ghost" size="sm" icon={FiExternalLink}>
                        Verify Online
                      </Button>
                    </a>
                  )}

                  {!isApproved && (
                    <Button
                      variant="success"
                      size="sm"
                      icon={FiCheck}
                      onClick={() => handleApprove(cert)}
                    >
                      Approve
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenActionModal(cert, 'Additional Info')}
                  >
                    Request Info
                  </Button>

                  {!isRejected && (
                    <Button
                      variant="danger"
                      size="sm"
                      icon={FiX}
                      onClick={() => handleOpenActionModal(cert, 'Reject')}
                    >
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Certificate Proof Modal */}
      <Modal
        isOpen={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert ? previewCert.name : 'Certificate Details'}
        maxWidth="560px"
      >
        {previewCert && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              padding: '28px',
              backgroundColor: 'var(--bg-secondary)',
              border: '2px solid var(--border-primary)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '20px',
            }}>
              <FiAward size={48} color="var(--color-primary)" style={{ marginBottom: '12px' }} />
              <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                {previewCert.issuer}
              </div>
              <h2 style={{ fontSize: '1.4rem', color: 'var(--text-main)', margin: '8px 0 12px 0' }}>
                {previewCert.name}
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Credential ID: <code>{previewCert.certificateId}</code>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
              <span>Verification Status: <strong style={{ color: 'var(--text-main)' }}>{previewCert.status}</strong></span>
              {previewCert.verificationUrl && (
                <a
                  href={previewCert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  Open External Registry <FiExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Action / Rejection Modal */}
      <Modal
        isOpen={Boolean(actionCert)}
        onClose={() => setActionCert(null)}
        title={actionType === 'Reject' ? 'Reject Certificate' : 'Request Additional Information'}
        maxWidth="500px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setActionCert(null)}>
              Cancel
            </Button>
            <Button
              variant={actionType === 'Reject' ? 'danger' : 'primary'}
              onClick={handleConfirmAction}
            >
              Confirm Update
            </Button>
          </>
        }
      >
        {actionCert && (
          <div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
              Updating certificate status for <strong>{actionCert.name}</strong>. Provide clear feedback for the candidate:
            </p>
            <textarea
              rows={4}
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              placeholder="Enter reason or instructions..."
              style={{ width: '100%', backgroundColor: 'var(--bg-secondary)' }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CertificateVerification;
