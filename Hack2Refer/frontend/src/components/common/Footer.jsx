import React from 'react';
import { FiBriefcase, FiShield, FiCheckCircle, FiHeart } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      paddingTop: '48px',
      paddingBottom: '32px',
      marginTop: 'auto',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '32px',
          marginBottom: '40px',
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}>
                <FiBriefcase size={18} />
              </div>
              <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Skill<span style={{ color: 'var(--color-primary)' }}>2</span>Refer
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
              AI-Powered Job Referral & Candidate Assessment Platform. Prove your verified skills and connect with trusted company employees.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-success" style={{ fontSize: '0.72rem' }}>
                <FiShield /> Verified Referrers
              </span>
            </div>
          </div>

          {/* Candidates */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-main)' }}>
              For Candidates
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><a href="#jobs" style={{ color: 'var(--text-secondary)' }}>Browse Vacancies</a></li>
              <li><a href="#assessment" style={{ color: 'var(--text-secondary)' }}>Skill Assessments</a></li>
              <li><a href="#interview" style={{ color: 'var(--text-secondary)' }}>AI Mock Interviews</a></li>
              <li><a href="#tracking" style={{ color: 'var(--text-secondary)' }}>Referral Tracking</a></li>
            </ul>
          </div>

          {/* Referrers */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-main)' }}>
              For Referrers
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><a href="#employee" style={{ color: 'var(--text-secondary)' }}>Company Employees</a></li>
              <li><a href="#partner" style={{ color: 'var(--text-secondary)' }}>Authorized Partners</a></li>
              <li><a href="#verification" style={{ color: 'var(--text-secondary)' }}>Certificate Verification</a></li>
              <li><a href="#guidelines" style={{ color: 'var(--text-secondary)' }}>Referral Guidelines</a></li>
            </ul>
          </div>

          {/* Trust & Compliance */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-main)' }}>
              Trust & Transparency
            </h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '12px' }}>
              * Referral rewards are simulated in this demo. Payments do not guarantee employment or interviews. Final hiring decisions rest strictly with company HR.
            </p>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Platform Mode: <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Demo Frontend (Local Storage)</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}>
          <div>
            © {new Date().getFullYear()} Skill2Refer. All rights reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            Built with modern React, Vite & Dark SaaS Aesthetics
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
