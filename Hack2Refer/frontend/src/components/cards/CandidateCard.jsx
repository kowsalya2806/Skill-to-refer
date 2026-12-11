import React from 'react';
import { FiCheckCircle, FiClock, FiFileText, FiAward } from 'react-icons/fi';

const CandidateCard = ({ application, onTrack }) => {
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
    <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span className="badge badge-secondary" style={{ fontSize: '0.68rem', marginBottom: '6px' }}>
            {application.company}
          </span>
          <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: '4px 0' }}>
            {application.jobTitle}
          </h4>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Applied on: {new Date(application.applicationDate).toLocaleDateString()}
          </span>
        </div>
        <span className={`badge ${getStatusBadge(application.status)}`} style={{ fontSize: '0.75rem' }}>
          {application.status}
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '8px',
        backgroundColor: 'var(--bg-secondary)',
        padding: '10px',
        borderRadius: 'var(--radius-md)',
        fontSize: '0.8rem',
      }}>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Assessment: </span>
          <strong style={{ color: application.assessmentStatus === 'Passed' ? 'var(--color-success)' : 'var(--text-main)' }}>
            {application.assessmentStatus || 'Pending'}
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>AI Interview: </span>
          <strong style={{ color: application.interviewStatus === 'Completed' ? 'var(--color-primary)' : 'var(--text-main)' }}>
            {application.interviewStatus || 'Pending'}
          </strong>
        </div>
      </div>

      <button
        onClick={() => onTrack && onTrack(application.id)}
        className="btn-component"
        style={{
          background: 'transparent',
          color: 'var(--color-primary)',
          border: '1px solid var(--border-primary)',
          borderRadius: 'var(--radius-md)',
          padding: '8px 14px',
          fontWeight: 600,
          fontSize: '0.85rem',
          cursor: 'pointer',
        }}
      >
        Track Referral Progress →
      </button>
    </div>
  );
};

export default CandidateCard;
