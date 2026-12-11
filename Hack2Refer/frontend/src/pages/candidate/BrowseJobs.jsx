import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiSearch, 
  FiFilter, 
  FiMapPin, 
  FiBriefcase, 
  FiDollarSign, 
  FiX, 
  FiCheckCircle 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import JobCard from '../../components/cards/JobCard';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const BrowseJobs = () => {
  const { jobs, applications, applyForJob } = useApp();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [selectedWorkplace, setSelectedWorkplace] = useState('All');
  const [selectedExperience, setSelectedExperience] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Application Modal state
  const [applyingJob, setApplyingJob] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  // Set of applied jobs
  const appliedJobIds = useMemo(() => {
    return new Set(
      applications
        .filter((app) => app.candidateId === currentUser?.id)
        .map((app) => app.jobId)
    );
  }, [applications, currentUser]);

  // Unique filter lists
  const companies = useMemo(() => ['All', ...new Set(jobs.map((j) => j.company))], [jobs]);
  const workplaces = ['All', 'Remote', 'Hybrid', 'On-site'];
  const experienceLevels = ['All', 'Junior', 'Mid-Level', 'Senior'];

  // Filter & Sort Logic
  const filteredJobs = useMemo(() => {
    return jobs
      .filter((job) => {
        // Search filter
        const matchSearch =
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (job.requiredSkills || job.skills || []).some((s) => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (job.location || '').toLowerCase().includes(searchTerm.toLowerCase());

        // Company filter
        const matchCompany = selectedCompany === 'All' || job.company === selectedCompany;

        // Workplace filter
        const matchWorkplace = selectedWorkplace === 'All' || job.workplace === selectedWorkplace;

        // Experience filter
        const matchExperience =
          selectedExperience === 'All' ||
          job.experienceLevel.toLowerCase().includes(selectedExperience.toLowerCase());

        return matchSearch && matchCompany && matchWorkplace && matchExperience;
      })
      .sort((a, b) => {
        if (sortBy === 'fee-high') {
          return (b.referralFee || 0) - (a.referralFee || 0);
        }
        if (sortBy === 'fee-low') {
          return (a.referralFee || 0) - (b.referralFee || 0);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [jobs, searchTerm, selectedCompany, selectedWorkplace, selectedExperience, sortBy]);

  const handleOpenApplyModal = (jobId) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    setApplyingJob(job);
    setConfirmModalOpen(true);
  };

  const handleConfirmApply = async () => {
    if (!applyingJob || !currentUser) return;
    const res = await applyForJob(applyingJob.id, currentUser);
    if (res.success) {
      toast.success(`Application submitted for ${applyingJob.title}!`);
      setConfirmModalOpen(false);
      navigate('/candidate/my-applications');
    } else {
      toast.error(res.error || res.message || 'Failed to submit application.');
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCompany('All');
    setSelectedWorkplace('All');
    setSelectedExperience('All');
    setSortBy('newest');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header & Search Bar */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', marginBottom: '8px' }}>
          Explore Job Vacancies & Referral Openings
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Browse genuine openings posted by verified company employees and authorized talent partners.
        </p>

        {/* Search & Sort Controls Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '14px',
          marginBottom: '16px',
        }}>
          {/* Search Box */}
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
            }}>
              <FiSearch size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by job title, company (e.g. Google, Stripe), or skill (React, Python)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                paddingLeft: '44px',
                height: '46px',
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
              }}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              height: '46px',
              minWidth: '170px',
              backgroundColor: 'var(--bg-card)',
            }}
          >
            <option value="newest">Sort: Newest First</option>
            <option value="fee-high">Fee: High to Low</option>
            <option value="fee-low">Fee: Low to High</option>
          </select>
        </div>

        {/* Filter Pills Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          padding: '14px 18px',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
        }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiFilter /> Filters:
          </span>

          {/* Company Filter */}
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            {companies.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'Company: All' : c}</option>
            ))}
          </select>

          {/* Workplace Filter */}
          <select
            value={selectedWorkplace}
            onChange={(e) => setSelectedWorkplace(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            {workplaces.map((w) => (
              <option key={w} value={w}>{w === 'All' ? 'Workplace: All' : w}</option>
            ))}
          </select>

          {/* Experience Filter */}
          <select
            value={selectedExperience}
            onChange={(e) => setSelectedExperience(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            {experienceLevels.map((exp) => (
              <option key={exp} value={exp}>{exp === 'All' ? 'Experience: All' : exp}</option>
            ))}
          </select>

          {/* Clear Filters Button */}
          {(searchTerm || selectedCompany !== 'All' || selectedWorkplace !== 'All' || selectedExperience !== 'All') && (
            <button
              onClick={handleResetFilters}
              style={{
                fontSize: '0.8rem',
                color: 'var(--color-primary)',
                fontWeight: 600,
                padding: '6px 10px',
                cursor: 'pointer',
              }}
            >
              Reset Filters
            </button>
          )}

          <span style={{ marginLeft: 'auto', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Showing {filteredJobs.length} of {jobs.length} vacancies
          </span>
        </div>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiBriefcase size={44} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.6 }} />
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Matching Vacancies Found
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Try adjusting your search query, location, or company filter.
          </p>
          <Button variant="outline" onClick={handleResetFilters}>
            Clear All Filters
          </Button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '24px',
        }}>
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onApply={handleOpenApplyModal}
              isApplied={appliedJobIds.has(job.id)}
            />
          ))}
        </div>
      )}

      {/* Apply Confirmation Modal */}
      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Confirm Referral Application"
        maxWidth="520px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmApply}>
              Submit Application
            </Button>
          </>
        }
      >
        {applyingJob && (
          <div>
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                {applyingJob.company}
              </div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: '4px 0 8px 0' }}>
                {applyingJob.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Referrer: <strong>{applyingJob.referrerName}</strong> ({applyingJob.referrerCompany})
              </p>
            </div>

            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              marginBottom: '20px',
              border: '1px solid var(--border-color)',
            }}>
              <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '8px' }}>
                Application Requirements:
              </strong>
              <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>External course certificates will be reviewed by the referrer.</li>
                <li>You will be assigned the <strong>{applyingJob.assessmentName}</strong>.</li>
                <li>Passing score of 70% or higher is mandatory before the AI mock interview.</li>
                <li>Referral fee of ${applyingJob.referralFee} is payable only after referrer approval.</li>
              </ul>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              * Submitting this application will share your candidate profile with the verified referrer.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BrowseJobs;
