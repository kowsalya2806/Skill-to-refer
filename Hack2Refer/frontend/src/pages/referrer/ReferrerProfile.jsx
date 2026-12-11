import React, { useState } from 'react';
import { 
  FiUser, 
  FiMail, 
  FiBriefcase, 
  FiAward, 
  FiShield, 
  FiFileText, 
  FiSave, 
  FiLock,
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle 
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { VERIFICATION_STATUS, REFERRER_CATEGORIES } from '../../utils/constants';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const ReferrerProfile = () => {
  const { currentUser, updateUserProfile, changePassword } = useAuth();

  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    company: currentUser?.company || 'Google',
    designation: currentUser?.designation || 'Senior Staff Software Engineer',
    bio: currentUser?.bio || 'Connecting high-performing engineers who prove their technical skills directly with internal talent pipelines.',
    proofName: currentUser?.proofName || 'google-employee-work-badge.pdf',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [saving, setSaving] = useState(false);

  const isVerified = currentUser?.verificationStatus === VERIFICATION_STATUS.APPROVED;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    const res = await updateUserProfile(formData);
    setSaving(false);
    if (res.success) {
      toast.success('Referrer profile updated successfully!');
    } else {
      toast.error(res.error || res.message || 'Failed to update profile.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    const res = await changePassword(currentUser.id, passwordData.currentPassword, passwordData.newPassword);
    if (res.success) {
      toast.success('Password updated successfully.');
      setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } else {
      toast.error(res.error || res.message || 'Failed to update password.');
    }
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Referrer Profile & Credentials
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Manage your verified employment details, company affiliation, and referrer status.
        </p>
      </div>

      {/* Verification Status Card */}
      <div className="card" style={{ padding: '24px', border: `1px solid ${isVerified ? 'rgba(34, 197, 94, 0.4)' : 'rgba(245, 158, 11, 0.4)'}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: isVerified ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
              color: isVerified ? 'var(--color-success)' : 'var(--color-warning)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {isVerified ? <FiCheckCircle size={28} /> : <FiClock size={28} />}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={`badge ${isVerified ? 'badge-success' : 'badge-warning'}`}>
                  {currentUser?.verificationStatus || 'Pending Verification'}
                </span>
                <span className="badge badge-secondary">
                  {currentUser?.referrerCategory || REFERRER_CATEGORIES.COMPANY_EMPLOYEE}
                </span>
              </div>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '4px 0' }}>
                {currentUser?.company} ({currentUser?.designation})
              </h3>
            </div>
          </div>

          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Proof Document: <strong>{currentUser?.proofName || 'employment-proof.pdf'}</strong>
          </div>
        </div>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '14px 0 0 0', lineHeight: 1.5 }}>
          {isVerified
            ? '✓ Your employment credentials have been verified by Platform Admin. You have full access to publish vacancies, audit certificates, and submit employee referrals.'
            : '⏳ Your referrer application is pending review by Platform Admin. Unverified referrers cannot publish vacancies or approve candidate referrals.'}
        </p>
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSaveProfile} className="card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '18px' }}>
          Organization & Profile Information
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
              Work Email Address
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
              Company Name
            </label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Job Designation
            </label>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
            />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Referrer Bio & Candidate Criteria
          </label>
          <textarea
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            type="submit"
            variant="secondary"
            loading={saving}
            icon={FiSave}
          >
            Save Referrer Profile
          </Button>
        </div>
      </form>

      {/* Change Password Card */}
      <form onSubmit={handleChangePassword} className="card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '18px' }}>
          Security & Password
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Current Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              New Password
            </label>
            <input
              type="password"
              placeholder="Min 6 characters"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Confirm New Password
            </label>
            <input
              type="password"
              placeholder="Re-enter password"
              value={passwordData.confirmNewPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" variant="outline" icon={FiLock}>
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ReferrerProfile;
