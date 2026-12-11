import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FiVideo, 
  FiVideoOff, 
  FiMic, 
  FiMicOff, 
  FiPlay, 
  FiSquare, 
  FiCheckCircle, 
  FiAlertTriangle, 
  FiRefreshCw, 
  FiSend,
  FiFileText,
  FiLock
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import { fileApi } from '../../services/api';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { toast } from 'react-toastify';

const fallbackQuestions = [
  {
    id: 1,
    question: 'How do you optimize render performance and reduce unnecessary re-renders in large-scale React component trees?',
    focus: 'React Performance & Reconciliation',
  },
  {
    id: 2,
    question: 'Explain the difference between optimistic UI updates and pessimistic updates, and how you handle rollback in network failures.',
    focus: 'Asynchronous State & Resiliency',
  },
  {
    id: 3,
    question: 'Walk through an architectural decision where you chose between server-side rendering, client-side rendering, and static generation.',
    focus: 'Architecture & System Design',
  },
];

const MockInterview = () => {
  const {
    submitMockInterview,
    getMockInterviewQuestions,
    applications,
    assessmentResults,
  } = useApp();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Prerequisite stage gating: candidate must pass the technical assessment first
  const hasPassedAssessment =
    assessmentResults.some(
      (r) => String(r.candidateId) === String(currentUser?.id) && r.passed
    ) ||
    applications.some(
      (a) => String(a.candidateId) === String(currentUser?.id) && a.assessmentStatus === 'Passed'
    );

  const candidateApps = applications.filter(
    (app) => String(app.candidateId) === String(currentUser?.id)
  );
  const targetApp =
    candidateApps.find((app) => app.assessmentStatus === 'Passed') || candidateApps[0];
  const targetJobId = targetApp?.jobId || null;

  const [mockQuestions, setMockQuestions] = useState(fallbackQuestions);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [useTextFallback, setUseTextFallback] = useState(false);
  const [textAnswers, setTextAnswers] = useState({});
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [videoBlobUrl, setVideoBlobUrl] = useState(null);
  const [evaluating, setEvaluating] = useState(false);

  // Camera & MediaRecorder refs
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    let active = true;
    const loadQuestions = async () => {
      if (!hasPassedAssessment) return;
      const res = await getMockInterviewQuestions(targetJobId);
      if (active && res.success && Array.isArray(res.questions) && res.questions.length > 0) {
        setMockQuestions(res.questions);
        setCurrentQuestionIndex(0);
      }
    };
    loadQuestions();
    return () => {
      active = false;
    };
  }, [hasPassedAssessment, targetJobId]);

  // Check camera access on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setUseTextFallback(true);
      }
    } catch (err) {
      console.warn('Camera access not granted or unavailable:', err);
      setUseTextFallback(true);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
  };

  const handleStartRecording = () => {
    if (!streamRef.current) {
      toast.info('Camera unavailable. Using text response mode.');
      setUseTextFallback(true);
      return;
    }
    chunksRef.current = [];
    try {
      const mediaRecorder = new MediaRecorder(streamRef.current);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setVideoBlobUrl(url);
      };

      mediaRecorder.start();
      setRecording(true);
      toast.info('Recording started! Speak clearly into your microphone.');
    } catch (e) {
      setUseTextFallback(true);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      toast.success('Response recorded!');
    }
  };

  const handleFinishInterview = async () => {
    if (recording) {
      handleStopRecording();
    }

    setEvaluating(true);

    let videoFileId = null;
    let videoFileName = null;
    if (recordedBlob) {
      try {
        const videoFile = new File([recordedBlob], `interview-${Date.now()}.webm`, {
          type: 'video/webm',
        });
        const uploaded = await fileApi.upload(videoFile, 'INTERVIEW_VIDEO');
        videoFileId = uploaded.id;
        videoFileName = uploaded.fileName;
      } catch {
        // Proceed cleanly with text answers if video upload fails
      }
    }

    const responses = mockQuestions.map((q) => ({
      questionId: q.id,
      textAnswer: (textAnswers[q.id] || '').trim(),
      videoFileId,
      videoFileName,
    }));

    const res = await submitMockInterview({
      applicationId: targetApp?.id || null,
      jobId: targetJobId,
      responseMode: videoFileId && !useTextFallback ? 'video' : 'text',
      responses,
    });

    setEvaluating(false);
    if (res.success) {
      toast.success('AI Mock Interview evaluated successfully!');
      navigate('/candidate/interview-report');
    } else {
      toast.error(res.error || res.message || 'Unable to submit mock interview.');
    }
  };

  const currentQ = mockQuestions[currentQuestionIndex];

  // Stage Gating: Candidate must pass Technical Assessment (70%+) before attending interview
  if (!hasPassedAssessment) {
    return (
      <div style={{ maxWidth: '800px', margin: '40px auto' }}>
        <div className="card" style={{ padding: '48px 32px', textAlign: 'center' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              color: 'var(--color-warning)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px auto',
            }}
          >
            <FiLock size={30} />
          </div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-main)', marginBottom: '10px' }}>
            Prerequisite Required: Pass Technical Assessment
          </h2>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.92rem',
              maxWidth: '520px',
              margin: '0 auto 24px auto',
              lineHeight: 1.6,
            }}
          >
            Under the Skill2Refer verified candidate pipeline, you must complete and pass a multiple-choice Technical Assessment with <strong>70% or higher</strong> before entering the AI Mock Interview stage.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/candidate/technical-assessment">
              <Button variant="primary" icon={FiCheckCircle}>
                Take Technical Assessment
              </Button>
            </Link>
            <Link to="/candidate/my-applications">
              <Button variant="outline">
                View My Applications
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span className="badge badge-primary">AI Evaluation Simulation</span>
          <span className="badge badge-secondary">Question {currentQuestionIndex + 1} of {mockQuestions.length}</span>
        </div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          AI-Assisted Technical Mock Interview
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Answer job-specific technical prompts. Record a video response or write your answers using the text fallback.
        </p>
      </div>

      {/* Evaluating Overlay */}
      {evaluating && (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center', backgroundColor: 'var(--bg-card)' }}>
          <Loader size="lg" text="" />
          <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginTop: '16px', marginBottom: '8px' }}>
            AI Assistant Evaluating Response...
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
            Analyzing technical accuracy, concept depth, answer relevance, and problem-solving structure.
          </p>
        </div>
      )}

      {!evaluating && (
        <>
          {/* Active Question Box */}
          <div className="card" style={{ padding: '24px', border: '1px solid var(--border-primary)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
              Focus Area: {currentQ.focus}
            </span>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--text-main)', margin: '8px 0 16px 0', lineHeight: 1.4 }}>
              "{currentQ.question}"
            </h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {mockQuestions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    backgroundColor: currentQuestionIndex === idx ? 'var(--color-primary)' : 'var(--bg-secondary)',
                    color: currentQuestionIndex === idx ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                  }}
                >
                  Prompt {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Video or Text Input Mode */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {/* Webcam Stream / Player */}
            <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FiVideo /> Live Video Response
                </span>
                {recording && (
                  <span className="badge badge-error" style={{ animation: 'pulse 1s infinite' }}>
                    ● REC
                  </span>
                )}
              </div>

              {/* Video Preview Element */}
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16/9',
                backgroundColor: '#000',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-color)',
                marginBottom: '14px',
              }}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {useTextFallback && (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(17, 24, 39, 0.95)', padding: '20px', textAlign: 'center' }}>
                    <FiVideoOff size={32} color="var(--text-muted)" style={{ marginBottom: '8px' }} />
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      Camera not detected or permission denied.
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Use the text response fallback on the right to complete your interview.
                    </span>
                  </div>
                )}
              </div>

              {/* Video Recording Controls */}
              <div style={{ display: 'flex', gap: '10px' }}>
                {!recording ? (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={FiPlay}
                    onClick={handleStartRecording}
                    disabled={useTextFallback}
                    style={{ flex: 1 }}
                  >
                    Start Recording
                  </Button>
                ) : (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={FiSquare}
                    onClick={handleStopRecording}
                    style={{ flex: 1 }}
                  >
                    Stop Recording
                  </Button>
                )}
              </div>
            </div>

            {/* Text Answer Fallback Panel */}
            <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FiFileText /> Written Technical Response
                </span>
                <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>
                  Fallback Available
                </span>
              </div>

              <textarea
                rows={9}
                placeholder="Type your structured answer to the current prompt here..."
                value={textAnswers[currentQ.id] || ''}
                onChange={(e) =>
                  setTextAnswers({ ...textAnswers, [currentQ.id]: e.target.value })
                }
                style={{
                  resize: 'none',
                  flex: 1,
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '14px',
                }}
              />

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                * AI evaluates answer substance, technical keywords, and reasoning clarity.
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Completed answers for {Object.keys(textAnswers).length} of {mockQuestions.length} prompts.
            </div>

            <Button
              variant="primary"
              size="lg"
              icon={FiSend}
              onClick={handleFinishInterview}
            >
              Finish & Generate AI Report
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default MockInterview;
