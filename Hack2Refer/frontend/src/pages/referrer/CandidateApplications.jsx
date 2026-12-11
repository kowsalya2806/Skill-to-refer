import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiUsers, 
  FiSearch, 
  FiFilter, 
  FiEye, 
  FiFileText, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle, 
  FiAward, 
  FiTrendingUp, 
  FiDownload 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';

const CandidateApplications = () => {
  const { applications, jobs, certificates, mockInterviews } = useApp();
  const { currentUser } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJob, setSelectedJob] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');
  const [previewResumeApp, setPreviewResumeApp] = useState(null);

  // Filter jobs for this referrer
  const myJobs = useMemo(
    () => jobs.filter((j) => j.referrerId === currentUser?.id || j.referrerCompany === currentUser?.company),
    [jobs, currentUser]
  );
  const myJobIds = new Set(myJobs.map((j) => j.id));

  // Filter applications for my jobs
  const myApplications = useMemo(
    () => applications.filter((app) => myJobIds.has(app.jobId) || app.referrerId === currentUser?.id),
    [applications, myJobIds, currentUser]
  );

  const filteredApplications = useMemo(() => {
    return myApplications.filter((app) => {
      const matchSearch =
        app.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.candidateEmail.toLowerCase().includes(searchTerm.toLowerCase());

      const matchJob = selectedJob === 'All' || app.jobId === selectedJob;
      const matchStage = selectedStage === 'All' || app.status === selectedStage;

      return matchSearch && matchJob && matchStage;
    });
  }, [myApplications, searchTerm, selectedJob, selectedStage]);

  const stages = [
    'All',
    'Referral Requested',
    'Under Referrer Review',
    'Approved',
    'Payment Pending',
    'Payment Successful',
    'Referral Submitted',
    'Rejected',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Candidate Referral Applications
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Review candidate qualifications, verified certificates, assessment scores, and AI mock interview reports.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        backgroundColor: 'var(--bg-secondary)',
        padding: '16px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
      }}>
        {/* Search Input */}
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
            <FiSearch />
          </span>
          <input
            type="text"
            placeholder="Search candidate name, email, or job opening..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '40px', backgroundColor: 'var(--bg-card)' }}
          />
        </div>

        {/* Job Filter */}
        <select
          value={selectedJob}
          onChange={(e) => setSelectedJob(e.target.value)}
          style={{ width: 'auto', backgroundColor: 'var(--bg-card)' }}
        >
          <option value="All">All Vacancies</option>
          {myJobs.map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>

        {/* Stage Filter */}
        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value)}
          style={{ width: 'auto', backgroundColor: 'var(--bg-card)' }}
        >
          {stages.map((st) => (
            <option key={st} value={st}>{st === 'All' ? 'All Stages' : st}</option>
          ))}
        </select>
      </div>

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiUsers size={44} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Candidate Applications Found
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Applications submitted for your job postings will appear here for review.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredApplications.map((app) => {
            const hasPassedAssessment = app.assessmentStatus === 'Passed';
            const hasCompletedInterview = app.interviewStatus === 'Completed';

            return (
              <div
                key={app.id}
                className="card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                {/* Header Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="badge badge-secondary">{app.company}</span>
                      <span className={`badge ${app.status === 'Approved' || app.status === 'Referral Submitted' ? 'badge-success' : 'badge-primary'}`}>
                        {app.status}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: '4px 0' }}>
                      {app.candidateName}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Applying for: <strong>{app.jobTitle}</strong> • {app.candidateEmail} • Applied: {new Date(app.applicationDate).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={FiFileText}
                      onClick={() => setPreviewResumeApp(app)}
                    >
                      Resume
                    </Button>
                    <Link to="/referrer/referral-requests">
                      <Button variant="secondary" size="sm" icon={FiTrendingUp}>
                        Decision Center
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Score & Qualification Cards Strip */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  backgroundColor: 'var(--bg-secondary)',
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.82rem',
                  border: '1px solid var(--border-color)',
                }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      Assessment Score
                    </span>
                    <strong style={{ color: hasPassedAssessment ? 'var(--color-success)' : 'var(--text-main)', fontSize: '0.95rem' }}>
                      {app.assessmentScore ? `${app.assessmentScore}% (${app.assessmentStatus})` : 'Pending'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      AI Interview Score
                    </span>
                    <strong style={{ color: hasCompletedInterview ? 'var(--color-secondary)' : 'var(--text-main)', fontSize: '0.95rem' }}>
                      {app.interviewScore ? `${app.interviewScore}/100` : 'Pending'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      Payment Status
                    </span>
                    <strong style={{ color: app.paymentStatus === 'Paid' ? 'var(--color-success)' : 'var(--text-muted)', fontSize: '0.95rem' }}>
                      {app.paymentStatus || 'Pending Approval'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                      Simulated Fee
                    </span>
                    <strong style={{ color: 'var(--color-primary)', fontSize: '0.95rem' }}>
                      ${app.referralFee}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Resume Preview Modal */}
      <Modal
        isOpen={Boolean(previewResumeApp)}
        onClose={() => setPreviewResumeApp(null)}
        title={previewResumeApp ? `${previewResumeApp.candidateName} – Resume Preview` : 'Resume'}
        maxWidth="540px"
      >
        {previewResumeApp && (
          <div>
            <div style={{
              padding: '24px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '20px',
            }}>
              <h3 style={{ margin: '0 0 6px 0', color: 'var(--text-main)' }}>
                {previewResumeApp.candidateName}
              </h3>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '12px' }}>
                {previewResumeApp.candidateTitle || 'Software Engineer'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Email: {previewResumeApp.candidateEmail}
              </div>

              <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)', display: 'block', marginBottom: '6px' }}>
                Summary & Qualifications:
              </strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Experienced software engineer specializing in scalable full stack architectures, React, TypeScript, and microservice backends. Proven track record passing rigorous skill checks.
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="ghost" onClick={() => setPreviewResumeApp(null)}>
                Close
              </Button>
              <Button variant="outline" icon={FiDownload} onClick={() => toast.info('Resume download simulated.')}>
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CandidateApplications;
