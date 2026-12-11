import React, { useState } from 'react';
import {
  FiUser,
  FiShield,
  FiKey,
  FiSave,
  FiCheckCircle,
  FiAlertTriangle,
  FiMail,
  FiCalendar,
  FiLock,
  FiActivity,
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';

const AdminProfile = () => {
  const { currentUser, updateAdminProfile, changePassword } = useAuth();

  const [formData, setFormData] = useState({
    name: currentUser?.name || 'Admin Supervisor',
    avatar:
      currentUser?.avatar ||
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    bio:
      currentUser?.bio ||
      'Head of Trust, Verification & Compliance at Skill2Refer Platform.',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [feedback, setFeedback] = useState(null);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFeedback({ type: 'error', text: 'Name cannot be blank.' });
      return;
    }

    const res = await updateAdminProfile(formData);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'Administrator profile updated successfully.',
      });
      setTimeout(() => setFeedback(null), 3500);
    } else {
      setFeedback({
        type: 'error',
        text: res.error || res.message || 'Failed to update profile.',
      });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }

    const res = await changePassword(
      currentUser.id,
      passwordData.currentPassword,
      passwordData.newPassword
    );

    if (res.success) {
      setPasswordFeedback({
        type: 'success',
        text: 'Password updated successfully.',
      });
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTimeout(() => setPasswordFeedback(null), 3500);
    } else {
      setPasswordFeedback({ type: 'error', text: res.error || res.message });
    }
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '26px' }}>
      {/* Title */}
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
          <FiShield color="#EF4444" />
          Administrator Profile & Security
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
          Manage your platform administrative credentials, profile details, and governance settings.
        </p>
      </div>

      {/* Profile Overview Card */}
      <div
        className="card"
        style={{
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          backgroundColor: 'var(--bg-secondary)',
          flexWrap: 'wrap',
        }}
      >
        <img
          src={formData.avatar}
          alt={currentUser?.name}
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '3px solid #EF4444',
            boxShadow: '0 4px 14px rgba(239, 68, 68, 0.3)',
          }}
        />

        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.25rem' }}>
              {currentUser?.name || 'Admin Supervisor'}
            </h3>
            <span className="badge badge-error">
              <FiShield style={{ marginRight: '4px' }} />
              Platform Administrator
            </span>
            <span className="badge badge-success">Active</span>
          </div>

          <div
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              marginTop: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiMail /> {currentUser?.email || 'admin@skill2refer.com'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiCalendar /> Joined Jan 2026
            </span>
          </div>

          <div
            style={{
              marginTop: '8px',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              lineHeight: '1.4',
            }}
          >
            {currentUser?.bio}
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="card" style={{ padding: '24px' }}>
        <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-main)', fontSize: '1.05rem' }}>
          Edit Basic Details
        </h4>

        {feedback && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              backgroundColor:
                feedback.type === 'success'
                  ? 'rgba(16, 185, 129, 0.15)'
                  : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${
                feedback.type === 'success'
                  ? 'var(--color-success)'
                  : 'var(--color-danger)'
              }`,
              color:
                feedback.type === 'success'
                  ? 'var(--color-success)'
                  : 'var(--color-danger)',
              fontSize: '0.85rem',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {feedback.type === 'success' ? <FiCheckCircle /> : <FiAlertTriangle />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form
          onSubmit={handleUpdateProfile}
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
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
              Full Name:
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                fontSize: '0.88rem',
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
                marginBottom: '6px',
              }}
            >
              Avatar Image URL:
            </label>
            <input
              type="text"
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                fontSize: '0.88rem',
                outline: 'none',
              }}
            />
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
              Administrative Bio / Department:
            </label>
            <textarea
              rows="3"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                fontSize: '0.88rem',
                outline: 'none',
                resize: 'vertical',
              }}
            />
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <FiLock color="#EF4444" />
            <span>Role governance lock: Administrator privilege and verification rank are immutable.</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
            <Button variant="primary" size="md" type="submit" icon={FiSave}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>

      {/* Password Change Card */}
      <div className="card" style={{ padding: '24px' }}>
        <h4
          style={{
            margin: '0 0 16px 0',
            color: 'var(--text-main)',
            fontSize: '1.05rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FiKey color="var(--color-primary-light)" />
          Security & Password Simulation
        </h4>

        {passwordFeedback && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              backgroundColor:
                passwordFeedback.type === 'success'
                  ? 'rgba(16, 185, 129, 0.15)'
                  : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${
                passwordFeedback.type === 'success'
                  ? 'var(--color-success)'
                  : 'var(--color-danger)'
              }`,
              color:
                passwordFeedback.type === 'success'
                  ? 'var(--color-success)'
                  : 'var(--color-danger)',
              fontSize: '0.85rem',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {passwordFeedback.type === 'success' ? <FiCheckCircle /> : <FiAlertTriangle />}
            <span>{passwordFeedback.text}</span>
          </div>
        )}

        <form
          onSubmit={handleChangePassword}
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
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
              Current Password:
            </label>
            <input
              type="password"
              placeholder="Enter current password (demo: admin123)"
              value={passwordData.currentPassword}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  currentPassword: e.target.value,
                })
              }
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                fontSize: '0.88rem',
                outline: 'none',
              }}
              required
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '14px',
            }}
          >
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
                New Password:
              </label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value,
                  })
                }
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  fontSize: '0.88rem',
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
                  marginBottom: '6px',
                }}
              >
                Confirm New Password:
              </label>
              <input
                type="password"
                placeholder="Re-enter new password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    confirmPassword: e.target.value,
                  })
                }
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
            <Button variant="outline" size="md" type="submit" icon={FiLock}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProfile;
