import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FiMapPin, 
  FiBriefcase, 
  FiDollarSign, 
  FiAward, 
  FiUserCheck, 
  FiCheckCircle, 
  FiArrowRight 
} from 'react-icons/fi';
import Button from '../common/Button';

const JobCard = ({ job, onApply, isApplied = false }) => {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        position: 'relative',
        transition: 'transform var(--transition-normal), border-color var(--transition-normal), box-shadow var(--transition-normal)',
      }}
    >
      <div>
        {/* Top Badges */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
              {job.company}
            </span>
            <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>
              {job.workplace || 'Hybrid'}
            </span>
          </div>
          {job.referralFee && (
            <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
              Simulated Fee: ${job.referralFee}
            </span>
          )}
        </div>

        {/* Job Title */}
        <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--text-main)' }}>
          <Link to={`/candidate/job-details/${job.id}`} style={{ color: 'inherit' }}>
            {job.title}
          </Link>
        </h3>

        {/* Location & Meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiMapPin /> {job.location}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiDollarSign /> {job.salary}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiBriefcase /> {job.experienceLevel}
          </span>
        </div>

        {/* Description Snippet */}
        <p style={{
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
          marginBottom: '18px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {job.description}
        </p>

        {/* Required Skills Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '18px' }}>
          {(job.requiredSkills || job.skills || []).map((skill, index) => (
            <span
              key={index}
              style={{
                fontSize: '0.75rem',
                padding: '3px 8px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
              }}
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Verified Referrer Info Pill */}
        <div style={{
          backgroundColor: 'rgba(23, 31, 46, 0.6)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '10px 14px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <FiUserCheck color="var(--color-success)" size={18} />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Referrer: <strong style={{ color: 'var(--text-main)' }}>{job.referrerName}</strong> ({job.referrerCompany})
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
        <Link to={`/candidate/job-details/${job.id}`} style={{ flex: 1 }}>
          <Button variant="outline" size="sm" style={{ width: '100%' }}>
            View Details
          </Button>
        </Link>
        {isApplied ? (
          <span
            className="badge badge-success"
            style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <FiCheckCircle /> Applied
          </span>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onApply && onApply(job.id)}
            icon={FiArrowRight}
          >
            Apply Now
          </Button>
        )}
      </div>
    </div>
  );
};

export default JobCard;
