import React from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase } from 'react-icons/fi';
import LoginForm from '../../components/forms/LoginForm';

const Login = () => {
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
        maxWidth: '480px',
        padding: '36px',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-color)',
      }}>
        {/* Header */}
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
            Sign In to Skill2Refer
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            Access your dashboard, assessments, and referrals.
          </p>
        </div>

        {/* Form */}
        <LoginForm />

        {/* Footer Links */}
        <div style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          <div>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#A78BFA', fontWeight: 600 }}>
              Create an Account
            </Link>
          </div>
          <div>
            Company employee or partner?{' '}
            <Link to="/referrer-portal" style={{ color: '#A78BFA', fontWeight: 600 }}>
              Open Referrer Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
