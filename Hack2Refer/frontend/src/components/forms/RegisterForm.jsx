import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FiUser, 
  FiMail, 
  FiLock, 
  FiBriefcase, 
  FiFileText, 
  FiUploadCloud, 
  FiCheckCircle, 
  FiAlertCircle,
  FiArrowRight,
  FiAward
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { validateRegisterForm } from '../../utils/validation';
import { ROLES, REFERRER_CATEGORIES } from '../../utils/constants';
import Button from '../common/Button';
import { toast } from 'react-toastify';

const RegisterForm = ({ fixedRole = null }) => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(fixedRole || ROLES.CANDIDATE);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    title: '',
    skills: 'React, JavaScript, Node.js',
    referrerCategory: REFERRER_CATEGORIES.COMPANY_EMPLOYEE,
    company: '',
    designation: '',
    proofName: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, proofName: file.name }));
      if (errors.proof) {
        setErrors((prev) => ({ ...prev, proof: '' }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToValidate = { ...formData, role };
    const validation = validateRegisterForm(dataToValidate);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      const skillsArray = formData.skills
        ? formData.skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      const result = await register({
        ...formData,
        role,
        skills: skillsArray,
      });

      if (result.success) {
        if (role === ROLES.REFERRER) {
          toast.success(
            'Referrer registration submitted! Your account is in "Pending Verification" until Admin review.'
          );
          navigate('/referrer/dashboard');
        } else {
          toast.success('Registration successful! Welcome to Skill2Refer.');
          navigate('/candidate/dashboard');
        }
      } else {
        toast.error(result.error || 'Registration failed.');
        setErrors({ general: result.error });
      }
    } catch (err) {
      toast.error('An unexpected error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Role Selection Switcher (shown only when role is not fixed) */}
      {!fixedRole && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '10px',
          backgroundColor: 'var(--bg-secondary)',
          padding: '6px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          marginBottom: '24px',
        }}>
          <button
            type="button"
            onClick={() => { setRole(ROLES.CANDIDATE); setErrors({}); }}
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              backgroundColor: role === ROLES.CANDIDATE ? 'var(--color-primary)' : 'transparent',
              color: role === ROLES.CANDIDATE ? '#ffffff' : 'var(--text-secondary)',
              transition: 'all var(--transition-fast)',
            }}
          >
            <FiUser /> Job Seeker
          </button>
          <button
            type="button"
            onClick={() => { setRole(ROLES.REFERRER); setErrors({}); }}
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              backgroundColor: role === ROLES.REFERRER ? 'var(--color-secondary)' : 'transparent',
              color: role === ROLES.REFERRER ? '#ffffff' : 'var(--text-secondary)',
              transition: 'all var(--transition-fast)',
            }}
          >
            <FiAward /> Company Referrer
          </button>
        </div>
      )}

      {errors.general && (
        <div style={{
          backgroundColor: 'var(--color-error-bg)',
          color: '#FCA5A5',
          padding: '12px',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.88rem',
          marginBottom: '18px',
          border: '1px solid rgba(239, 68, 68, 0.4)',
        }}>
          {errors.general}
        </div>
      )}

      {/* Referrer Verification Notice */}
      {role === ROLES.REFERRER && (
        <div style={{
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '14px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
        }}>
          <FiAlertCircle color="var(--color-secondary)" size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
              Admin Verification Mandatory
            </strong>
            Newly registered referrers receive <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>Pending Verification</span> status. Only platform admins can verify your profile. Unverified referrers cannot publish vacancies or submit referrals.
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Full Name */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
            Full Name *
          </label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <FiUser />
            </span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Maya Patel"
              style={{ paddingLeft: '40px' }}
            />
          </div>
          {errors.name && <span style={{ color: '#FCA5A5', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.name}</span>}
        </div>

        {/* Email */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
            {role === ROLES.REFERRER ? 'Work Email Address *' : 'Email Address *'}
          </label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <FiMail />
            </span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={role === ROLES.REFERRER ? 'name@company.com' : 'you@email.com'}
              style={{ paddingLeft: '40px' }}
            />
          </div>
          {errors.email && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.email}</span>}
        </div>

        {/* Password & Confirm */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min 6 characters"
            />
            {errors.password && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.password}</span>}
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Confirm Password *
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.confirmPassword}</span>}
          </div>
        </div>

        {/* Candidate Specific Fields */}
        {role === ROLES.CANDIDATE && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Primary Professional Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Frontend Engineer / Cloud Architect"
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Skills (comma-separated)
              </label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="React, TypeScript, AWS, Node.js"
              />
            </div>
          </>
        )}

        {/* Referrer Specific Fields */}
        {role === ROLES.REFERRER && (
          <>
            {/* Category Select */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Referrer Category *
              </label>
              <select
                name="referrerCategory"
                value={formData.referrerCategory}
                onChange={handleChange}
              >
                <option value={REFERRER_CATEGORIES.COMPANY_EMPLOYEE}>Company Employee</option>
                <option value={REFERRER_CATEGORIES.AUTHORIZED_PARTNER}>Officially Authorized Referral Partner</option>
              </select>
              {errors.referrerCategory && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.referrerCategory}</span>}
            </div>

            {/* Company & Designation */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Company Name *
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="e.g. Microsoft / Meta"
                />
                {errors.company && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.company}</span>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Job Designation *
                </label>
                <input
                  type="text"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="e.g. Principal Engineer"
                />
                {errors.designation && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.designation}</span>}
              </div>
            </div>

            {/* Employment Proof Document */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Employment or Authorization Proof Document * (PDF / Image)
              </label>
              <div style={{
                border: '1px dashed var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                textAlign: 'center',
                backgroundColor: 'var(--bg-secondary)',
                cursor: 'pointer',
              }}>
                <input
                  type="file"
                  id="proof-upload"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
                <label htmlFor="proof-upload" style={{ cursor: 'pointer', display: 'block' }}>
                  <FiUploadCloud size={28} color="var(--color-secondary)" style={{ margin: '0 auto 8px auto' }} />
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {formData.proofName ? (
                      <span style={{ color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FiCheckCircle /> Selected: {formData.proofName}
                      </span>
                    ) : (
                      'Click to upload employee ID, offer letter or partner badge'
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Supports PDF, PNG, JPG (Demo file preview simulated)
                  </div>
                </label>
              </div>
              {errors.proof && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{errors.proof}</span>}
            </div>
          </>
        )}

        {/* Submit */}
        <Button
          type="submit"
          variant={role === ROLES.REFERRER ? 'secondary' : 'primary'}
          size="lg"
          loading={loading}
          icon={FiArrowRight}
          style={{ width: '100%', marginTop: '6px', color: '#FFFFFF' }}
        >
          {role === ROLES.REFERRER ? 'Register as Referrer' : 'Create Candidate Account'}
        </Button>
      </form>
    </div>
  );
};

export default RegisterForm;
