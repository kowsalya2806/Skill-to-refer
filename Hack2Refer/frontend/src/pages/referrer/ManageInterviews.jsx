import React, { useState, useMemo } from 'react';
import { 
  FiVideo, 
  FiAward, 
  FiCheckCircle, 
  FiClock, 
  FiUserCheck, 
  FiEye, 
  FiShield, 
  FiCheck, 
  FiAlertTriangle 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const ManageInterviews = () => {
  const { mockInterviews, applications, jobs } = useApp();
  const { currentUser, isVerifiedReferrer } = useAuth();

  const [selectedReport, setSelectedReport] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('All');

  // Filter candidate interviews belonging to referrer jobs
  const myJobs = useMemo(
    () => jobs.filter((j) => j.referrerId === currentUser?.id || j.referrerCompany === currentUser?.company),
    [jobs, currentUser]
  );
  const myJobIds = new Set(myJobs.map((j) => j.id));

  const candidateInterviews = useMemo(() => {
    return mockInterviews.filter((interview) => {
      const matchJob = interview.jobId ? myJobIds.has(interview.jobId) : true;
      return matchJob;
    });
  }, [mockInterviews, myJobIds]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          AI Mock Interview Reviews
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Review candidate technical responses, simulated AI depth scores, and concept accuracy evaluations.
        </p>
      </div>

      {/* Mandatory Simulated AI Disclaimer */}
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
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
            Simulated AI Decision-Support Notice
          </strong>
          AI evaluation reports are designed strictly as an automated diagnostic tool to assist your human review. They evaluate technical accuracy, concept mastery, and communication structure. They do NOT replace your final human decision to approve or reject a referral.
        </div>
      </div>

      {/* Interviews List */}
      {candidateInterviews.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiVideo size={44} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Interview Submissions Yet
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Candidates who pass the technical assessment will complete the mock interview and appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {candidateInterviews.map((item) => {
            const candidateApp = applications.find(
              (a) => a.candidateId === item.candidateId && a.jobId === item.jobId
            );

            return (
              <div
                key={item.id}
                className="card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '18px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-primary">
                      Overall Score: {item.overallScore}/100
                    </span>
                    <span className="badge badge-success">
                      ✓ AI Evaluation Generated
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {candidateApp?.candidateName || 'Alex Johnson'}
                  </h3>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    Position: <strong>{candidateApp?.jobTitle || 'Senior Frontend Engineer'}</strong> • Evaluated on {new Date(item.createdAt).toLocaleDateString()}
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, maxWidth: '650px', lineHeight: 1.5 }}>
                    Recommendation: "{item.recommendations}"
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <Button
                    variant="outline"
                    icon={FiEye}
                    onClick={() => setSelectedReport(item)}
                  >
                    View Full AI Scorecard
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full AI Scorecard Modal */}
      <Modal
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title="AI Mock Interview Evaluation Report"
        maxWidth="640px"
        footer={
          <Button variant="primary" onClick={() => setSelectedReport(null)}>
            Close Scorecard
          </Button>
        }
      >
        {selectedReport && (
          <div>
            <div style={{ textAlign: 'center', padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                Composite Technical Score
              </span>
              <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                {selectedReport.overallScore}/100
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                {selectedReport.recommendations}
              </p>
            </div>

            {/* Category Scores */}
            <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '12px' }}>
              Evaluation Category Breakdown
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {Object.entries(selectedReport.categories || {}).map(([cat, score]) => (
                <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', padding: '8px 12px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ textTransform: 'capitalize', color: 'var(--text-main)' }}>
                    {cat.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <strong style={{ color: 'var(--color-primary)' }}>{score}%</strong>
                </div>
              ))}
            </div>

            {/* Strengths */}
            <div style={{ marginBottom: '16px' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--color-success)', display: 'block', marginBottom: '6px' }}>
                Key Technical Strengths:
              </strong>
              <ul style={{ paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {selectedReport.strengths?.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>

            {/* Improvements */}
            <div>
              <strong style={{ fontSize: '0.88rem', color: 'var(--color-warning)', display: 'block', marginBottom: '6px' }}>
                Opportunities for Improvement:
              </strong>
              <ul style={{ paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {selectedReport.improvements?.map((imp, idx) => (
                  <li key={idx}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageInterviews;
