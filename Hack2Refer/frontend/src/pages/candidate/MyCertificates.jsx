import React, { useState } from 'react';
import { 
  FiAward, 
  FiUploadCloud, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle, 
  FiExternalLink, 
  FiEye, 
  FiPlus, 
  FiFileText 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import { fileApi, extractApiErrorMessage } from '../../services/api';
import { VERIFICATION_STATUS } from '../../utils/constants';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const MyCertificates = () => {
  const { certificates, addCertificate } = useApp();
  const { currentUser } = useAuth();

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewCert, setPreviewCert] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    issuer: '',
    issueDate: '',
    certificateId: '',
    verificationUrl: '',
    fileName: '',
    fileType: '',
    fileId: null,
  });
  const [formErrors, setFormErrors] = useState({});

  const userCertificates = certificates.filter(
    (c) => c.candidateId === currentUser?.id || !c.candidateId
  );

  const filteredCerts = userCertificates.filter((c) => {
    if (statusFilter === 'All') return true;
    return c.status === statusFilter;
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFormData((prev) => ({
        ...prev,
        fileName: file.name,
        fileType: file.type,
      }));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Certificate name is required.';
    if (!formData.issuer.trim()) errors.issuer = 'Issuing organization is required.';
    if (!formData.issueDate) errors.issueDate = 'Issue date is required.';
    if (!formData.certificateId.trim()) errors.certificateId = 'Certificate ID is required.';
    if (!formData.verificationUrl.trim()) errors.verificationUrl = 'Verification URL is required.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      let uploadedFileId = formData.fileId;
      let uploadedFileName = formData.fileName;
      let uploadedFileType = formData.fileType;

      if (selectedFile) {
        const uploaded = await fileApi.upload(selectedFile, 'CERTIFICATE');
        uploadedFileId = uploaded.id;
        uploadedFileName = uploaded.fileName || selectedFile.name;
        uploadedFileType = uploaded.contentType || selectedFile.type;
      }

      const res = await addCertificate({
        ...formData,
        fileId: uploadedFileId,
        fileName: uploadedFileName || 'certificate-credential.pdf',
        fileType: uploadedFileType || 'application/pdf',
      });

      if (res.success) {
        toast.success('Certificate uploaded for referrer verification!');
        setUploadModalOpen(false);
        setSelectedFile(null);
        setFormData({
          name: '',
          issuer: '',
          issueDate: '',
          certificateId: '',
          verificationUrl: '',
          fileName: '',
          fileType: '',
          fileId: null,
        });
        setFormErrors({});
      } else {
        toast.error(res.error || res.message || 'Failed to upload certificate.');
      }
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to upload certificate file.'));
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case VERIFICATION_STATUS.APPROVED:
        return { badge: 'badge-success', icon: FiCheckCircle };
      case VERIFICATION_STATUS.REJECTED:
        return { badge: 'badge-error', icon: FiAlertCircle };
      case VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED:
        return { badge: 'badge-warning', icon: FiAlertCircle };
      case VERIFICATION_STATUS.PENDING:
      default:
        return { badge: 'badge-warning', icon: FiClock };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
            External Course Certificates
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
            Upload verified certificates (Coursera, Udemy, AWS, Google) for referrer verification.
          </p>
        </div>
        <Button variant="primary" icon={FiPlus} onClick={() => setUploadModalOpen(true)}>
          Upload Certificate
        </Button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['All', VERIFICATION_STATUS.APPROVED, VERIFICATION_STATUS.PENDING, VERIFICATION_STATUS.ADDITIONAL_INFO_REQUIRED].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 600,
              backgroundColor: statusFilter === tab ? 'var(--color-primary)' : 'var(--bg-secondary)',
              color: statusFilter === tab ? '#ffffff' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Certificates Grid */}
      {filteredCerts.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiAward size={48} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Certificates Found
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Upload course credentials to strengthen your referral applications.
          </p>
          <Button variant="primary" icon={FiPlus} onClick={() => setUploadModalOpen(true)}>
            Upload Your First Certificate
          </Button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '20px',
        }}>
          {filteredCerts.map((cert) => {
            const { badge, icon: StatusIcon } = getStatusBadge(cert.status);
            return (
              <div
                key={cert.id}
                className="card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                      {cert.issuer}
                    </span>
                    <span className={`badge ${badge}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem' }}>
                      <StatusIcon /> {cert.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                    {cert.name}
                  </h3>

                  <div style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px',
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}>
                    <div>
                      <strong style={{ color: 'var(--text-main)' }}>ID:</strong> {cert.certificateId}
                    </div>
                    <div>
                      <strong style={{ color: 'var(--text-main)' }}>Issued:</strong> {new Date(cert.issueDate).toLocaleDateString()}
                    </div>
                    {cert.verifiedBy && (
                      <div style={{ color: 'var(--color-success)', marginTop: '4px' }}>
                        ✓ Verified by {cert.verifiedBy}
                      </div>
                    )}
                  </div>

                  {cert.notes && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: '0 0 16px 0' }}>
                      {cert.notes}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    style={{ flex: 1 }}
                    icon={FiEye}
                    onClick={() => setPreviewCert(cert)}
                  >
                    Preview
                  </Button>
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'none' }}
                    >
                      <Button variant="ghost" size="sm" icon={FiExternalLink}>
                        Verify
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Certificate Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload External Certificate"
        maxWidth="540px"
      >
        <form onSubmit={handleUploadSubmit}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Certificate Name *
            </label>
            <input
              type="text"
              placeholder="e.g. AWS Certified Solutions Architect Associate"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {formErrors.name && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{formErrors.name}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Issuing Organization *
              </label>
              <input
                type="text"
                placeholder="e.g. Coursera / AWS"
                value={formData.issuer}
                onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
              />
              {formErrors.issuer && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{formErrors.issuer}</span>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Issue Date *
              </label>
              <input
                type="date"
                value={formData.issueDate}
                onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
              />
              {formErrors.issueDate && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{formErrors.issueDate}</span>}
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Certificate ID / Serial Number *
            </label>
            <input
              type="text"
              placeholder="e.g. AWS-SOL-884920"
              value={formData.certificateId}
              onChange={(e) => setFormData({ ...formData, certificateId: e.target.value })}
            />
            {formErrors.certificateId && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{formErrors.certificateId}</span>}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Online Verification URL *
            </label>
            <input
              type="url"
              placeholder="https://coursera.org/verify/..."
              value={formData.verificationUrl}
              onChange={(e) => setFormData({ ...formData, verificationUrl: e.target.value })}
            />
            {formErrors.verificationUrl && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{formErrors.verificationUrl}</span>}
          </div>

          {/* File Upload Selector */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Upload Certificate Document (PDF or Image)
            </label>
            <div style={{
              border: '1px dashed var(--border-color)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              backgroundColor: 'var(--bg-secondary)',
              cursor: 'pointer',
            }}>
              <input
                type="file"
                id="cert-file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="cert-file" style={{ cursor: 'pointer', display: 'block' }}>
                <FiUploadCloud size={24} color="var(--color-primary)" style={{ margin: '0 auto 6px auto' }} />
                <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 600 }}>
                  {formData.fileName ? `Selected: ${formData.fileName}` : 'Choose PDF or Certificate Image'}
                </div>
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="ghost" onClick={() => setUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit for Verification
            </Button>
          </div>
        </form>
      </Modal>

      {/* Certificate Preview Modal */}
      <Modal
        isOpen={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert ? previewCert.name : 'Certificate Preview'}
        maxWidth="600px"
      >
        {previewCert && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              padding: '30px 20px',
              backgroundColor: 'var(--bg-secondary)',
              border: '2px solid var(--border-primary)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '20px',
            }}>
              <FiAward size={48} color="var(--color-primary)" style={{ marginBottom: '12px' }} />
              <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {previewCert.issuer}
              </div>
              <h2 style={{ fontSize: '1.5rem', color: 'var(--text-main)', margin: '8px 0 14px 0' }}>
                {previewCert.name}
              </h2>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Awarded to: <strong style={{ color: 'var(--text-main)' }}>{currentUser?.name}</strong>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Credential ID: <code>{previewCert.certificateId}</code> • Issued on {new Date(previewCert.issueDate).toLocaleDateString()}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span>Verification Status: <strong style={{ color: 'var(--text-main)' }}>{previewCert.status}</strong></span>
              {previewCert.verificationUrl && (
                <a
                  href={previewCert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  Verify URL <FiExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyCertificates;
