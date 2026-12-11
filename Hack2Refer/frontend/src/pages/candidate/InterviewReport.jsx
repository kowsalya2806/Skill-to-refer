import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FiCheckCircle, 
  FiTrendingUp, 
  FiAlertCircle, 
  FiArrowRight, 
  FiShield, 
  FiAward, 
  FiUserCheck,
  FiRotateCcw 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';

const InterviewReport = () => {
  const { mockInterviews } = useApp();
  const { currentUser } = useAuth();

  const latestReport = mockInterviews
    .filter((i) => i.candidateId === currentUser?.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

  if (!latestReport) {
    return (
      <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h3 style={{ marginBottom: '10px' }}>No Interview Report Available</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Attend the AI-assisted mock interview to generate your technical performance breakdown.
        </p>
        <Link to="/candidate/mock-interview">
          <Button variant="primary">Start Mock Interview</Button>
        </Link>
      </div>
    );
  }

  const { overallScore, categories, strengths, improvements, recommendations } = latestReport;

  const categoryLabels = {
    technicalKnowledge: 'Technical Knowledge',
    answerRelevance: 'Answer Relevance',
    conceptUnderstanding: 'Concept Understanding',
    problemSolving: 'Problem-Solving Ability',
    communicationClarity: 'Communication Clarity',
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '6px' }}>
            Simulated AI Evaluation
          </span>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 4px 0' }}>
            Technical Mock Interview Report
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
            Generated on {new Date(latestReport.createdAt).toLocaleDateString()} to assist human referrer review.
          </p>
        </div>

        <Link to="/candidate/mock-interview">
          <Button variant="outline" size="sm" icon={FiRotateCcw}>
            Retake Interview
          </Button>
        </Link>
      </div>

      {/* Mandatory Simulated AI Banner */}
      <div style={{
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
      }}>
        <FiShield color="var(--color-secondary)" size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
            Simulated AI Evaluation Notice
          </strong>
          This report is a simulated evaluation designed to assist company referrers in gauging technical readiness. It does not replace the human referrer's decision and does not evaluate facial appearance, accents, or inferred emotions.
        </div>
      </div>

      {/* Score Overview Card */}
      <div className="card" style={{ padding: '32px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px',
          alignItems: 'center',
          marginBottom: '32px',
        }}>
          {/* Main Score Circle */}
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Overall Score
            </span>
            <div style={{ fontSize: '3.6rem', fontWeight: 800, color: 'var(--color-primary)', letterSpacing: '-0.03em' }}>
              {overallScore}
              <span style={{ fontSize: '1.4rem', color: 'var(--text-muted)' }}>/100</span>
            </div>
            <span className="badge badge-success" style={{ fontSize: '0.78rem' }}>
              Ready for Referrer Review
            </span>
          </div>

          {/* Quick Summary Text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>
              AI Assessment Summary
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              {recommendations}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
              <FiUserCheck color="var(--color-success)" />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Report automatically attached to your active job applications.
              </span>
            </div>
          </div>
        </div>

        {/* Category Score Progress Bars */}
        <h4 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '16px' }}>
          Categorical Performance Breakdown
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {Object.entries(categories || {}).map(([key, val]) => (
            <div key={key}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                  {categoryLabels[key] || key}
                </span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                  {val}%
                </span>
              </div>
              <div style={{
                height: '8px',
                borderRadius: '4px',
                backgroundColor: 'var(--bg-secondary)',
                overflow: 'hidden',
              }}>
                <div
                  style={{
                    height: '100%',
                    width: `${val}%`,
                    backgroundColor: 'var(--color-primary)',
                    borderRadius: '4px',
                    transition: 'width 1s ease-in-out',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Improvements Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Strengths */}
        <div className="card" style={{ padding: '24px', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-success)', marginBottom: '14px' }}>
            <FiCheckCircle size={20} />
            <h3 style={{ fontSize: '1.15rem', margin: 0, color: 'var(--text-main)' }}>Key Strengths</h3>
          </div>
          <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {strengths?.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>

        {/* Areas for Improvement */}
        <div className="card" style={{ padding: '24px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-warning)', marginBottom: '14px' }}>
            <FiAlertCircle size={20} />
            <h3 style={{ fontSize: '1.15rem', margin: 0, color: 'var(--text-main)' }}>Areas for Improvement</h3>
          </div>
          <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {improvements?.map((imp, idx) => (
              <li key={idx}>{imp}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Next Step Action CTA */}
      <div style={{
        padding: '24px',
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <h4 style={{ fontSize: '1.05rem', color: 'var(--text-main)', margin: '0 0 4px 0' }}>
            Ready to track your referral approval?
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
            Your assessment score and AI interview results are visible to your referrer.
          </p>
        </div>
        <Link to="/candidate/referral-tracking">
          <Button variant="primary" icon={FiArrowRight}>
            Go to Referral Tracking
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default InterviewReport;
