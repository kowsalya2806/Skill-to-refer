import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiMail, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { isValidEmail } from '../../utils/validation';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !isValidEmail(email)) {
      setError('Please provide a valid registered email address.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await forgotPassword(email);
      if (res.success) {
        setSuccessMessage(res.message);
        toast.success('Reset email simulated successfully!');
      } else {
        setError(res.error);
        toast.error(res.error);
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 180px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 16px',
    }}>
      <div className="card" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '36px',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-color)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            margin: '0 auto 16px auto',
            boxShadow: 'var(--shadow-glow)',
          }}>
            <FiBriefcase size={26} />
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', color: 'var(--text-main)' }}>
            Reset Password
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Enter your registered email address to receive password recovery details.
          </p>
        </div>

        {successMessage ? (
          <div style={{
            backgroundColor: 'var(--color-success-bg)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '18px',
            textAlign: 'center',
            marginBottom: '20px',
          }}>
            <FiCheckCircle color="var(--color-success)" size={32} style={{ margin: '0 auto 10px auto' }} />
            <h4 style={{ color: 'var(--color-success)', marginBottom: '8px' }}>Recovery Details Sent</h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '14px' }}>
              {successMessage}
            </p>
            <Link to="/login">
              <Button variant="primary" size="md" style={{ width: '100%' }}>
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                backgroundColor: 'var(--color-error-bg)',
                color: '#FCA5A5',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                marginBottom: '16px',
                border: '1px solid rgba(239, 68, 68, 0.4)',
              }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                  <FiMail />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="e.g. candidate@skill2refer.com"
                  style={{
                    paddingLeft: '40px',
                    color: 'var(--text-main)',
                    backgroundColor: 'var(--bg-secondary)',
                  }}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              icon={FiArrowRight}
              style={{ width: '100%', color: '#FFFFFF' }}
            >
              Send Password Recovery
            </Button>
          </form>
        )}

        <div style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px',
        }}>
          Remembered your password?{' '}
          <Link to="/login" style={{ color: '#A78BFA', fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
