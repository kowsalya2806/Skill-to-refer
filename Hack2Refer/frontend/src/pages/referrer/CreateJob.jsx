import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { 
  FiBriefcase, 
  FiSave, 
  FiCheckCircle, 
  FiAlertTriangle, 
  FiArrowLeft, 
  FiPlus, 
  FiX 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const CreateJob = () => {
  const { jobs, createJob, updateJob, assessments } = useApp();
  const { currentUser, isVerifiedReferrer } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editJobId = searchParams.get('edit');

  const existingJob = editJobId
    ? jobs.find((j) => String(j.id) === String(editJobId))
    : null;

  const [formData, setFormData] = useState({
    title: '',
    company: currentUser?.company || 'Google',
    location: 'Mountain View, CA (Hybrid)',
    workplace: 'Hybrid',
    type: 'Full-time',
    experienceLevel: 'Mid-Senior (3-5 years)',
    salary: '$145,000 - $190,000',
    description: '',
    skillsString: 'React, TypeScript, Node.js',
    qualificationsString: 'B.S. in Computer Science or equivalent practical experience.\n3+ years building production web applications.',
    experienceRequirements: '3+ years of professional software engineering experience.',
    certificatesString: 'Meta Frontend Developer Professional Certificate',
    assessmentId: assessments[0]?.id ? String(assessments[0].id) : '',
    interviewCriteria: 'Technical depth, system design, concept understanding, and communication clarity.',
    referralFee: 150,
    openingsCount: 2,
    status: 'Active',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Pre-fill form if editing
  useEffect(() => {
    if (existingJob) {
      setFormData({
        title: existingJob.title || '',
        company: existingJob.company || currentUser?.company,
        location: existingJob.location || '',
        workplace: existingJob.workplace || 'Hybrid',
        type: existingJob.type || 'Full-time',
        experienceLevel: existingJob.experienceLevel || '',
        salary: existingJob.salary || '',
        description: existingJob.description || '',
        skillsString: Array.isArray(existingJob.requiredSkills)
          ? existingJob.requiredSkills.join(', ')
          : '',
        qualificationsString: Array.isArray(existingJob.qualifications)
          ? existingJob.qualifications.join('\n')
          : '',
        experienceRequirements: existingJob.experienceRequirements || '',
        certificatesString: Array.isArray(existingJob.requiredCertificates)
          ? existingJob.requiredCertificates.join(', ')
          : '',
        assessmentId: existingJob.assessmentId ? String(existingJob.assessmentId) : '',
        interviewCriteria: existingJob.interviewCriteria || '',
        referralFee: existingJob.referralFee || 150,
        openingsCount: existingJob.openingsCount || 1,
        status: existingJob.status || 'Active',
      });
    } else if (!formData.assessmentId && assessments.length > 0) {
      setFormData((prev) => ({
        ...prev,
        assessmentId: String(assessments[0].id),
      }));
    }
  }, [existingJob, currentUser, assessments, formData.assessmentId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e, saveAsDraft = false) => {
    e.preventDefault();

    if (!isVerifiedReferrer) {
      toast.error('Only verified referrers can publish jobs. Account verification is pending.');
      return;
    }

    const validationErrors = {};
    if (!formData.title.trim()) validationErrors.title = 'Job title is required.';
    if (!formData.company.trim()) validationErrors.company = 'Company name is required.';
    if (!formData.description.trim()) validationErrors.description = 'Job description is required.';
    if (!formData.skillsString.trim()) validationErrors.skillsString = 'At least one skill is required.';
    if (!formData.salary.trim()) validationErrors.salary = 'Salary range is required.';

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please complete all required fields.');
      return;
    }

    setLoading(true);

    const skillsArray = formData.skillsString
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const qualificationsArray = formData.qualificationsString
      .split('\n')
      .map((q) => q.trim())
      .filter(Boolean);

    const certsArray = formData.certificatesString
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const selectedAsm = assessments.find(
      (a) => String(a.id) === String(formData.assessmentId)
    );

    const jobPayload = {
      title: formData.title.trim(),
      company: formData.company.trim(),
      location: formData.location.trim(),
      workplace: formData.workplace,
      type: formData.type,
      experienceLevel: formData.experienceLevel,
      salary: formData.salary.trim(),
      description: formData.description.trim(),
      requiredSkills: skillsArray,
      qualifications: qualificationsArray,
      experienceRequirements: formData.experienceRequirements.trim(),
      requiredCertificates: certsArray,
      assessmentId: formData.assessmentId ? Number(formData.assessmentId) : null,
      assessmentName: selectedAsm?.title || 'Technical Assessment',
      interviewCriteria: formData.interviewCriteria.trim(),
      referralFee: Number(formData.referralFee) || 100,
      openingsCount: Number(formData.openingsCount) || 1,
      status: saveAsDraft ? 'Draft' : 'Active',
    };

    if (existingJob) {
      const res = await updateJob(existingJob.id, jobPayload);
      if (!res.success) {
        toast.error(res.error || res.message || 'Failed to update job.');
        setLoading(false);
        return;
      }
      toast.success('Vacancy updated successfully!');
    } else {
      const res = await createJob(jobPayload, currentUser);
      if (!res.success) {
        toast.error(res.error || res.message || 'Failed to create job.');
        setLoading(false);
        return;
      }
      toast.success(
        saveAsDraft
          ? 'Job saved as draft.'
          : 'Job published! It is now visible on candidate Browse Jobs.'
      );
    }

    setLoading(false);
    navigate('/referrer/manage-jobs');
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <Link to="/referrer/manage-jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '12px' }}>
          <FiArrowLeft /> Back to Vacancies
        </Link>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          {existingJob ? 'Edit Vacancy Opening' : 'Create & Publish Referral Vacancy'}
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Specify technical qualifications, required certificates, and assessment criteria for candidate evaluation.
        </p>
      </div>

      {/* Verification Warning if unverified */}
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
            <strong>Action Blocked:</strong> Your referrer account is awaiting Admin verification. You can draft vacancies, but publishing to candidates requires an approved referrer profile.
          </div>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={(e) => handleSubmit(e, false)} className="card" style={{ padding: '32px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '20px' }}>
          Job Overview & Logistics
        </h3>

        {/* Title & Company */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Job Title *
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Senior Frontend Engineer (React & TypeScript)"
              value={formData.title}
              onChange={handleChange}
            />
            {errors.title && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{errors.title}</span>}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Company Name *
            </label>
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
            />
            {errors.company && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{errors.company}</span>}
          </div>
        </div>

        {/* Location, Workplace, Employment Type */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. San Francisco, CA (Hybrid)"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Workplace Type
            </label>
            <select name="workplace" value={formData.workplace} onChange={handleChange}>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Job Type
            </label>
            <select name="type" value={formData.type} onChange={handleChange}>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
        </div>

        {/* Salary & Experience */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Salary Compensation Range *
            </label>
            <input
              type="text"
              name="salary"
              placeholder="e.g. $150,000 - $190,000"
              value={formData.salary}
              onChange={handleChange}
            />
            {errors.salary && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{errors.salary}</span>}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Required Experience Level
            </label>
            <input
              type="text"
              name="experienceLevel"
              placeholder="e.g. Senior (4-7 years)"
              value={formData.experienceLevel}
              onChange={handleChange}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Simulated Referral Fee ($)
            </label>
            <input
              type="number"
              name="referralFee"
              min="0"
              max="1000"
              value={formData.referralFee}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Job Description & Responsibilities *
          </label>
          <textarea
            rows={4}
            name="description"
            placeholder="Detail team missions, architectural scope, and expectations..."
            value={formData.description}
            onChange={handleChange}
          />
          {errors.description && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{errors.description}</span>}
        </div>

        <hr style={{ borderColor: 'var(--border-color)', margin: '24px 0' }} />

        {/* Candidate Evaluation & Referral Pipeline Configuration */}
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>
          Referral Verification Pipeline Settings
        </h3>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Required Skills (comma-separated) *
          </label>
          <input
            type="text"
            name="skillsString"
            placeholder="React, TypeScript, GraphQL, Next.js"
            value={formData.skillsString}
            onChange={handleChange}
          />
          {errors.skillsString && <span style={{ color: 'var(--color-error)', fontSize: '0.78rem' }}>{errors.skillsString}</span>}
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Minimum Qualifications (one per line)
          </label>
          <textarea
            rows={3}
            name="qualificationsString"
            placeholder="B.S. in Computer Science or related degree.&#10;3+ years building high-traffic web applications."
            value={formData.qualificationsString}
            onChange={handleChange}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Required External Course Certificates
          </label>
          <input
            type="text"
            name="certificatesString"
            placeholder="e.g. Meta Frontend Developer Professional Certificate, AWS Certified Developer"
            value={formData.certificatesString}
            onChange={handleChange}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Candidates must upload matching credentials for you to review and verify.
          </span>
        </div>

        {/* Assign Assessment */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Assign Technical Assessment
          </label>
          <select
            name="assessmentId"
            value={formData.assessmentId}
            onChange={handleChange}
          >
            {assessments.map((asm) => (
              <option key={asm.id} value={asm.id}>
                {asm.title} ({asm.durationMinutes} mins • {asm.passingPercentage}% Pass)
              </option>
            ))}
          </select>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Candidates must score ≥ 70% on this assessment before unlocking the AI mock interview.
          </span>
        </div>

        {/* Interview Criteria */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Mock Interview Evaluation Criteria
          </label>
          <input
            type="text"
            name="interviewCriteria"
            value={formData.interviewCriteria}
            onChange={handleChange}
            placeholder="e.g. Frontend system architecture, React 18 concurrency, Web Vitals"
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <Button
            type="button"
            variant="ghost"
            onClick={(e) => handleSubmit(e, true)}
            disabled={!isVerifiedReferrer || loading}
          >
            Save Draft
          </Button>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            loading={loading}
            disabled={!isVerifiedReferrer}
            icon={FiCheckCircle}
          >
            {existingJob ? 'Update Vacancy' : 'Publish Vacancy to Candidates'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateJob;
