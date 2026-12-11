import React, { useState } from 'react';
import { 
  FiUser, 
  FiMail, 
  FiBriefcase, 
  FiBook, 
  FiUploadCloud, 
  FiCheckCircle, 
  FiX, 
  FiPlus, 
  FiSave,
  FiAward 
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext';
import { fileApi, extractApiErrorMessage } from '../../services/api';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const CandidateProfile = () => {
  const { currentUser, updateUserProfile } = useAuth();
  const { certificates } = useApp();

  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    title: currentUser?.title || 'Full Stack Software Engineer',
    bio: currentUser?.bio || 'Passionate software engineer building resilient web and cloud architectures.',
    education: currentUser?.education || 'B.S. in Computer Science',
    experienceYears: currentUser?.experienceYears || 3,
    resumeName: currentUser?.resumeName || '',
    resumeFileId: currentUser?.resumeFileId || null,
  });

  const [skills, setSkills] = useState(
    Array.isArray(currentUser?.skills)
      ? currentUser.skills
      : ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'Docker']
  );
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await fileApi.upload(file, 'RESUME');
      setFormData((prev) => ({
        ...prev,
        resumeName: uploaded.fileName || file.name,
        resumeFileId: uploaded.id,
      }));
      toast.success(`Resume "${uploaded.fileName || file.name}" uploaded.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to upload resume file.'));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    const res = await updateUserProfile({
      ...formData,
      experienceYears: Number(formData.experienceYears) || 0,
      skills,
    });

    setSaving(false);
    if (res.success) {
      toast.success('Candidate profile updated successfully!');
    } else {
      toast.error(res.error || res.message || 'Failed to update profile.');
    }
  };

  const userCertificates = certificates.filter(
    (c) => c.candidateId === currentUser?.id || !c.candidateId
  );

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Candidate Profile & Verified Skills
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Manage your personal details, resume, qualifications, and core technical competencies.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Personal Details Card */}
        <div className="card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '18px' }}>
            Personal Information
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Professional Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Years of Professional Experience
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={formData.experienceYears}
                onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Highest Educational Qualification
            </label>
            <input
              type="text"
              value={formData.education}
              onChange={(e) => setFormData({ ...formData, education: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Professional Bio
            </label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            />
          </div>
        </div>

        {/* Resume Document Upload Card */}
        <div className="card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '14px' }}>
            Resume / Curriculum Vitae
          </h3>
          <div style={{
            border: '1px dashed var(--border-color)',
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            backgroundColor: 'var(--bg-secondary)',
          }}>
            <input
              type="file"
              id="resume-file"
              accept=".pdf,.doc,.docx"
              onChange={handleResumeUpload}
              style={{ display: 'none' }}
            />
            <label htmlFor="resume-file" style={{ cursor: 'pointer', display: 'block' }}>
              <FiUploadCloud size={28} color="var(--color-primary)" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {formData.resumeName ? (
                  <span style={{ color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <FiCheckCircle /> Attached: {formData.resumeName}
                  </span>
                ) : (
                  'Click to upload updated resume (PDF, DOCX)'
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Verified referrers review this document before submitting your referral.
              </div>
            </label>
          </div>
        </div>

        {/* Skills Management Card */}
        <div className="card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '14px' }}>
            Core Technical Skills
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
            {skills.map((skill) => (
              <span
                key={skill}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-primary)',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                }}
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  style={{
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <FiX size={14} />
                </button>
              </span>
            ))}
          </div>

          {/* Add skill input */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Add another skill (e.g. GraphQL, Next.js, Kubernetes)..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill(e);
                }
              }}
              style={{ flex: 1 }}
            />
            <Button variant="outline" icon={FiPlus} onClick={handleAddSkill}>
              Add Skill
            </Button>
          </div>
        </div>

        {/* Uploaded Certificates Summary Card */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              Verified External Certificates ({userCertificates.length})
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {userCertificates.map((cert) => (
              <div
                key={cert.id}
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                    {cert.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {cert.issuer} • ID: {cert.certificateId}
                  </div>
                </div>
                <span className={`badge ${cert.status === 'Approved' ? 'badge-success' : 'badge-warning'}`}>
                  {cert.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Save Changes Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={saving}
            icon={FiSave}
          >
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CandidateProfile;
