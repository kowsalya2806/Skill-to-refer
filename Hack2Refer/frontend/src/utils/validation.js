export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const isValidPassword = (password) => {
  return typeof password === 'string' && password.trim().length >= 6;
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!email || !isValidEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if (!password || password.trim().length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateRegisterForm = (formData) => {
  const errors = {};
  if (!formData.name || formData.name.trim().length < 2) {
    errors.name = 'Full name is required (minimum 2 characters).';
  }
  if (!formData.email || !isValidEmail(formData.email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if (!formData.password || formData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  // Referrer specific validations
  if (formData.role === 'referrer') {
    if (!formData.referrerCategory) {
      errors.referrerCategory = 'Please select your referrer category.';
    }
    if (!formData.company || formData.company.trim().length < 2) {
      errors.company = 'Company name is required.';
    }
    if (!formData.designation || formData.designation.trim().length < 2) {
      errors.designation = 'Job designation is required.';
    }
    if (!formData.proofName && !formData.proofUrl) {
      errors.proof = 'Please upload employment or authorization proof document.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
