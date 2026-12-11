import React, { useState } from 'react';
import {
  FiAlertCircle,
  FiSearch,
  FiFilter,
  FiEye,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiMessageSquare,
  FiUser,
  FiPlusCircle,
  FiSend,
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import { COMPLAINT_STATUS, COMPLAINT_PRIORITY } from '../../utils/constants';

const Complaints = () => {
  const { complaints, updateComplaintStatus, submitComplaint } = useApp();
  const { currentUser } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modals
  const [inspectComplaint, setInspectComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // New Complaint Form State (for testing & direct logging)
  const [newComplaintForm, setNewComplaintForm] = useState({
    submittedBy: 'Alex Johnson',
    userEmail: 'candidate@skill2refer.com',
    userRole: 'candidate',
    category: 'Referral Process',
    subject: '',
    description: '',
    priority: COMPLAINT_PRIORITY.MEDIUM,
  });

  const safeComplaints = Array.isArray(complaints) ? complaints.filter(Boolean) : [];

  const formatComplaintDate = (value, fallback = 'Recent') => {
    if (!value) return fallback;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? fallback : parsed.toLocaleDateString();
  };

  // Filter complaints safely across numeric IDs and nullable text fields
  const filteredComplaints = safeComplaints.filter((c) => {
    const term = String(searchTerm ?? '').toLowerCase().trim();
    const matchesSearch =
      !term ||
      String(c.id ?? '').toLowerCase().includes(term) ||
      String(c.submittedBy ?? '').toLowerCase().includes(term) ||
      String(c.userEmail ?? '').toLowerCase().includes(term) ||
      String(c.subject ?? '').toLowerCase().includes(term) ||
      String(c.description ?? '').toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === 'All' ||
      String(c.status ?? '').toLowerCase() === statusFilter.toLowerCase();

    const matchesCategory =
      categoryFilter === 'All' ||
      String(c.category ?? '').toLowerCase() === categoryFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const openStatusModal = (complaint) => {
    setInspectComplaint(complaint);
    setNewStatus(complaint?.status || COMPLAINT_STATUS.OPEN);
    setAdminNote(complaint?.adminNotes || '');
  };

  const handleUpdateStatus = async () => {
    if (!inspectComplaint) return;

    const adminName = currentUser?.name || 'Admin Supervisor';
    const res = await updateComplaintStatus(
      inspectComplaint.id,
      newStatus,
      adminNote,
      adminName
    );

    if (res.success) {
      setFeedback({
        type: 'success',
        text: `Complaint #${inspectComplaint.id} marked as "${newStatus}".`,
      });
      setInspectComplaint(null);
      setTimeout(() => setFeedback(null), 3500);
    } else {
      setFeedback({
        type: 'error',
        text: res.error || res.message || 'Failed to update complaint.',
      });
      setTimeout(() => setFeedback(null), 3500);
    }
  };

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    if (!newComplaintForm.subject || !newComplaintForm.description) {
      alert('Please fill out both the subject and description.');
      return;
    }

    const res = await submitComplaint(newComplaintForm);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'New user complaint submitted successfully.',
      });
      setIsSubmitModalOpen(false);
      setNewComplaintForm({
        submittedBy: 'Alex Johnson',
        userEmail: 'candidate@skill2refer.com',
        userRole: 'candidate',
        category: 'Referral Process',
        subject: '',
        description: '',
        priority: COMPLAINT_PRIORITY.MEDIUM,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || res.message || 'Failed to submit complaint.',
      });
    }
    setTimeout(() => setFeedback(null), 3500);
  };

  const openCount = safeComplaints.filter(
    (c) => c.status === COMPLAINT_STATUS.OPEN
  ).length;
  const reviewCount = safeComplaints.filter(
    (c) => c.status === COMPLAINT_STATUS.UNDER_REVIEW
  ).length;
  const resolvedCount = safeComplaints.filter(
    (c) => c.status === COMPLAINT_STATUS.RESOLVED
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title & Action */}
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
            <FiAlertCircle color="var(--color-primary-light)" />
            Complaints & Support Tickets
          </h2>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Review and resolve user grievances, certificate disputes, and platform usability inquiries.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={FiPlusCircle}
          onClick={() => setIsSubmitModalOpen(true)}
        >
          Log Support Ticket
        </Button>
      </div>

      {/* Action Notification Alert */}
      {feedback && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor:
              feedback.type === 'error'
                ? 'rgba(239, 68, 68, 0.15)'
                : 'rgba(16, 185, 129, 0.15)',
            border: `1px solid ${
              feedback.type === 'error' ? '#EF4444' : 'var(--color-success)'
            }`,
            color: feedback.type === 'error' ? '#EF4444' : 'var(--color-success)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {feedback.type === 'error' ? <FiXCircle /> : <FiCheckCircle />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '14px',
        }}
      >
        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#EF4444',
            }}
          >
            <FiAlertCircle size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Open Complaints
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#EF4444' }}>
              {openCount}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              color: '#F59E0B',
            }}
          >
            <FiClock size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Under Investigation
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#F59E0B' }}>
              {reviewCount}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: 'var(--color-success)',
            }}
          >
            <FiCheckCircle size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Resolved Issues
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-success)' }}>
              {resolvedCount}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(139, 92, 246, 0.15)',
              color: 'var(--color-primary-light)',
            }}
          >
            <FiMessageSquare size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Total Tickets Logged
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {safeComplaints.length}
            </div>
          </div>
        </div>
      </div>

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
            placeholder="Search by ticket ID, user name, subject, or keywords..."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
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
              <option value="All">All Categories</option>
              <option value="Referral Process">Referral Process</option>
              <option value="Platform Usability">Platform Usability</option>
              <option value="Referrer Verification">Referrer Verification</option>
              <option value="Assessment Dispute">Assessment Dispute</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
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
                <th style={{ padding: '14px 20px' }}>Ticket & Subject</th>
                <th style={{ padding: '14px 16px' }}>Submitted By</th>
                <th style={{ padding: '14px 16px' }}>Category</th>
                <th style={{ padding: '14px 16px' }}>Priority</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 16px' }}>Submitted Date</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No support complaints found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c, idx) => {
                  const statusLabel = c.status || COMPLAINT_STATUS.OPEN;
                  const priorityLabel = c.priority || COMPLAINT_PRIORITY.MEDIUM;
                  const isOpen = statusLabel === COMPLAINT_STATUS.OPEN;
                  const isUnderReview = statusLabel === COMPLAINT_STATUS.UNDER_REVIEW;
                  const isResolved = statusLabel === COMPLAINT_STATUS.RESOLVED;

                  return (
                    <tr
                      key={c.id ?? idx}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                      }}
                      className="table-row-hover"
                    >
                      <td style={{ padding: '14px 20px' }}>
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                            {c.subject || 'Platform Query'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            ID: {c.id ?? 'N/A'}
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>
                            {c.submittedBy || 'Unknown User'}
                          </span>
                          <span
                            className={`badge ${
                              String(c.userRole ?? '').toLowerCase() === 'referrer'
                                ? 'badge-warning'
                                : 'badge-purple'
                            }`}
                            style={{ fontSize: '0.68rem', textTransform: 'capitalize' }}
                          >
                            {c.userRole || 'user'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {c.userEmail || '—'}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {c.category || 'General'}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          className={`badge ${
                            priorityLabel === COMPLAINT_PRIORITY.HIGH ||
                            priorityLabel === COMPLAINT_PRIORITY.CRITICAL
                              ? 'badge-error'
                              : priorityLabel === COMPLAINT_PRIORITY.MEDIUM
                              ? 'badge-warning'
                              : 'badge-purple'
                          }`}
                        >
                          {priorityLabel}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          className={`badge ${
                            isOpen
                              ? 'badge-error'
                              : isUnderReview
                              ? 'badge-warning'
                              : isResolved
                              ? 'badge-success'
                              : 'badge-purple'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>

                      <td
                        style={{
                          padding: '14px 16px',
                          color: 'var(--text-secondary)',
                          fontSize: '0.8rem',
                        }}
                      >
                        {formatComplaintDate(c.submittedAt)}
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={FiEye}
                          onClick={() => openStatusModal(c)}
                        >
                          Inspect & Resolve
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect & Update Status Modal */}
      {inspectComplaint && (
        <Modal
          isOpen={Boolean(inspectComplaint)}
          onClose={() => setInspectComplaint(null)}
          title={`Ticket #${inspectComplaint.id ?? 'N/A'}: ${inspectComplaint.subject || 'Platform Query'}`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
                padding: '14px',
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Submitted By</div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                  {inspectComplaint.submittedBy || 'Unknown User'} ({inspectComplaint.userRole || 'user'})
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {inspectComplaint.userEmail || '—'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category / Priority</div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                  {inspectComplaint.category || 'General'} &bull; {inspectComplaint.priority || 'Medium'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Current Status</div>
                <div style={{ marginTop: '2px' }}>
                  <span className="badge badge-warning">{inspectComplaint.status || COMPLAINT_STATUS.OPEN}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Grievance Description
              </h4>
              <div
                style={{
                  padding: '14px',
                  backgroundColor: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.88rem',
                  color: 'var(--text-main)',
                  lineHeight: '1.6',
                  border: '1px solid var(--border-color)',
                }}
              >
                {inspectComplaint.description || 'No description provided.'}
              </div>
            </div>

            {/* Audit Status History */}
            {Array.isArray(inspectComplaint.history) && inspectComplaint.history.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Status History & Audit Trail
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {inspectComplaint.history.map((h, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        fontSize: '0.82rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <strong>{h?.status || 'Update'}:</strong> {h?.note || 'No notes recorded.'} &mdash; <em>{h?.updatedBy || 'System'}</em>
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                        {formatComplaintDate(h?.date, 'Recent')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Update Decision Form */}
            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                Administrative Resolution Action
              </h4>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Change Status:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px 12px',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                >
                  <option value={COMPLAINT_STATUS.OPEN}>Open</option>
                  <option value={COMPLAINT_STATUS.UNDER_REVIEW}>Under Review</option>
                  <option value={COMPLAINT_STATUS.RESOLVED}>Resolved</option>
                  <option value={COMPLAINT_STATUS.REJECTED}>Rejected</option>
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  Resolution Note / Reason:
                </label>
                <textarea
                  rows="2"
                  placeholder="Enter administrator resolution note or explanation for the user..."
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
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
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setInspectComplaint(null)}
              >
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={handleUpdateStatus}>
                Save Decision & Update Status
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Direct Log Support Ticket Modal */}
      {isSubmitModalOpen && (
        <Modal
          isOpen={isSubmitModalOpen}
          onClose={() => setIsSubmitModalOpen(false)}
          title="Log User Support / Grievance Ticket"
          size="md"
        >
          <form
            onSubmit={handleCreateComplaint}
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
                Submitted By (Name):
              </label>
              <input
                type="text"
                value={newComplaintForm.submittedBy}
                onChange={(e) =>
                  setNewComplaintForm({
                    ...newComplaintForm,
                    submittedBy: e.target.value,
                  })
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

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
              }}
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
                  Role:
                </label>
                <select
                  value={newComplaintForm.userRole}
                  onChange={(e) =>
                    setNewComplaintForm({
                      ...newComplaintForm,
                      userRole: e.target.value,
                    })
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
                  <option value="candidate">Candidate</option>
                  <option value="referrer">Referrer</option>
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
                  Category:
                </label>
                <select
                  value={newComplaintForm.category}
                  onChange={(e) =>
                    setNewComplaintForm({
                      ...newComplaintForm,
                      category: e.target.value,
                    })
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
                  <option value="Platform Usability">Platform Usability</option>
                  <option value="Referrer Verification">Referrer Verification</option>
                  <option value="Assessment Dispute">Assessment Dispute</option>
                </select>
              </div>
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
                value={newComplaintForm.subject}
                onChange={(e) =>
                  setNewComplaintForm({
                    ...newComplaintForm,
                    subject: e.target.value,
                  })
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
                Detailed Description:
              </label>
              <textarea
                rows="3"
                placeholder="Detailed explanation of the grievance..."
                value={newComplaintForm.description}
                onChange={(e) =>
                  setNewComplaintForm({
                    ...newComplaintForm,
                    description: e.target.value,
                  })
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
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '10px',
              }}
            >
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" icon={FiSend}>
                Submit Ticket
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Complaints;
