import React, { useState } from 'react';
import {
  FiBriefcase,
  FiSearch,
  FiFilter,
  FiEye,
  FiToggleLeft,
  FiToggleRight,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiDollarSign,
  FiUsers,
  FiMapPin,
  FiAward,
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';

const ManageVacancies = () => {
  const { jobs, applications, adminToggleVacancyStatus, adminRemoveVacancy } =
    useApp();
  const { currentUser } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [inspectJob, setInspectJob] = useState(null);
  const [removeModalJob, setRemoveModalJob] = useState(null);
  const [removalReason, setRemovalReason] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Filter logic
  const filteredJobs = jobs.filter((j) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      j.title.toLowerCase().includes(term) ||
      j.company.toLowerCase().includes(term) ||
      (j.referrerName && j.referrerName.toLowerCase().includes(term));

    const matchesStatus =
      statusFilter === 'All' ||
      j.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const getJobApplicantsCount = (jobId) => {
    return applications.filter((a) => a.jobId === jobId).length;
  };

  const handleToggleStatus = async (job) => {
    const newStatus = job.status === 'Active' ? 'Inactive' : 'Active';
    const res = await adminToggleVacancyStatus(job.id, newStatus);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: `Vacancy "${job.title}" marked as ${newStatus}.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || res.message || 'Failed to update vacancy status.',
      });
    }
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleCloseJob = async (job) => {
    const res = await adminToggleVacancyStatus(job.id, 'Closed');
    if (res.success) {
      setFeedback({
        type: 'success',
        text: `Vacancy "${job.title}" has been closed.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || res.message || 'Failed to close vacancy.',
      });
    }
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleConfirmRemoval = async () => {
    if (!removeModalJob) return;
    if (!removalReason.trim()) {
      alert('A reason is mandatory for removing a job listing.');
      return;
    }

    const adminName = currentUser?.name || 'Admin Supervisor';
    const res = await adminRemoveVacancy(removeModalJob.id, removalReason, adminName);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: `Job listing "${removeModalJob.title}" was removed. The posting referrer has been notified.`,
      });
      setRemoveModalJob(null);
      setRemovalReason('');
      setTimeout(() => setFeedback(null), 4000);
    } else {
      setFeedback({
        type: 'error',
        text: res.error || res.message || 'Failed to remove vacancy.',
      });
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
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
            <FiBriefcase color="var(--color-primary-light)" />
            Job Vacancy Moderation
          </h2>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Review, activate, close, or remove vacancies posted across all companies and verified referrers.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge-purple">{jobs.length} Total</span>
          <span className="badge badge-success">
            {jobs.filter((j) => j.status === 'Active').length} Active
          </span>
          <span className="badge badge-warning">
            {jobs.filter((j) => j.status === 'Inactive').length} Inactive
          </span>
          <span className="badge badge-error">
            {jobs.filter((j) => j.status === 'Closed').length} Closed
          </span>
        </div>
      </div>

      {/* Action Notification Alert */}
      {feedback && (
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
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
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
            placeholder="Search by job title, hiring company, or referrer..."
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
            <option value="All">All Vacancies</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Closed">Closed</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Jobs Moderation Table */}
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
                <th style={{ padding: '14px 20px' }}>Job Role & Company</th>
                <th style={{ padding: '14px 16px' }}>Posting Referrer</th>
                <th style={{ padding: '14px 16px' }}>Workplace</th>
                <th style={{ padding: '14px 16px' }}>Referral Fee</th>
                <th style={{ padding: '14px 16px' }}>Applicants</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No job vacancies match your filter.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((j) => {
                  const applicantCount = getJobApplicantsCount(j.id);
                  const isActive = j.status === 'Active';
                  const isClosed = j.status === 'Closed';

                  return (
                    <tr
                      key={j.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                      }}
                      className="table-row-hover"
                    >
                      <td style={{ padding: '14px 20px' }}>
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                            {j.title}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {j.company} &bull; {j.department || 'Engineering'}
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ color: 'var(--text-main)', fontWeight: '500' }}>
                          {j.referrerName || 'Staff Referrer'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {j.referrerCompany || j.company}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {j.location || 'Remote'}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontWeight: '600',
                            color: 'var(--color-success)',
                            fontSize: '0.9rem',
                          }}
                        >
                          ${j.referralFee || 100}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            color: 'var(--text-main)',
                          }}
                        >
                          <FiUsers size={14} color="var(--color-primary-light)" />
                          {applicantCount}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          className={`badge ${
                            isActive
                              ? 'badge-success'
                              : isClosed
                              ? 'badge-error'
                              : 'badge-warning'
                          }`}
                        >
                          {j.status || 'Active'}
                        </span>
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: '8px',
                          }}
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={FiEye}
                            onClick={() => setInspectJob(j)}
                            title="Inspect Vacancy"
                          >
                            Details
                          </Button>

                          {!isClosed && (
                            <Button
                              variant={isActive ? 'outline' : 'success'}
                              size="sm"
                              onClick={() => handleToggleStatus(j)}
                              title={isActive ? 'Deactivate Listing' : 'Activate Listing'}
                            >
                              {isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          )}

                          {!isClosed && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCloseJob(j)}
                              title="Permanently Close Vacancy"
                            >
                              Close
                            </Button>
                          )}

                          <Button
                            variant="danger"
                            size="sm"
                            icon={FiTrash2}
                            onClick={() => {
                              setRemoveModalJob(j);
                              setRemovalReason('');
                            }}
                            title="Remove Inappropriate Listing"
                          >
                            Remove
                          </Button>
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

      {/* Inspect Job Details Modal */}
      {inspectJob && (
        <Modal
          isOpen={Boolean(inspectJob)}
          onClose={() => setInspectJob(null)}
          title={`Vacancy: ${inspectJob.title} (${inspectJob.company})`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '12px',
              }}
            >
              <div
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Hiring Company</div>
                <div style={{ fontWeight: '700', color: 'var(--text-main)', marginTop: '2px' }}>
                  {inspectJob.company}
                </div>
              </div>

              <div
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location / Type</div>
                <div style={{ fontWeight: '700', color: 'var(--text-main)', marginTop: '2px' }}>
                  {inspectJob.location} &bull; {inspectJob.workplaceType || 'Full-time'}
                </div>
              </div>

              <div
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Salary Band</div>
                <div style={{ fontWeight: '700', color: 'var(--color-primary-light)', marginTop: '2px' }}>
                  {inspectJob.salaryRange || '$120,000 - $160,000'}
                </div>
              </div>

              <div
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Referral Reward</div>
                <div style={{ fontWeight: '700', color: 'var(--color-success)', marginTop: '2px' }}>
                  ${inspectJob.referralFee || 100}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Position Description
              </h4>
              <p
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                  lineHeight: '1.6',
                  backgroundColor: 'var(--bg-tertiary)',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  margin: 0,
                }}
              >
                {inspectJob.description}
              </p>
            </div>

            {/* Required Skills */}
            {(inspectJob.requiredSkills || inspectJob.skills) && (inspectJob.requiredSkills || inspectJob.skills).length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Required Technical Competencies
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(inspectJob.requiredSkills || inspectJob.skills).map((skill, idx) => (
                    <span
                      key={idx}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'rgba(139, 92, 246, 0.15)',
                        color: 'var(--color-primary-light)',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Required Certificates */}
            {inspectJob.requiredCertificates && inspectJob.requiredCertificates.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Required External Certifications
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {inspectJob.requiredCertificates.map((cert, idx) => (
                    <span
                      key={idx}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'rgba(16, 185, 129, 0.12)',
                        color: 'var(--color-success)',
                        fontSize: '0.8rem',
                      }}
                    >
                      <FiAward />
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <Button variant="outline" size="sm" onClick={() => setInspectJob(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Remove Job Confirmation Modal */}
      {removeModalJob && (
        <Modal
          isOpen={Boolean(removeModalJob)}
          onClose={() => setRemoveModalJob(null)}
          title={`Remove Listing: ${removeModalJob.title}`}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <FiAlertTriangle size={22} color="var(--color-danger)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
                Removing <strong>{removeModalJob.title}</strong> at {removeModalJob.company} will permanently delete this vacancy listing from the platform. The posting referrer (<strong>{removeModalJob.referrerName}</strong>) will receive an audit alert with your removal rationale.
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
                Mandatory Removal Reason:
              </label>
              <textarea
                rows="3"
                placeholder="Specify why this vacancy is being removed (e.g. Inappropriate content, expired posting, unverified company)..."
                value={removalReason}
                onChange={(e) => setRemovalReason(e.target.value)}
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
                onClick={() => {
                  setRemoveModalJob(null);
                  setRemovalReason('');
                }}
              >
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleConfirmRemoval}>
                Confirm Removal
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ManageVacancies;
