import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiBriefcase, 
  FiSearch, 
  FiPlusCircle, 
  FiEdit2, 
  FiTrash2, 
  FiEye, 
  FiPower, 
  FiUsers, 
  FiAlertTriangle, 
  FiCheckCircle, 
  FiDollarSign 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const ManageJobs = () => {
  const { jobs, applications, deleteJob, toggleJobStatus } = useApp();
  const { currentUser, isVerifiedReferrer } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteModalJob, setDeleteModalJob] = useState(null);

  // Filter jobs by referrer
  const myJobs = useMemo(() => {
    return jobs.filter(
      (j) => j.referrerId === currentUser?.id || j.referrerCompany === currentUser?.company
    );
  }, [jobs, currentUser]);

  const filteredJobs = useMemo(() => {
    return myJobs.filter((job) => {
      const matchSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'All' || job.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [myJobs, searchTerm, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteModalJob) return;
    const res = await deleteJob(deleteModalJob.id);
    if (res.success) {
      toast.success(`Vacancy "${deleteModalJob.title}" deleted.`);
      setDeleteModalJob(null);
    } else {
      toast.error(res.error || res.message || 'Failed to delete vacancy.');
    }
  };

  const handleToggle = async (jobId) => {
    const res = await toggleJobStatus(jobId);
    if (res.success) {
      toast.info('Job vacancy status toggled.');
    } else {
      toast.error(res.error || res.message || 'Failed to toggle vacancy status.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
            Manage Referral Vacancies
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
            Create, publish, edit, and monitor candidate application counts across your company openings.
          </p>
        </div>

        {isVerifiedReferrer ? (
          <Link to="/referrer/create-job">
            <Button variant="secondary" icon={FiPlusCircle} style={{ color: '#FFFFFF' }}>
              Create Job
            </Button>
          </Link>
        ) : (
          <Button variant="outline" disabled title="Verification required to publish vacancies">
            Verification Pending
          </Button>
        )}
      </div>

      {/* Unverified Warning if pending */}
      {!isVerifiedReferrer && (
        <div style={{
          backgroundColor: 'var(--color-warning-bg)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <FiAlertTriangle color="var(--color-warning)" size={22} style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
            <strong>Account Verification Mandatory:</strong> You cannot publish new vacancies until your employment credentials have been verified by Platform Admin.
          </div>
        </div>
      )}

      {/* Controls Bar: Search & Status Filters */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        backgroundColor: 'var(--bg-secondary)',
        padding: '14px 18px',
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
            placeholder="Search by vacancy title or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '40px', backgroundColor: 'var(--bg-card)' }}
          />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'Active', 'Closed'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.82rem',
                fontWeight: 600,
                backgroundColor: statusFilter === status ? 'var(--color-secondary)' : 'var(--bg-card)',
                color: statusFilter === status ? '#ffffff' : 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
                cursor: 'pointer',
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Table & Cards */}
      {filteredJobs.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiBriefcase size={44} style={{ color: 'var(--text-muted)', marginBottom: '14px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            No Vacancies Found
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            {myJobs.length === 0
              ? 'You have not created any job referral openings yet.'
              : 'No vacancies match your search or filter.'}
          </p>
          {isVerifiedReferrer && (
            <Link to="/referrer/create-job">
              <Button variant="secondary" icon={FiPlusCircle}>
                Create Your First Job
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredJobs.map((job) => {
            const applicants = applications.filter((a) => a.jobId === job.id);
            const isActive = job.status === 'Active';

            return (
              <div
                key={job.id}
                className="card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  border: `1px solid ${isActive ? 'var(--border-color)' : 'rgba(239, 68, 68, 0.2)'}`,
                  opacity: isActive ? 1 : 0.75,
                }}
              >
                {/* Job Information */}
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className={`badge ${isActive ? 'badge-success' : 'badge-error'}`}>
                      {job.status}
                    </span>
                    <span className="badge badge-secondary">{job.workplace || 'Hybrid'}</span>
                    <span className="badge badge-warning">Fee: ${job.referralFee}</span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {job.title}
                  </h3>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    Location: <strong>{job.location}</strong> • Salary: <strong>{job.salary}</strong> • Exp: <strong>{job.experienceLevel}</strong>
                  </div>

                  {/* Skills tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {job.requiredSkills?.map((skill, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '0.72rem',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-secondary)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-color)',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Applicant Count Pill */}
                <div style={{ textAlign: 'center', padding: '12px 18px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-secondary)' }}>
                    {applicants.length}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Candidates
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Link to={`/referrer/create-job?edit=${job.id}`}>
                    <Button variant="outline" size="sm" icon={FiEdit2}>
                      Edit
                    </Button>
                  </Link>

                  <Button
                    variant={isActive ? 'ghost' : 'success'}
                    size="sm"
                    icon={FiPower}
                    onClick={() => handleToggle(job.id)}
                    title={isActive ? 'Deactivate Vacancy' : 'Activate Vacancy'}
                  >
                    {isActive ? 'Deactivate' : 'Activate'}
                  </Button>

                  <Button
                    variant="danger"
                    size="sm"
                    icon={FiTrash2}
                    onClick={() => setDeleteModalJob(job)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteModalJob)}
        onClose={() => setDeleteModalJob(null)}
        title="Confirm Vacancy Deletion"
        maxWidth="460px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalJob(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete Vacancy
            </Button>
          </>
        }
      >
        {deleteModalJob && (
          <div>
            <p style={{ color: 'var(--text-main)', fontSize: '0.92rem', marginBottom: '12px' }}>
              Are you sure you want to delete the vacancy <strong>"{deleteModalJob.title}"</strong>?
            </p>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-error)', lineHeight: 1.5 }}>
              This will remove the job opening from the public candidate portal.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageJobs;
