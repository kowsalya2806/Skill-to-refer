import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  FiBriefcase, 
  FiMapPin, 
  FiDollarSign, 
  FiAward, 
  FiCheckCircle, 
  FiClock, 
  FiUserCheck, 
  FiArrowLeft,
  FiFileText,
  FiVideo,
  FiShield
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, applications, applyForJob } = useApp();
  const { currentUser } = useAuth();

  const [applyModalOpen, setApplyModalOpen] = useState(false);

  const job = jobs.find((j) => String(j.id) === String(id));

  const isApplied = applications.some(
    (app) => String(app.jobId) === String(id) && String(app.candidateId) === String(currentUser?.id)
  );

  if (!job) {
    return (
      <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h3 style={{ marginBottom: '12px' }}>Job Vacancy Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
          The requested job opening does not exist or may have expired.
        </p>
        <Link to="/candidate/browse-jobs">
          <Button variant="primary" icon={FiArrowLeft}>
            Back to Browse Jobs
          </Button>
        </Link>
      </div>
    );
  }

  const handleApply = async () => {
    if (isApplied) {
      toast.info('You have already applied for this opening.');
      return;
    }
    const res = await applyForJob(job.id, currentUser);
    if (res.success) {
      toast.success(`Application submitted for ${job.title}!`);
      setApplyModalOpen(false);
      navigate('/candidate/my-applications');
    } else {
      toast.error(res.error || res.message || 'Failed to submit application.');
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Back button */}
      <div>
        <Link to="/candidate/browse-jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          <FiArrowLeft /> Back to Vacancies
        </Link>
      </div>

      {/* Main Header Card */}
      <div className="card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="badge badge-primary">{job.company}</span>
              <span className="badge badge-secondary">{job.workplace || 'Hybrid'}</span>
              <span className="badge badge-warning">Simulated Fee: ${job.referralFee}</span>
            </div>
            <h1 style={{ fontSize: '2rem', color: 'var(--text-main)', margin: '4px 0 8px 0' }}>
              {job.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', color: 'var(--text-secondary)', fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiMapPin /> {job.location}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiDollarSign /> {job.salary}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiBriefcase /> {job.experienceLevel}
              </span>
            </div>
          </div>

          {/* Action Button */}
          {isApplied ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
              <span className="badge badge-success" style={{ padding: '10px 18px', fontSize: '0.9rem' }}>
                <FiCheckCircle style={{ marginRight: '6px' }} /> Applied
              </span>
              <Link to="/candidate/referral-tracking" style={{ fontSize: '0.82rem', color: 'var(--color-primary)' }}>
                Track Referral Progress →
              </Link>
            </div>
          ) : (
            <Button
              variant="primary"
              size="lg"
              onClick={() => setApplyModalOpen(true)}
            >
              Apply for Referral
            </Button>
          )}
        </div>

        {/* Verified Referrer Bio Box */}
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}>
              <FiUserCheck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                Verified Referrer: {job.referrerName}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {job.referrerDesignation} at {job.referrerCompany}
              </div>
            </div>
          </div>
          <span className="badge badge-success" style={{ fontSize: '0.72rem' }}>
            <FiShield style={{ marginRight: '4px' }} /> Authenticated Employee
          </span>
        </div>
      </div>

      {/* Description Section */}
      <div className="card" style={{ padding: '32px' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '14px', color: 'var(--text-main)' }}>
          Job Description
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '28px' }}>
          {job.description}
        </p>

        {/* Skills */}
        <h3 style={{ fontSize: '1.15rem', marginBottom: '12px', color: 'var(--text-main)' }}>
          Required Technical Skills
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '28px' }}>
          {(job.requiredSkills || job.skills || []).map((skill, index) => (
            <span
              key={index}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--color-primary)',
                border: '1px solid var(--border-primary)',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Qualifications */}
        <h3 style={{ fontSize: '1.15rem', marginBottom: '12px', color: 'var(--text-main)' }}>
          Qualifications & Experience Requirements
        </h3>
        <ul style={{
          paddingLeft: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          color: 'var(--text-secondary)',
          fontSize: '0.92rem',
          lineHeight: 1.6,
          marginBottom: '28px',
        }}>
          {job.qualifications?.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ul>

        {/* Referral Pipeline Requirements */}
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px',
          border: '1px solid var(--border-color)',
        }}>
          <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '14px' }}>
            Referral Verification Pipeline
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            {/* Cert Requirement */}
            <div style={{ padding: '14px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '6px' }}>
                <FiAward /> Certificate Requirements
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {job.requiredCertificates?.join(', ') || 'External verified certificate recommended'}
              </div>
            </div>

            {/* Assessment Requirement */}
            <div style={{ padding: '14px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-secondary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '6px' }}>
                <FiFileText /> Technical Assessment
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {job.assessmentName} (Passing score: 70%)
              </div>
            </div>

            {/* Mock Interview */}
            <div style={{ padding: '14px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-success)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '6px' }}>
                <FiVideo /> AI Mock Interview
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {job.interviewCriteria}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title="Apply for Job Referral"
        maxWidth="500px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleApply}>
              Confirm Application
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
          You are applying for <strong>{job.title}</strong> at <strong>{job.company}</strong>.
        </p>
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          padding: '14px',
          fontSize: '0.85rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
        }}>
          Your profile, uploaded certificates, and skill qualifications will be shared with referrer <strong>{job.referrerName}</strong>. You will be able to take the technical assessment immediately after submission.
        </div>
      </Modal>
    </div>
  );
};

export default JobDetails;
