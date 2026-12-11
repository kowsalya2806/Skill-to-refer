import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiCheckCircle, 
  FiAward, 
  FiVideo, 
  FiTrendingUp, 
  FiArrowRight, 
  FiShield, 
  FiBriefcase, 
  FiUsers, 
  FiClock, 
  FiStar,
  FiCode,
  FiFileText
} from 'react-icons/fi';
import Button from '../../components/common/Button';

const LandingPage = ({ onNavigate }) => {
  const navigate = useNavigate();

  const handleNav = (target) => {
    if (onNavigate) {
      onNavigate(target);
    } else {
      navigate(`/${target}`);
    }
  };
  return (
    <div style={{ overflow: 'hidden' }}>
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        padding: '80px 0 100px 0',
        background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(139, 92, 246, 0.25), rgba(11, 15, 25, 0))',
      }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '960px' }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', marginBottom: '24px' }}>
            <span className="badge badge-primary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
              <FiShield style={{ marginRight: '6px' }} />
              AI-Powered Candidate Assessment & Verified Referrals
            </span>
          </div>

          {/* Heading */}
          <h1 style={{
            fontSize: '3.4rem',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            marginBottom: '20px',
          }}>
            Prove Your Skills.{' '}
            <span className="gradient-text">Earn Your Referral.</span>
          </h1>

          {/* Tagline & Subtitle */}
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--text-secondary)',
            maxWidth: '700px',
            margin: '0 auto 36px auto',
            lineHeight: 1.6,
          }}>
            Skill2Refer connects job seekers with verified company employees through skill assessments, verified certificates, and AI mock interviews.
          </p>

          {/* CTA Buttons */}
          <div className="hero-buttons" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            marginBottom: '48px',
          }}>
            <Button
              size="lg"
              variant="primary"
              icon={FiArrowRight}
              onClick={() => handleNav('register')}
            >
              Get Started as Candidate
            </Button>
            <Button
              size="lg"
              variant="outline"
              icon={FiBriefcase}
              onClick={() => handleNav('referrer-portal')}
            >
              Referrer Portal
            </Button>
          </div>

          {/* Metric Highlights */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginTop: '40px',
          }}>
            <div className="card" style={{ textAlign: 'left', padding: '20px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-primary)' }}>100%</div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginTop: '4px' }}>Verified Referrers</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Admin-screened employees & authorized partners</div>
            </div>
            <div className="card" style={{ textAlign: 'left', padding: '20px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-secondary)' }}>4-Stage</div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginTop: '4px' }}>Skill Validation</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Certs + MCQ assessments + AI mock interview</div>
            </div>
            <div className="card" style={{ textAlign: 'left', padding: '20px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-success)' }}>Real-Time</div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginTop: '4px' }}>Referral Tracking</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Transparent milestone progression from request to hire</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{
        padding: '80px 0',
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 60px auto' }}>
            <span className="badge badge-secondary" style={{ marginBottom: '12px' }}>Clear Workflow</span>
            <h2 style={{ fontSize: '2.4rem', marginBottom: '16px' }}>How Skill2Refer Works</h2>
            <p style={{ fontSize: '1.05rem' }}>
              A clear, skill-first path from application to verified employee referral.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '24px',
          }}>
            {/* Step 1 */}
            <div className="card" style={{ position: 'relative' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: 'rgba(139, 92, 246, 0.15)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.2rem',
                marginBottom: '18px',
              }}>
                1
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Discover Vacancy & Apply</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Search curated openings posted by verified company employees and authorized talent partners with explicit referral criteria.
              </p>
            </div>

            {/* Step 2 */}
            <div className="card" style={{ position: 'relative' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                color: 'var(--color-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.2rem',
                marginBottom: '18px',
              }}>
                2
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Upload Certs & Take Quiz</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Submit external course certificates for referrer verification and complete a timed technical MCQ assessment.
              </p>
            </div>

            {/* Step 3 */}
            <div className="card" style={{ position: 'relative' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.2rem',
                marginBottom: '18px',
              }}>
                3
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>AI-Assisted Mock Interview</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Practice job-specific interview questions with video or text response. A simulated AI scorecard highlights your key technical strengths.
              </p>
            </div>

            {/* Step 4 */}
            <div className="card" style={{ position: 'relative' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                color: 'var(--color-warning)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.2rem',
                marginBottom: '18px',
              }}>
                4
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Earn Verified Referral</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                The referrer reviews your complete profile and grants approval. Track every stage directly through to candidate selection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Comparison Section */}
      <section id="roles" style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 60px auto' }}>
            <span className="badge badge-primary" style={{ marginBottom: '12px' }}>Dual-Sided Ecosystem</span>
            <h2 style={{ fontSize: '2.4rem', marginBottom: '16px' }}>Built for Seekers & Referrers</h2>
            <p style={{ fontSize: '1.05rem' }}>
              Whether you are an engineer looking for your dream company or an employee eager to refer top-tier verified talent.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '32px',
          }}>
            {/* Candidate Card */}
            <div className="card" style={{ border: '1px solid var(--border-primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-primary-light)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <FiUsers size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.3rem', margin: 0 }}>Job Seekers</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Candidates & Students</span>
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-success)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Discover authentic openings directly linked to employees</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-success)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Upload external certificates (Coursera, Udemy, AWS) with proof</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-success)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Take timed MCQ assessments to demonstrate technical rigor</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-success)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>AI Mock Interview simulation to practice speaking and concepts</span>
                </li>
              </ul>

              <Button
                variant="primary"
                style={{ width: '100%' }}
                onClick={() => handleNav('register')}
              >
                Join as Job Seeker
              </Button>
            </div>

            {/* Referrer Card */}
            <div className="card" style={{ border: '1px solid rgba(99, 102, 241, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(99, 102, 241, 0.15)',
                  color: 'var(--color-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <FiAward size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.3rem', margin: 0 }}>Company Referrers</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Employees & Authorized Partners</span>
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Verified employee registration vetted strictly by Platform Admins</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Publish customized job vacancies with specific skill requirements</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Review pre-vetted candidates with MCQ results & AI interview reports</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.92rem' }}>
                  <FiCheckCircle color="var(--color-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                  <span>Final human decision power: Approve or reject referrals with feedback</span>
                </li>
              </ul>

              <Button
                variant="secondary"
                style={{ width: '100%' }}
                onClick={() => handleNav('referrer-portal')}
              >
                Open Referrer Portal
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Credentials Box */}
      <section style={{
        padding: '50px 0',
        backgroundColor: 'rgba(23, 31, 46, 0.6)',
        borderTop: '1px solid var(--border-color)',
      }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div className="card" style={{ border: '1px dashed var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <FiShield color="var(--color-primary)" size={20} />
              <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                Instant Access Demo Credentials
              </h4>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              You can test the entire platform using any of the preconfigured role accounts:
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
              fontSize: '0.85rem',
            }}>
              <div style={{ padding: '12px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>Candidate</div>
                <div style={{ color: 'var(--text-secondary)' }}>candidate@skill2refer.com</div>
                <div style={{ color: 'var(--text-muted)' }}>Pass: password123</div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>Referrer (Verified)</div>
                <div style={{ color: 'var(--text-secondary)' }}>referrer@google.com</div>
                <div style={{ color: 'var(--text-muted)' }}>Pass: password123</div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-warning)' }}>Admin</div>
                <div style={{ color: 'var(--text-secondary)' }}>admin@skill2refer.com</div>
                <div style={{ color: 'var(--text-muted)' }}>Pass: admin123</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
