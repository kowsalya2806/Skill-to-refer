export const ROLES = {
  CANDIDATE: 'candidate',
  REFERRER: 'referrer',
  ADMIN: 'admin',
};

export const REFERRER_CATEGORIES = {
  COMPANY_EMPLOYEE: 'Company Employee',
  AUTHORIZED_PARTNER: 'Officially Authorized Referral Partner',
};

export const VERIFICATION_STATUS = {
  PENDING: 'Pending Verification',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  ADDITIONAL_INFO_REQUIRED: 'Additional Information Required',
  REVOKED: 'Revoked',
};

export const COMPLAINT_STATUS = {
  OPEN: 'Open',
  UNDER_REVIEW: 'Under Review',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export const COMPLAINT_PRIORITY = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

export const STORAGE_KEYS = {
  USERS: 'hack2refer_users',
  CURRENT_USER: 'hack2refer_current_user',
  JOBS: 'hack2refer_jobs',
  APPLICATIONS: 'hack2refer_applications',
  CERTIFICATES: 'hack2refer_certificates',
  ASSESSMENTS: 'hack2refer_assessments',
  INTERVIEWS: 'hack2refer_interviews',
  REFERRALS: 'hack2refer_referrals',
  PAYMENTS: 'hack2refer_payments',
  NOTIFICATIONS: 'hack2refer_notifications',
  COMPLAINTS: 'hack2refer_complaints',
  VERIFICATION_LOGS: 'hack2refer_verification_logs',
};
