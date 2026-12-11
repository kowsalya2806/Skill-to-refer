import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'skill2refer_token';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota issues
  }
}

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const requestUrl = error?.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        setAuthToken(null);
        window.dispatchEvent(new CustomEvent('skill2refer:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiErrorMessage(err, fallback = 'Request failed. Please try again.') {
  if (err?.code === 'ECONNABORTED') {
    return `Request timed out waiting for the Skill2Refer backend (${API_BASE_URL}).`;
  }

  if (!err?.response) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return 'Browser is offline. Please check your local network connection.';
    }
    return `Cannot reach Skill2Refer backend at ${API_BASE_URL} (connection refused or CORS blocked). Ensure Spring Boot is running on port 8080.`;
  }

  const { status, data } = err.response;

  if (data?.errors && typeof data.errors === 'object') {
    const firstKey = Object.keys(data.errors)[0];
    if (firstKey) {
      return data.errors[firstKey];
    }
  }

  if (status >= 500) {
    return data?.message && data.message !== 'Internal Server Error'
      ? `Server error (${status}): ${data.message}`
      : `Backend server error (${status}). Check Spring Boot logs and MySQL connection.`;
  }

  if (data?.message) {
    return data.message;
  }

  if (status === 401) {
    return 'Invalid email or password.';
  }

  if (status === 403) {
    return 'Access denied (403). Your account may lack permission or be deactivated.';
  }

  return err?.message || fallback;
}

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  changePassword: (payload) => api.put('/auth/change-password', payload).then((r) => r.data),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
};

export const fileApi = {
  upload: (file, category = 'CERTIFICATE') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    return api
      .post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  fetchBlobUrl: async (fileId) => {
    const res = await api.get(`/files/${fileId}`, { responseType: 'blob' });
    return URL.createObjectURL(res.data);
  },
};

export const commonApi = {
  getNotifications: () => api.get('/notifications').then((r) => r.data),
  markNotificationRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  clearNotifications: () => api.delete('/notifications').then((r) => r.data),
  getMyComplaints: () => api.get('/complaints/my').then((r) => r.data),
  submitComplaint: (payload) => api.post('/complaints', payload).then((r) => r.data),
};

export const candidateApi = {
  getProfile: () => api.get('/candidate/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/candidate/profile', payload).then((r) => r.data),
  getJobs: (params = {}) => api.get('/candidate/jobs', { params }).then((r) => r.data),
  getJobDetails: (jobId) => api.get(`/candidate/jobs/${jobId}`).then((r) => r.data),
  getApplications: () => api.get('/candidate/applications').then((r) => r.data),
  applyForJob: (jobId) => api.post('/candidate/applications', { jobId }).then((r) => r.data),
  getCertificates: () => api.get('/candidate/certificates').then((r) => r.data),
  addCertificate: (payload) => api.post('/candidate/certificates', payload).then((r) => r.data),
  updateCertificate: (certId, payload) =>
    api.put(`/candidate/certificates/${certId}`, payload).then((r) => r.data),
  getAssessments: () => api.get('/candidate/assessments').then((r) => r.data),
  getAssessmentQuestions: (assessmentId) =>
    api.get(`/candidate/assessments/${assessmentId}/questions`).then((r) => r.data),
  getAssessmentResults: () => api.get('/candidate/assessments/results').then((r) => r.data),
  submitAssessment: (assessmentId, payload) =>
    api.post(`/candidate/assessments/${assessmentId}/submit`, payload).then((r) => r.data),
  getMockInterviewQuestions: (jobId) =>
    api
      .get('/candidate/mock-interviews/questions', { params: jobId ? { jobId } : {} })
      .then((r) => r.data),
  submitMockInterview: (payload) =>
    api.post('/candidate/mock-interviews/submit', payload).then((r) => r.data),
  getInterviewReports: () => api.get('/candidate/mock-interviews/reports').then((r) => r.data),
  getPayments: () => api.get('/candidate/payments').then((r) => r.data),
  processSimulatedPayment: (payload) =>
    api.post('/candidate/payments/simulated', payload).then((r) => r.data),
};

export const referrerApi = {
  getProfile: () => api.get('/referrer/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/referrer/profile', payload).then((r) => r.data),
  getJobs: () => api.get('/referrer/jobs').then((r) => r.data),
  createJob: (payload) => api.post('/referrer/jobs', payload).then((r) => r.data),
  updateJob: (jobId, payload) => api.put(`/referrer/jobs/${jobId}`, payload).then((r) => r.data),
  toggleJobStatus: (jobId) =>
    api.patch(`/referrer/jobs/${jobId}/toggle-status`).then((r) => r.data),
  deleteJob: (jobId) => api.delete(`/referrer/jobs/${jobId}`).then((r) => r.data),
  getApplications: () => api.get('/referrer/applications').then((r) => r.data),
  getCertificates: () => api.get('/referrer/certificates').then((r) => r.data),
  verifyCertificate: (certId, payload) =>
    api.patch(`/referrer/certificates/${certId}/verify`, payload).then((r) => r.data),
  getAssessments: () => api.get('/referrer/assessments').then((r) => r.data),
  createAssessment: (payload) => api.post('/referrer/assessments', payload).then((r) => r.data),
  updateAssessment: (assessmentId, payload) =>
    api.put(`/referrer/assessments/${assessmentId}`, payload).then((r) => r.data),
  deleteAssessment: (assessmentId) =>
    api.delete(`/referrer/assessments/${assessmentId}`).then((r) => r.data),
  getInterviewReports: () => api.get('/referrer/interviews').then((r) => r.data),
  getInterviewQuestions: (jobId) =>
    api
      .get('/referrer/interviews/questions', { params: jobId ? { jobId } : {} })
      .then((r) => r.data),
  addInterviewQuestion: (payload) =>
    api.post('/referrer/interviews/questions', payload).then((r) => r.data),
  reviewInterviewSession: (sessionId, payload) =>
    api.patch(`/referrer/interviews/${sessionId}/review`, payload).then((r) => r.data),
  decideReferral: (applicationId, payload) =>
    api.patch(`/referrer/referrals/${applicationId}/decision`, payload).then((r) => r.data),
  markReferralSubmitted: (applicationId, payload = {}) =>
    api.post(`/referrer/referrals/${applicationId}/submit`, payload).then((r) => r.data),
};

export const adminApi = {
  getProfile: () => api.get('/admin/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/admin/profile', payload).then((r) => r.data),
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getUsers: (params = {}) => api.get('/admin/users', { params }).then((r) => r.data),
  toggleUserStatus: (userId, reason) =>
    api.patch(`/admin/users/${userId}/status`, { reason }).then((r) => r.data),
  getReferrers: (params = {}) => api.get('/admin/referrers', { params }).then((r) => r.data),
  verifyReferrer: (referrerUserId, payload) =>
    api.patch(`/admin/referrers/${referrerUserId}/verify`, payload).then((r) => r.data),
  getVerificationLogs: () => api.get('/admin/referrers/logs').then((r) => r.data),
  getVacancies: (params = {}) => api.get('/admin/vacancies', { params }).then((r) => r.data),
  updateVacancyStatus: (jobId, status) =>
    api.patch(`/admin/vacancies/${jobId}/status`, { status }).then((r) => r.data),
  removeVacancy: (jobId, reason) =>
    api.delete(`/admin/vacancies/${jobId}`, { data: { reason } }).then((r) => r.data),
  getApplications: () => api.get('/admin/applications').then((r) => r.data),
  getPayments: () => api.get('/admin/payments').then((r) => r.data),
  getComplaints: () => api.get('/admin/complaints').then((r) => r.data),
  updateComplaintStatus: (complaintId, payload) =>
    api.patch(`/admin/complaints/${complaintId}/status`, payload).then((r) => r.data),
};

export default api;
