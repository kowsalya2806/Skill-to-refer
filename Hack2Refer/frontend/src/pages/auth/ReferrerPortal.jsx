import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiLogIn, FiUserPlus } from 'react-icons/fi';
import LoginForm from '../../components/forms/LoginForm';
import RegisterForm from '../../components/forms/RegisterForm';
import { ROLES } from '../../utils/constants';

const ReferrerPortal = () => {
  const [activeTab, setActiveTab] = useState('signin');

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
        maxWidth: activeTab === 'register' ? '560px' : '480px',
        padding: '36px',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-color)',
        transition: 'max-width var(--transition-normal)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            margin: '0 auto 16px auto',
            boxShadow: 'var(--shadow-glow)',
          }}>
            <FiAward size={26} />
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', color: 'var(--text-main)' }}>
            Skill2Refer Referrer Portal
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
            Sign in to your referrer account or register for admin verification.
          </p>
        </div>

        {/* Two Clear Options: Sign In & Register as Referrer */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '8px',
          backgroundColor: 'var(--bg-secondary)',
          padding: '6px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          marginBottom: '24px',
        }}>
          <button
            type="button"
            onClick={() => setActiveTab('signin')}
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              backgroundColor: activeTab === 'signin' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'signin' ? '#FFFFFF' : 'var(--text-secondary)',
              transition: 'all var(--transition-fast)',
            }}
          >
            <FiLogIn size={16} />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              backgroundColor: activeTab === 'register' ? 'var(--color-secondary)' : 'transparent',
              color: activeTab === 'register' ? '#FFFFFF' : 'var(--text-secondary)',
              transition: 'all var(--transition-fast)',
            }}
          >
            <FiUserPlus size={16} />
            Register as Referrer
          </button>
        </div>

        {/* Active Auth Form (Reusing Existing Components) */}
        {activeTab === 'signin' ? (
          <LoginForm portalMode="referrer" />
        ) : (
          <RegisterForm fixedRole={ROLES.REFERRER} />
        )}

        {/* Footer Link */}
        <div style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px',
        }}>
          Candidate or Admin?{' '}
          <Link to="/login" style={{ color: '#A78BFA', fontWeight: 600 }}>
            Go to Main Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReferrerPortal;
