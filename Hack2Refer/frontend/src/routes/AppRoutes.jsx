import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import CandidateLayout from '../layouts/CandidateLayout';
import ReferrerLayout from '../layouts/ReferrerLayout';
import AdminLayout from '../layouts/AdminLayout';
import LandingPage from '../pages/landing/LandingPage';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ReferrerPortal from '../pages/auth/ReferrerPortal';
import ProtectedRoute from './ProtectedRoute';

// Candidate Module Pages (Phase 3)
import CandidateDashboard from '../pages/candidate/CandidateDashboard';
import BrowseJobs from '../pages/candidate/BrowseJobs';
import JobDetails from '../pages/candidate/JobDetails';
import MyApplications from '../pages/candidate/MyApplications';
import MyCertificates from '../pages/candidate/MyCertificates';
import TechnicalAssessment from '../pages/candidate/TechnicalAssessment';
import MockInterview from '../pages/candidate/MockInterview';
import InterviewReport from '../pages/candidate/InterviewReport';
import ReferralTracking from '../pages/candidate/ReferralTracking';
import Payments from '../pages/candidate/Payments';
import CandidateProfile from '../pages/candidate/CandidateProfile';

// Referrer Module Pages (Phase 4)
import ReferrerDashboard from '../pages/referrer/ReferrerDashboard';
import ManageJobs from '../pages/referrer/ManageJobs';
import CreateJob from '../pages/referrer/CreateJob';
import CandidateApplications from '../pages/referrer/CandidateApplications';
import CertificateVerification from '../pages/referrer/CertificateVerification';
import ManageAssessments from '../pages/referrer/ManageAssessments';
import CreateAssessment from '../pages/referrer/CreateAssessment';
import ManageInterviews from '../pages/referrer/ManageInterviews';
import ReferralRequests from '../pages/referrer/ReferralRequests';
import ReferrerProfile from '../pages/referrer/ReferrerProfile';

// Admin Module Pages (Phase 5)
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageUsers from '../pages/admin/ManageUsers';
import VerifyReferrers from '../pages/admin/VerifyReferrers';
import ManageVacancies from '../pages/admin/ManageVacancies';
import ManagePayments from '../pages/admin/ManagePayments';
import Complaints from '../pages/admin/Complaints';
import Reports from '../pages/admin/Reports';
import AdminProfile from '../pages/admin/AdminProfile';

import { ROLES } from '../utils/constants';
import Button from '../components/common/Button';

const NotFound = () => (
  <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
    <h1 style={{ fontSize: '4rem', color: 'var(--color-primary)', marginBottom: '16px' }}>404</h1>
    <h2 style={{ marginBottom: '12px' }}>Page Not Found</h2>
    <p style={{ marginBottom: '24px', color: 'var(--text-secondary)' }}>
      The page you requested does not exist or has been relocated.
    </p>
    <Link to="/">
      <Button variant="primary">Return Home</Button>
    </Link>
  </div>
);

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages with MainLayout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/referrer-portal" element={<ReferrerPortal />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Candidate Module Protected Routes (Phase 3) */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CANDIDATE]}>
            <CandidateLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/candidate/dashboard" replace />} />
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="browse-jobs" element={<BrowseJobs />} />
        <Route path="job-details/:id" element={<JobDetails />} />
        <Route path="my-applications" element={<MyApplications />} />
        <Route path="my-certificates" element={<MyCertificates />} />
        <Route path="technical-assessment" element={<TechnicalAssessment />} />
        <Route path="mock-interview" element={<MockInterview />} />
        <Route path="interview-report" element={<InterviewReport />} />
        <Route path="referral-tracking" element={<ReferralTracking />} />
        <Route path="payments" element={<Payments />} />
        <Route path="profile" element={<CandidateProfile />} />
      </Route>

      {/* Referrer Module Protected Routes (Phase 4) */}
      <Route
        path="/referrer"
        element={
          <ProtectedRoute allowedRoles={[ROLES.REFERRER]}>
            <ReferrerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/referrer/dashboard" replace />} />
        <Route path="dashboard" element={<ReferrerDashboard />} />
        <Route path="manage-jobs" element={<ManageJobs />} />
        <Route path="create-job" element={<CreateJob />} />
        <Route path="candidate-applications" element={<CandidateApplications />} />
        <Route path="certificate-verification" element={<CertificateVerification />} />
        <Route path="manage-assessments" element={<ManageAssessments />} />
        <Route path="create-assessment" element={<CreateAssessment />} />
        <Route path="manage-interviews" element={<ManageInterviews />} />
        <Route path="referral-requests" element={<ReferralRequests />} />
        <Route path="profile" element={<ReferrerProfile />} />
      </Route>

      {/* Admin Module Protected Routes (Phase 5) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="verify-referrers" element={<VerifyReferrers />} />
        <Route path="vacancies" element={<ManageVacancies />} />
        <Route path="payments" element={<ManagePayments />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="reports" element={<Reports />} />
        <Route path="profile" element={<AdminProfile />} />
      </Route>

      {/* 404 Catch-All */}
      <Route element={<MainLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
