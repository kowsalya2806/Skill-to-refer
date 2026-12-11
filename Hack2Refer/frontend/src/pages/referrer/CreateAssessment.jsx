import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FiCheckSquare, 
  FiPlus, 
  FiTrash2, 
  FiArrowLeft, 
  FiCheckCircle, 
  FiAlertTriangle 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const CreateAssessment = () => {
  const { createAssessment, jobs } = useApp();
  const { currentUser, isVerifiedReferrer } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    relatedJobId: jobs[0]?.id || '',
    description: 'Evaluates production competencies, code reasoning, and architectural decision-making.',
    durationMinutes: 15,
    totalMarks: 100,
    passingPercentage: 70,
    maxAttempts: 2,
  });

  const [questions, setQuestions] = useState([
    {
      id: 'q1',
      question: 'What is the primary architectural purpose of idempotency in API design?',
      options: [
        'To speed up CPU processing on the client',
        'Repeating the same request has the exact same side-effect as a single request',
        'To disable network retries',
        'To compress database payloads',
      ],
      correctOptionIndex: 1,
      explanation: 'Idempotency ensures safe network retries without unintended duplicate mutations.',
    },
    {
      id: 'q2',
      question: 'In modern frontend performance, what is the best metric to assess UI responsiveness to user interaction?',
      options: [
        'Largest Contentful Paint (LCP)',
        'Cumulative Layout Shift (CLS)',
        'Interaction to Next Paint (INP)',
        'Time to First Byte (TTFB)',
      ],
      correctOptionIndex: 2,
      explanation: 'INP measures the latency of all interactions made by a user throughout their session.',
    },
  ]);

  const handleAddQuestion = () => {
    const newQ = {
      id: `q${Date.now()}`,
      question: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      explanation: '',
    };
    setQuestions([...questions, newQ]);
  };

  const handleRemoveQuestion = (idx) => {
    if (questions.length <= 1) {
      toast.error('An assessment must have at least one question.');
      return;
    }
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const handleQuestionTextChange = (idx, text) => {
    const updated = [...questions];
    updated[idx].question = text;
    setQuestions(updated);
  };

  const handleOptionChange = (qIdx, optIdx, val) => {
    const updated = [...questions];
    updated[qIdx].options[optIdx] = val;
    setQuestions(updated);
  };

  const handleCorrectOptionChange = (qIdx, optIdx) => {
    const updated = [...questions];
    updated[qIdx].correctOptionIndex = optIdx;
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isVerifiedReferrer) {
      toast.error('Only verified referrers can create assessments.');
      return;
    }

    if (!formData.title.trim()) {
      toast.error('Assessment title is required.');
      return;
    }

    // Validate that questions are filled
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].question.trim()) {
        toast.error(`Question ${i + 1} prompt cannot be empty.`);
        return;
      }
      for (let j = 0; j < 4; j++) {
        if (!questions[i].options[j]?.trim()) {
          toast.error(`Option ${j + 1} in Question ${i + 1} cannot be empty.`);
          return;
        }
      }
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      durationMinutes: Number(formData.durationMinutes) || 15,
      totalMarks: Number(formData.totalMarks) || 100,
      passingPercentage: Number(formData.passingPercentage) || 70,
      maxAttempts: Number(formData.maxAttempts) || 2,
      totalQuestions: questions.length,
      questions,
    };

    const res = await createAssessment(payload);
    if (res.success) {
      toast.success('Technical assessment created! Now available in candidate test center.');
      navigate('/referrer/manage-assessments');
    } else {
      toast.error(res.error || res.message || 'Failed to create assessment.');
    }
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <Link to="/referrer/manage-assessments" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '12px' }}>
          <FiArrowLeft /> Back to Assessments
        </Link>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Create Technical Assessment
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Define multiple-choice questions, timers, and passing benchmarks to objectively evaluate candidate depth.
        </p>
      </div>

      {!isVerifiedReferrer && (
        <div style={{
          backgroundColor: 'var(--color-warning-bg)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <FiAlertTriangle color="var(--color-warning)" size={24} style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>
            <strong>Verification Pending:</strong> Only verified referrers can deploy assessments to candidate pipelines.
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Basic Configuration */}
        <div className="card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '18px' }}>
            Assessment Parameters
          </h3>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Assessment Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Distributed Systems & High-Throughput Engineering"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Duration (Minutes)
              </label>
              <input
                type="number"
                min="5"
                max="120"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Passing Threshold (%)
              </label>
              <input
                type="number"
                min="50"
                max="100"
                value={formData.passingPercentage}
                onChange={(e) => setFormData({ ...formData, passingPercentage: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Max Candidate Attempts
              </label>
              <input
                type="number"
                min="1"
                max="5"
                value={formData.maxAttempts}
                onChange={(e) => setFormData({ ...formData, maxAttempts: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Instructions & Overview
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </div>

        {/* Dynamic Questions Builder */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              Question Bank ({questions.length} questions)
            </h3>
            <Button variant="outline" size="sm" icon={FiPlus} onClick={handleAddQuestion}>
              Add Question
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {questions.map((q, qIdx) => (
              <div
                key={q.id}
                style={{
                  padding: '20px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                    Question {qIdx + 1}
                  </span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(qIdx)}
                      style={{ color: 'var(--color-error)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', cursor: 'pointer' }}
                    >
                      <FiTrash2 /> Remove
                    </button>
                  )}
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px' }}>
                    Question Prompt *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter the technical question here..."
                    value={q.question}
                    onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                    style={{ backgroundColor: 'var(--bg-card)' }}
                  />
                </div>

                {/* 4 Options */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', marginBottom: '14px' }}>
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={q.correctOptionIndex === optIdx}
                        onChange={() => handleCorrectOptionChange(qIdx, optIdx)}
                        title="Mark as correct option"
                        style={{ width: 'auto', margin: 0, cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        value={opt}
                        onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          borderColor: q.correctOptionIndex === optIdx ? 'var(--color-success)' : 'var(--border-color)',
                        }}
                      />
                    </div>
                  ))}
                </div>

                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  * Select the radio button corresponding to the correct answer.
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <Button
            type="submit"
            variant="secondary"
            size="lg"
            icon={FiCheckCircle}
            disabled={!isVerifiedReferrer}
          >
            Deploy Assessment to Platform
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateAssessment;
