import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  candidateApi,
  referrerApi,
  adminApi,
  commonApi,
  extractApiErrorMessage,
} from '../services/api';
import { ROLES } from '../utils/constants';
import { useAuth } from './AuthContext';

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { currentUser, isAuthenticated } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [assessmentResults, setAssessmentResults] = useState([]);
  const [mockInterviews, setMockInterviews] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [verificationLogs, setVerificationLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [adminDashboard, setAdminDashboard] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  const clearDomainState = useCallback(() => {
    setJobs([]);
    setApplications([]);
    setCertificates([]);
    setAssessments([]);
    setAssessmentResults([]);
    setMockInterviews([]);
    setPayments([]);
    setComplaints([]);
    setVerificationLogs([]);
    setNotifications([]);
    setAdminDashboard(null);
  }, []);

  const refreshAppData = useCallback(async () => {
    if (!isAuthenticated || !currentUser?.role) {
      clearDomainState();
      return;
    }

    setDataLoading(true);
    try {
      const notifPromise = commonApi.getNotifications().catch(() => []);

      if (currentUser.role === ROLES.CANDIDATE) {
        const [
          jobsData,
          appsData,
          certsData,
          asmData,
          asmResData,
          reportsData,
          paymentsData,
          complaintsData,
          notifData,
        ] = await Promise.all([
          candidateApi.getJobs().catch(() => []),
          candidateApi.getApplications().catch(() => []),
          candidateApi.getCertificates().catch(() => []),
          candidateApi.getAssessments().catch(() => []),
          candidateApi.getAssessmentResults().catch(() => []),
          candidateApi.getInterviewReports().catch(() => []),
          candidateApi.getPayments().catch(() => []),
          commonApi.getMyComplaints().catch(() => []),
          notifPromise,
        ]);
        setJobs(Array.isArray(jobsData) ? jobsData : []);
        setApplications(Array.isArray(appsData) ? appsData : []);
        setCertificates(Array.isArray(certsData) ? certsData : []);
        setAssessments(Array.isArray(asmData) ? asmData : []);
        setAssessmentResults(Array.isArray(asmResData) ? asmResData : []);
        setMockInterviews(Array.isArray(reportsData) ? reportsData : []);
        setPayments(Array.isArray(paymentsData) ? paymentsData : []);
        setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
        setVerificationLogs([]);
        setAdminDashboard(null);
        setNotifications(Array.isArray(notifData) ? notifData : []);
      } else if (currentUser.role === ROLES.REFERRER) {
        const [
          jobsData,
          appsData,
          certsData,
          asmData,
          reportsData,
          complaintsData,
          notifData,
        ] = await Promise.all([
          referrerApi.getJobs().catch(() => []),
          referrerApi.getApplications().catch(() => []),
          referrerApi.getCertificates().catch(() => []),
          referrerApi.getAssessments().catch(() => []),
          referrerApi.getInterviewReports().catch(() => []),
          commonApi.getMyComplaints().catch(() => []),
          notifPromise,
        ]);
        setJobs(Array.isArray(jobsData) ? jobsData : []);
        setApplications(Array.isArray(appsData) ? appsData : []);
        setCertificates(Array.isArray(certsData) ? certsData : []);
        setAssessments(Array.isArray(asmData) ? asmData : []);
        setAssessmentResults([]);
        setMockInterviews(Array.isArray(reportsData) ? reportsData : []);
        setPayments([]);
        setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
        setVerificationLogs([]);
        setAdminDashboard(null);
        setNotifications(Array.isArray(notifData) ? notifData : []);
      } else if (currentUser.role === ROLES.ADMIN) {
        const [
          dashboardData,
          vacanciesData,
          appsData,
          paymentsData,
          complaintsData,
          logsData,
          notifData,
        ] = await Promise.all([
          adminApi.getDashboard().catch(() => null),
          adminApi.getVacancies().catch(() => []),
          adminApi.getApplications().catch(() => []),
          adminApi.getPayments().catch(() => []),
          adminApi.getComplaints().catch(() => []),
          adminApi.getVerificationLogs().catch(() => []),
          notifPromise,
        ]);
        setAdminDashboard(dashboardData);
        setJobs(Array.isArray(vacanciesData) ? vacanciesData : []);
        setApplications(Array.isArray(appsData) ? appsData : []);
        setCertificates([]);
        setAssessments([]);
        setAssessmentResults([]);
        setMockInterviews([]);
        setPayments(Array.isArray(paymentsData) ? paymentsData : []);
        setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
        setVerificationLogs(Array.isArray(logsData) ? logsData : []);
        setNotifications(Array.isArray(notifData) ? notifData : []);
      }
    } finally {
      setDataLoading(false);
    }
  }, [isAuthenticated, currentUser?.role, currentUser?.id, clearDomainState]);

  useEffect(() => {
    refreshAppData();
  }, [refreshAppData]);

  // --- CANDIDATE OPERATIONS ---

  const applyForJob = async (jobId) => {
    try {
      const application = await candidateApi.applyForJob(jobId);
      setApplications((prev) => [application, ...prev]);
      const notifData = await commonApi.getNotifications().catch(() => null);
      if (notifData) setNotifications(notifData);
      return { success: true, message: 'Referral request submitted successfully!', application };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Unable to apply for this position.'),
      };
    }
  };

  const addCertificate = async (certData) => {
    try {
      const created = await candidateApi.addCertificate(certData);
      setCertificates((prev) => [created, ...prev]);
      const notifData = await commonApi.getNotifications().catch(() => null);
      if (notifData) setNotifications(notifData);
      return { success: true, certificate: created };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit certificate.'),
      };
    }
  };

  const updateCertificate = async (certId, certData) => {
    try {
      const updated = await candidateApi.updateCertificate(certId, certData);
      setCertificates((prev) =>
        prev.map((c) => (String(c.id) === String(updated.id) ? updated : c))
      );
      return { success: true, certificate: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update certificate.'),
      };
    }
  };

  const getAssessmentQuestions = async (assessmentId) => {
    try {
      const assessment = await candidateApi.getAssessmentQuestions(assessmentId);
      return { success: true, assessment };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load assessment questions.'),
      };
    }
  };

  const submitAssessmentResult = async (assessmentId, payload) => {
    try {
      const result = await candidateApi.submitAssessment(assessmentId, payload);
      setAssessmentResults((prev) => [result, ...prev]);
      const [appsData, notifData] = await Promise.all([
        candidateApi.getApplications().catch(() => null),
        commonApi.getNotifications().catch(() => null),
      ]);
      if (appsData) setApplications(appsData);
      if (notifData) setNotifications(notifData);
      return { success: true, result };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit technical assessment.'),
      };
    }
  };

  const getMockInterviewQuestions = async (jobId) => {
    try {
      const questions = await candidateApi.getMockInterviewQuestions(jobId);
      return { success: true, questions };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(
          err,
          'Mock interview requires a passed technical assessment first.'
        ),
      };
    }
  };

  const submitMockInterview = async (payload) => {
    try {
      const report = await candidateApi.submitMockInterview(payload);
      setMockInterviews((prev) => [report, ...prev]);
      const [appsData, notifData] = await Promise.all([
        candidateApi.getApplications().catch(() => null),
        commonApi.getNotifications().catch(() => null),
      ]);
      if (appsData) setApplications(appsData);
      if (notifData) setNotifications(notifData);
      return { success: true, report };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to evaluate mock interview.'),
      };
    }
  };

  const processSimulatedPayment = async (applicationId, paymentDetails) => {
    try {
      const payment = await candidateApi.processSimulatedPayment({
        applicationId,
        method: paymentDetails?.method || 'Credit Card (Simulated)',
        cardNumber: paymentDetails?.cardNumber || '',
      });
      setPayments((prev) => [payment, ...prev]);
      const [appsData, notifData] = await Promise.all([
        candidateApi.getApplications().catch(() => null),
        commonApi.getNotifications().catch(() => null),
      ]);
      if (appsData) setApplications(appsData);
      if (notifData) setNotifications(notifData);
      return { success: true, payment, transaction: payment };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Simulated payment could not be completed.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  // --- REFERRER OPERATIONS ---

  const createJob = async (jobData) => {
    try {
      const created = await referrerApi.createJob(jobData);
      setJobs((prev) => [created, ...prev]);
      return { success: true, job: created };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create job vacancy.'),
      };
    }
  };

  const updateJob = async (jobId, jobData) => {
    try {
      const updated = await referrerApi.updateJob(jobId, jobData);
      setJobs((prev) => prev.map((j) => (String(j.id) === String(updated.id) ? updated : j)));
      return { success: true, job: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update job vacancy.'),
      };
    }
  };

  const deleteJob = async (jobId) => {
    try {
      await referrerApi.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => String(j.id) !== String(jobId)));
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete job vacancy.'),
      };
    }
  };

  const toggleJobStatus = async (jobId) => {
    try {
      const updated = await referrerApi.toggleJobStatus(jobId);
      setJobs((prev) => prev.map((j) => (String(j.id) === String(updated.id) ? updated : j)));
      return { success: true, job: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to toggle job status.'),
      };
    }
  };

  const verifyCertificate = async (certId, status, notesOrVerifierInfo = '', maybeNotes = '') => {
    try {
      const notes =
        typeof notesOrVerifierInfo === 'string' && !maybeNotes
          ? notesOrVerifierInfo
          : maybeNotes || (typeof notesOrVerifierInfo === 'string' ? notesOrVerifierInfo : '');
      const updated = await referrerApi.verifyCertificate(certId, { status, notes });
      setCertificates((prev) =>
        prev.map((c) => (String(c.id) === String(updated.id) ? updated : c))
      );
      const appsData = await referrerApi.getApplications().catch(() => null);
      if (appsData) setApplications(appsData);
      return { success: true, certificate: updated };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to verify certificate.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const createAssessment = async (assessmentData) => {
    try {
      const created = await referrerApi.createAssessment(assessmentData);
      setAssessments((prev) => [created, ...prev]);
      return { success: true, assessment: created };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create assessment.'),
      };
    }
  };

  const updateAssessment = async (assessmentId, assessmentData) => {
    try {
      const updated = await referrerApi.updateAssessment(assessmentId, assessmentData);
      setAssessments((prev) =>
        prev.map((a) => (String(a.id) === String(updated.id) ? updated : a))
      );
      return { success: true, assessment: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update assessment.'),
      };
    }
  };

  const deleteAssessment = async (assessmentId) => {
    try {
      await referrerApi.deleteAssessment(assessmentId);
      setAssessments((prev) => prev.filter((a) => String(a.id) !== String(assessmentId)));
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete assessment.'),
      };
    }
  };

  const reviewInterviewSession = async (sessionId, reviewStatus, reviewNotes = '') => {
    try {
      const updated = await referrerApi.reviewInterviewSession(sessionId, {
        reviewStatus,
        reviewNotes,
      });
      setMockInterviews((prev) =>
        prev.map((r) => (String(r.sessionId) === String(updated.sessionId) ? updated : r))
      );
      return { success: true, report: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit interview review.'),
      };
    }
  };

  const decideReferralRequest = async (applicationId, decision, reason = '', feedback = '') => {
    try {
      const normalizedDecision =
        decision === 'Approve' || decision === 'Approved' ? 'Approved' : 'Rejected';
      const payload =
        normalizedDecision === 'Approved'
          ? { decision: normalizedDecision, feedback: feedback || reason }
          : { decision: normalizedDecision, reason: reason || feedback };
      const updated = await referrerApi.decideReferral(applicationId, payload);
      setApplications((prev) =>
        prev.map((a) => (String(a.id) === String(updated.id) ? updated : a))
      );
      return { success: true, application: updated };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to process referral decision.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const markReferralSubmitted = async (applicationId, internalReferenceCode) => {
    try {
      const payload =
        typeof internalReferenceCode === 'string' && internalReferenceCode.trim()
          ? { internalReferenceCode: internalReferenceCode.trim() }
          : {};
      const updated = await referrerApi.markReferralSubmitted(applicationId, payload);
      setApplications((prev) =>
        prev.map((a) => (String(a.id) === String(updated.id) ? updated : a))
      );
      return { success: true, application: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to mark referral as submitted.'),
      };
    }
  };

  // --- ADMIN & SUPPORT OPERATIONS ---

  const adminToggleVacancyStatus = async (jobId, newStatus) => {
    try {
      const updated = await adminApi.updateVacancyStatus(jobId, newStatus);
      setJobs((prev) => prev.map((j) => (String(j.id) === String(updated.id) ? updated : j)));
      return { success: true, job: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update vacancy status.'),
      };
    }
  };

  const adminRemoveVacancy = async (jobId, reason) => {
    try {
      await adminApi.removeVacancy(jobId, reason || 'Removed by Admin moderation.');
      setJobs((prev) => prev.filter((j) => String(j.id) !== String(jobId)));
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to remove vacancy.'),
      };
    }
  };

  const addVerificationLog = async () => {
    try {
      const logsData = await adminApi.getVerificationLogs();
      setVerificationLogs(Array.isArray(logsData) ? logsData : []);
      return { success: true };
    } catch {
      return { success: false };
    }
  };

  const submitComplaint = async (complaintData) => {
    try {
      const created = await commonApi.submitComplaint(complaintData);
      setComplaints((prev) => [created, ...prev]);
      return { success: true, complaint: created };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit complaint.'),
      };
    }
  };

  const updateComplaintStatus = async (complaintId, newStatus, adminNotes) => {
    try {
      const updated = await adminApi.updateComplaintStatus(complaintId, {
        status: newStatus,
        adminNotes,
      });
      setComplaints((prev) =>
        prev.map((c) => (String(c.id) === String(updated.id) ? updated : c))
      );
      return { success: true, complaint: updated };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update complaint status.'),
      };
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      const updated = await commonApi.markNotificationRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (String(n.id) === String(updated.id) ? updated : n))
      );
    } catch {
      // Ignore notification mark read failures silently
    }
  };

  const clearAllNotifications = async () => {
    try {
      await commonApi.clearNotifications();
      setNotifications([]);
    } catch {
      // Ignore silently
    }
  };

  const value = {
    jobs,
    applications,
    certificates,
    assessments,
    assessmentResults,
    mockInterviews,
    payments,
    complaints,
    verificationLogs,
    notifications,
    adminDashboard,
    dataLoading,
    refreshAppData,
    applyForJob,
    addCertificate,
    updateCertificate,
    getAssessmentQuestions,
    submitAssessmentResult,
    getMockInterviewQuestions,
    submitMockInterview,
    processSimulatedPayment,
    createJob,
    updateJob,
    deleteJob,
    toggleJobStatus,
    verifyCertificate,
    createAssessment,
    updateAssessment,
    deleteAssessment,
    reviewInterviewSession,
    decideReferralRequest,
    markReferralSubmitted,
    adminToggleVacancyStatus,
    adminRemoveVacancy,
    addVerificationLog,
    submitComplaint,
    updateComplaintStatus,
    markNotificationRead,
    clearAllNotifications,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
