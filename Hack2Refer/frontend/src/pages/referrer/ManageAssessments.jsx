import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiCheckSquare, 
  FiPlusCircle, 
  FiClock, 
  FiTrash2, 
  FiEye, 
  FiAward, 
  FiList 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const ManageAssessments = () => {
  const { assessments, deleteAssessment, jobs } = useApp();
  const { isVerifiedReferrer } = useAuth();

  const [previewAsm, setPreviewAsm] = useState(null);
  const [deleteModalAsm, setDeleteModalAsm] = useState(null);

  const handleConfirmDelete = async () => {
    if (!deleteModalAsm) return;
    const res = await deleteAssessment(deleteModalAsm.id);
    if (res.success) {
      toast.success(`Assessment "${deleteModalAsm.title}" deleted.`);
      setDeleteModalAsm(null);
    } else {
      toast.error(res.error || res.message || 'Failed to delete assessment.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
            Technical Skill Assessments
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
            Configure timed multiple-choice questionnaires assigned to your job vacancies.
          </p>
        </div>

        {isVerifiedReferrer ? (
          <Link to="/referrer/create-assessment">
            <Button variant="secondary" icon={FiPlusCircle}>
              Create Assessment
            </Button>
          </Link>
        ) : (
          <Button variant="outline" disabled title="Verification required to create assessments">
            Verification Pending
          </Button>
        )}
      </div>

      {/* Assessments Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: '20px',
      }}>
        {assessments.map((asm) => {
          const associatedJobs = jobs.filter((j) => j.assessmentId === asm.id);

          return (
            <div
              key={asm.id}
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: '1px solid var(--border-color)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span className="badge badge-primary">
                    {asm.questions?.length || asm.totalQuestions} Questions
                  </span>
                  <span className="badge badge-secondary">
                    ⏱️ {asm.durationMinutes} Minutes
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                  {asm.title}
                </h3>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                  {asm.description}
                </p>

                <div style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 14px',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                  marginBottom: '16px',
                }}>
                  <div>
                    Passing Threshold: <strong style={{ color: 'var(--color-success)' }}>{asm.passingPercentage}%</strong>
                  </div>
                  <div style={{ marginTop: '4px' }}>
                    Assigned to: <strong style={{ color: 'var(--text-main)' }}>{associatedJobs.length} Job Vacancy(s)</strong>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                <Button
                  variant="outline"
                  size="sm"
                  style={{ flex: 1 }}
                  icon={FiEye}
                  onClick={() => setPreviewAsm(asm)}
                >
                  Preview Questions
                </Button>

                <Button
                  variant="danger"
                  size="sm"
                  icon={FiTrash2}
                  onClick={() => setDeleteModalAsm(asm)}
                >
                  Delete
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Questions Modal */}
      <Modal
        isOpen={Boolean(previewAsm)}
        onClose={() => setPreviewAsm(null)}
        title={previewAsm ? previewAsm.title : 'Assessment Preview'}
        maxWidth="640px"
      >
        {previewAsm && (
          <div>
            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '20px',
              padding: '12px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
            }}>
              <span>Duration: <strong>{previewAsm.durationMinutes} mins</strong></span>
              <span>Passing: <strong>{previewAsm.passingPercentage}%</strong></span>
              <span>Total Questions: <strong>{previewAsm.questions?.length}</strong></span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxHeight: '500px', overflowY: 'auto' }}>
              {previewAsm.questions?.map((q, qIdx) => (
                <div key={q.id} style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '10px' }}>
                    Q{qIdx + 1}: {q.question}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
                    {q.options?.map((opt, optIdx) => {
                      const isCorrect = q.correctOptionIndex === optIdx;
                      return (
                        <div
                          key={optIdx}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.82rem',
                            backgroundColor: isCorrect ? 'rgba(34, 197, 94, 0.15)' : 'var(--bg-card)',
                            color: isCorrect ? 'var(--color-success)' : 'var(--text-secondary)',
                            border: `1px solid ${isCorrect ? 'var(--color-success)' : 'var(--border-color)'}`,
                            fontWeight: isCorrect ? 600 : 400,
                          }}
                        >
                          {opt} {isCorrect && '✓ (Correct Answer)'}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '6px' }}>
                      Explanation: {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteModalAsm)}
        onClose={() => setDeleteModalAsm(null)}
        title="Confirm Assessment Deletion"
        maxWidth="460px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalAsm(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete Assessment
            </Button>
          </>
        }
      >
        {deleteModalAsm && (
          <p style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>
            Are you sure you want to delete <strong>"{deleteModalAsm.title}"</strong>? Candidates will no longer be able to take this assessment.
          </p>
        )}
      </Modal>
    </div>
  );
};

export default ManageAssessments;
