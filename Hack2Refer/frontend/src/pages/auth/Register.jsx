import React from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase } from 'react-icons/fi';
import RegisterForm from '../../components/forms/RegisterForm';

const Register = () => {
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
        maxWidth: '560px',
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
            Join Skill2Refer
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            Choose your role and create an account to get started.
          </p>
        </div>

        {/* Form */}
        <RegisterForm />

        {/* Footer Link */}
        <div style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px',
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#A78BFA', fontWeight: 600 }}>
            Sign In Instead
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
