import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield, FiUserCheck, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { validateLoginForm } from '../../utils/validation';
import { ROLES } from '../../utils/constants';
import Button from '../common/Button';
import { toast } from 'react-toastify';

const LoginForm = ({ portalMode = 'all' }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Quick autofill demo accounts
  const handleQuickFill = (email, password) => {
    setFormData({ email, password });
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateLoginForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        toast.success(`Welcome back, ${result.user.name}!`);

        // Check redirect destination from location state or role default
        const from = location.state?.from?.pathname;
        if (from) {
          navigate(from, { replace: true });
        } else {
          switch (result.user.role) {
            case ROLES.ADMIN:
              navigate('/admin/dashboard', { replace: true });
              break;
            case ROLES.REFERRER:
              navigate('/referrer/dashboard', { replace: true });
              break;
            case ROLES.CANDIDATE:
            default:
              navigate('/candidate/dashboard', { replace: true });
              break;
          }
        }
      } else {
        toast.error(result.error || 'Authentication failed.');
        setErrors({ general: result.error });
      }
    } catch (err) {
      toast.error('An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Demo Credentials Quick-Select */}
      <div style={{
        marginBottom: '22px',
        padding: '14px',
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px',
        }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
            Demo Quick Fill:
          </span>
          <span className="badge badge-primary" style={{ fontSize: '0.68rem', color: '#DDD6FE' }}>
            One Click
          </span>
        </div>

        {portalMode === 'referrer' ? (
          <button
            type="button"
            onClick={() => handleQuickFill('referrer@google.com', 'password123')}
            style={{
              width: '100%',
              padding: '8px 12px',
              fontSize: '0.82rem',
              fontWeight: 600,
              backgroundColor: 'var(--bg-card)',
              color: '#C7D2FE',
              border: '1px solid rgba(99, 102, 241, 0.4)',
              borderRadius: 'var(--radius-sm)',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            Fill Demo Referrer Account (referrer@google.com)
          </button>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleQuickFill('candidate@skill2refer.com', 'password123')}
              style={{
                padding: '8px 10px',
                fontSize: '0.8rem',
                fontWeight: 600,
                backgroundColor: 'var(--bg-card)',
                color: '#DDD6FE',
                border: '1px solid var(--border-primary)',
                borderRadius: 'var(--radius-sm)',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              Candidate
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('referrer@google.com', 'password123')}
              style={{
                padding: '8px 10px',
                fontSize: '0.8rem',
                fontWeight: 600,
                backgroundColor: 'var(--bg-card)',
                color: '#C7D2FE',
                border: '1px solid rgba(99, 102, 241, 0.4)',
                borderRadius: 'var(--radius-sm)',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              Referrer
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('admin@skill2refer.com', 'admin123')}
              style={{
                padding: '8px 10px',
                fontSize: '0.8rem',
                fontWeight: 600,
                backgroundColor: 'var(--bg-card)',
                color: '#FDA4AF',
                border: '1px solid rgba(244, 63, 94, 0.4)',
                borderRadius: 'var(--radius-sm)',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              Admin
            </button>
          </div>
        )}
      </div>

      {(errors.general || location.state?.error) && (
        <div style={{
          backgroundColor: 'var(--color-error-bg)',
          color: '#FCA5A5',
          padding: '12px',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.88rem',
          marginBottom: '18px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          border: '1px solid rgba(239, 68, 68, 0.4)',
        }}>
          <FiAlertCircle style={{ flexShrink: 0 }} />
          <span>{errors.general || location.state?.error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Email Field */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
            Email Address
          </label>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
            }}>
              <FiMail />
            </span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={portalMode === 'referrer' ? 'referrer@company.com' : 'you@company.com'}
              style={{
                paddingLeft: '40px',
                color: 'var(--text-main)',
                backgroundColor: 'var(--bg-secondary)',
              }}
            />
          </div>
          {errors.email && (
            <span style={{ color: '#FCA5A5', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
              {errors.email}
            </span>
          )}
        </div>

        {/* Password Field */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
              Password
            </label>
            <Link
              to="/forgot-password"
              style={{ fontSize: '0.82rem', color: '#A78BFA', fontWeight: 500 }}
            >
              Forgot password?
            </Link>
          </div>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
            }}>
              <FiLock />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              style={{
                paddingLeft: '40px',
                paddingRight: '40px',
                color: 'var(--text-main)',
                backgroundColor: 'var(--bg-secondary)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && (
            <span style={{ color: '#FCA5A5', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
              {errors.password}
            </span>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          icon={FiArrowRight}
          style={{ width: '100%', marginTop: '8px', color: '#FFFFFF' }}
        >
          Sign In
        </Button>
      </form>
    </div>
  );
};

export default LoginForm;
