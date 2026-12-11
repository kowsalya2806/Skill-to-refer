import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiClock, 
  FiCheckCircle, 
  FiAlertCircle, 
  FiArrowRight, 
  FiArrowLeft, 
  FiAward, 
  FiCheckSquare,
  FiRotateCcw 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const TechnicalAssessment = () => {
  const {
    assessments,
    assessmentResults,
    getAssessmentQuestions,
    submitAssessmentResult,
  } = useApp();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Active quiz state
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [resultOutcome, setResultOutcome] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Timer effect
  useEffect(() => {
    if (!activeAssessment || quizFinished) return;
    if (timeLeft <= 0) {
      handleAutoSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeAssessment, timeLeft, quizFinished]);

  const startAssessment = async (assessment) => {
    const res = await getAssessmentQuestions(assessment.id);
    if (!res.success || !res.assessment) {
      toast.error(res.error || res.message || 'Unable to load assessment questions.');
      return;
    }
    const loaded = res.assessment;
    setActiveAssessment(loaded);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTimeLeft((loaded.durationMinutes || 15) * 60);
    setQuizFinished(false);
    setResultOutcome(null);
  };

  const handleSelectOption = (questionId, optionIndex) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleManualSubmit = async () => {
    if (!activeAssessment || submitting) return;
    setSubmitting(true);
    const answers = (activeAssessment.questions || []).map((q) => ({
      questionId: q.id,
      selectedOptionIndex:
        selectedAnswers[q.id] !== undefined ? Number(selectedAnswers[q.id]) : null,
    }));

    const res = await submitAssessmentResult(activeAssessment.id, { answers });
    setSubmitting(false);

    if (!res.success || !res.result) {
      toast.error(res.error || res.message || 'Failed to submit assessment.');
      return;
    }

    const result = res.result;
    setQuizFinished(true);
    setResultOutcome({
      score: Number(result.score),
      passed: Boolean(result.passed),
      correctCount: result.correctCount,
      totalQuestions: result.totalQuestions || activeAssessment.questions.length,
    });

    if (result.passed) {
      toast.success(`Congratulations! You passed with ${result.score}%.`);
    } else {
      toast.error(`Assessment not passed (${result.score}%). Retake recommended.`);
    }
  };

  const handleAutoSubmit = () => {
    toast.warning('Time is up! Submitting answers automatically.');
    handleManualSubmit();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Past results for this candidate
  const myResults = useMemo(
    () => assessmentResults.filter((r) => r.candidateId === currentUser?.id),
    [assessmentResults, currentUser]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Technical Assessment Center
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Prove your technical depth with timed multiple-choice skill tests. You must pass with 70%+ to unlock the AI mock interview.
        </p>
      </div>

      {/* Quiz Runner Active Mode */}
      {activeAssessment && !quizFinished ? (
        <div className="card" style={{ padding: '32px' }}>
          {/* Top Bar with Timer */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '18px',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '6px' }}>
                Question {currentQuestionIndex + 1} of {activeAssessment.questions.length}
              </span>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: 0 }}>
                {activeAssessment.title}
              </h3>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: timeLeft < 120 ? 'var(--color-error-bg)' : 'var(--bg-secondary)',
              color: timeLeft < 120 ? 'var(--color-error)' : 'var(--text-main)',
              border: `1px solid ${timeLeft < 120 ? 'var(--color-error)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '8px 16px',
              fontWeight: 700,
              fontSize: '1.1rem',
            }}>
              <FiClock /> {formatTime(timeLeft)}
            </div>
          </div>

          {/* Question Navigator Dots */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {activeAssessment.questions.map((q, idx) => {
              const isAnswered = selectedAnswers[q.id] !== undefined;
              const isCurrent = currentQuestionIndex === idx;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    backgroundColor: isCurrent
                      ? 'var(--color-primary)'
                      : isAnswered
                      ? 'var(--color-secondary-light)'
                      : 'var(--bg-secondary)',
                    color: isCurrent
                      ? '#ffffff'
                      : isAnswered
                      ? 'var(--color-secondary)'
                      : 'var(--text-muted)',
                    border: `1px solid ${isCurrent ? 'var(--color-primary)' : 'var(--border-color)'}`,
                    cursor: 'pointer',
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Current Question */}
          {(() => {
            const currentQ = activeAssessment.questions[currentQuestionIndex];
            return (
              <div>
                <h4 style={{ fontSize: '1.15rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '20px' }}>
                  {currentQ.question}
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                  {currentQ.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[currentQ.id] === optIdx;
                    return (
                      <div
                        key={optIdx}
                        onClick={() => handleSelectOption(currentQ.id, optIdx)}
                        style={{
                          padding: '14px 18px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: isSelected ? 'var(--color-primary-light)' : 'var(--bg-secondary)',
                          border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--border-color)'}`,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <div style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: `2px solid ${isSelected ? 'var(--color-primary)' : 'var(--border-color)'}`,
                          backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          {isSelected && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#fff' }} />}
                        </div>
                        <span style={{ fontSize: '0.92rem', color: isSelected ? 'var(--text-main)' : 'var(--text-secondary)' }}>
                          {opt}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Question Action Navigation Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Button
                    variant="outline"
                    disabled={currentQuestionIndex === 0}
                    onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
                    icon={FiArrowLeft}
                  >
                    Previous
                  </Button>

                  {currentQuestionIndex < activeAssessment.questions.length - 1 ? (
                    <Button
                      variant="primary"
                      onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                      icon={FiArrowRight}
                    >
                      Next Question
                    </Button>
                  ) : (
                    <Button
                      variant="success"
                      onClick={handleManualSubmit}
                    >
                      Submit Assessment
                    </Button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      ) : null}

      {/* Result Modal */}
      <Modal
        isOpen={quizFinished && Boolean(resultOutcome)}
        onClose={() => { setActiveAssessment(null); setQuizFinished(false); }}
        title="Assessment Result"
        maxWidth="500px"
        footer={
          resultOutcome?.passed ? (
            <Link to="/candidate/mock-interview">
              <Button variant="primary">Proceed to AI Mock Interview →</Button>
            </Link>
          ) : (
            <Button variant="outline" onClick={() => { setActiveAssessment(null); setQuizFinished(false); }}>
              Back to Assessments
            </Button>
          )
        }
      >
        {resultOutcome && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: resultOutcome.passed ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
              color: resultOutcome.passed ? 'var(--color-success)' : 'var(--color-error)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
            }}>
              {resultOutcome.passed ? <FiCheckCircle size={36} /> : <FiAlertCircle size={36} />}
            </div>

            <h2 style={{ fontSize: '1.6rem', color: resultOutcome.passed ? 'var(--color-success)' : 'var(--color-error)', marginBottom: '6px' }}>
              {resultOutcome.passed ? 'Assessment Passed!' : 'Assessment Not Passed'}
            </h2>

            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              {resultOutcome.score}%
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              You answered {resultOutcome.correctCount} of {resultOutcome.totalQuestions} questions correctly. Passing threshold is 70%.
            </p>

            {resultOutcome.passed ? (
              <div style={{
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                color: 'var(--text-main)',
                textAlign: 'left',
              }}>
                🎉 Your assessment score has been recorded and verified! You have unlocked the next stage: the <strong>AI-Assisted Mock Interview</strong>.
              </div>
            ) : (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                color: 'var(--text-main)',
                textAlign: 'left',
              }}>
                You can review concepts and retake the assessment when ready. Candidates must pass before proceeding to referrer interview stages.
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Available Assessments List (When not taking a quiz) */}
      {!activeAssessment && (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
          }}>
            {assessments.map((asm) => {
              const bestResult = myResults
                .filter((r) => r.assessmentId === asm.id)
                .sort((a, b) => b.score - a.score)[0];

              return (
                <div
                  key={asm.id}
                  className="card"
                  style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span className="badge badge-primary">
                        {asm.totalQuestions} Questions
                      </span>
                      <span className="badge badge-secondary">
                        ⏱️ {asm.durationMinutes} Minutes
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                      {asm.title}
                    </h3>

                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
                      {asm.description}
                    </p>

                    {bestResult && (
                      <div style={{
                        padding: '10px 14px',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '16px',
                        fontSize: '0.82rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                        <span>Best Score:</span>
                        <strong style={{ color: bestResult.passed ? 'var(--color-success)' : 'var(--color-error)' }}>
                          {bestResult.score}% ({bestResult.passed ? 'Passed' : 'Failed'})
                        </strong>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                    <Button
                      variant={bestResult?.passed ? 'outline' : 'primary'}
                      style={{ width: '100%' }}
                      onClick={() => startAssessment(asm)}
                    >
                      {bestResult ? 'Retake Assessment' : 'Start Assessment'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Assessment History Table */}
          {myResults.length > 0 && (
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>
                Your Assessment History
              </h3>
              <div className="table-responsive">
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '12px' }}>Assessment</th>
                      <th style={{ padding: '12px' }}>Score</th>
                      <th style={{ padding: '12px' }}>Status</th>
                      <th style={{ padding: '12px' }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myResults.map((r) => {
                      const asm = assessments.find((a) => a.id === r.assessmentId);
                      return (
                        <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '12px', fontWeight: 600, color: 'var(--text-main)' }}>
                            {asm?.title || r.assessmentId}
                          </td>
                          <td style={{ padding: '12px', fontWeight: 700 }}>
                            {r.score}%
                          </td>
                          <td style={{ padding: '12px' }}>
                            <span className={`badge ${r.passed ? 'badge-success' : 'badge-error'}`}>
                              {r.passed ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                          <td style={{ padding: '12px', color: 'var(--text-muted)' }}>
                            {new Date(r.submittedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TechnicalAssessment;
