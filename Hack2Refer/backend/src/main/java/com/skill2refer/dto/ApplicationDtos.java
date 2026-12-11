package com.skill2refer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ApplicationDtos {

    public static class ApplyJobRequest {
        @NotNull(message = "Job ID is required")
        private Long jobId;

        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
    }

    public static class ReferralDecisionRequest {
        @NotBlank(message = "Decision is required (Approved or Rejected)")
        private String decision;
        private String reason;
        private String feedback;

        public String getDecision() { return decision; }
        public void setDecision(String decision) { this.decision = decision; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public String getFeedback() { return feedback; }
        public void setFeedback(String feedback) { this.feedback = feedback; }
    }

    public static class ReferralSubmitRequest {
        private String internalReferenceCode;

        public String getInternalReferenceCode() { return internalReferenceCode; }
        public void setInternalReferenceCode(String internalReferenceCode) { this.internalReferenceCode = internalReferenceCode; }
    }

    public static class TimelineEventDto {
        private String status;
        private LocalDateTime date;
        private String description;
        private boolean completed;
        private boolean active;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public LocalDateTime getDate() { return date; }
        public void setDate(LocalDateTime date) { this.date = date; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isCompleted() { return completed; }
        public void setCompleted(boolean completed) { this.completed = completed; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class ApplicationDto {
        private Long id;
        private Long jobId;
        private String jobTitle;
        private String company;
        private Long candidateId;
        private String candidateName;
        private String candidateEmail;
        private String candidateTitle;
        private List<String> candidateSkills;
        private String candidateResumeName;
        private Long candidateResumeFileId;
        private Long referrerId;
        private String referrerName;
        private String referrerCompany;
        private BigDecimal referralFee;
        private LocalDateTime applicationDate;
        private String status;
        private String certificateStatus;
        private String assessmentStatus;
        private BigDecimal assessmentScore;
        private LocalDateTime assessmentDate;
        private String interviewStatus;
        private BigDecimal interviewScore;
        private LocalDateTime interviewDate;
        private String paymentStatus;
        private LocalDateTime paymentDate;
        private LocalDateTime referralSubmittedDate;
        private String internalReferenceCode;
        private String feedback;
        private String rejectionReason;
        private List<TimelineEventDto> timeline;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
        public String getJobTitle() { return jobTitle; }
        public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
        public String getCandidateName() { return candidateName; }
        public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
        public String getCandidateEmail() { return candidateEmail; }
        public void setCandidateEmail(String candidateEmail) { this.candidateEmail = candidateEmail; }
        public String getCandidateTitle() { return candidateTitle; }
        public void setCandidateTitle(String candidateTitle) { this.candidateTitle = candidateTitle; }
        public List<String> getCandidateSkills() { return candidateSkills; }
        public void setCandidateSkills(List<String> candidateSkills) { this.candidateSkills = candidateSkills; }
        public String getCandidateResumeName() { return candidateResumeName; }
        public void setCandidateResumeName(String candidateResumeName) { this.candidateResumeName = candidateResumeName; }
        public Long getCandidateResumeFileId() { return candidateResumeFileId; }
        public void setCandidateResumeFileId(Long candidateResumeFileId) { this.candidateResumeFileId = candidateResumeFileId; }
        public Long getReferrerId() { return referrerId; }
        public void setReferrerId(Long referrerId) { this.referrerId = referrerId; }
        public String getReferrerName() { return referrerName; }
        public void setReferrerName(String referrerName) { this.referrerName = referrerName; }
        public String getReferrerCompany() { return referrerCompany; }
        public void setReferrerCompany(String referrerCompany) { this.referrerCompany = referrerCompany; }
        public BigDecimal getReferralFee() { return referralFee; }
        public void setReferralFee(BigDecimal referralFee) { this.referralFee = referralFee; }
        public LocalDateTime getApplicationDate() { return applicationDate; }
        public void setApplicationDate(LocalDateTime applicationDate) { this.applicationDate = applicationDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getCertificateStatus() { return certificateStatus; }
        public void setCertificateStatus(String certificateStatus) { this.certificateStatus = certificateStatus; }
        public String getAssessmentStatus() { return assessmentStatus; }
        public void setAssessmentStatus(String assessmentStatus) { this.assessmentStatus = assessmentStatus; }
        public BigDecimal getAssessmentScore() { return assessmentScore; }
        public void setAssessmentScore(BigDecimal assessmentScore) { this.assessmentScore = assessmentScore; }
        public LocalDateTime getAssessmentDate() { return assessmentDate; }
        public void setAssessmentDate(LocalDateTime assessmentDate) { this.assessmentDate = assessmentDate; }
        public String getInterviewStatus() { return interviewStatus; }
        public void setInterviewStatus(String interviewStatus) { this.interviewStatus = interviewStatus; }
        public BigDecimal getInterviewScore() { return interviewScore; }
        public void setInterviewScore(BigDecimal interviewScore) { this.interviewScore = interviewScore; }
        public LocalDateTime getInterviewDate() { return interviewDate; }
        public void setInterviewDate(LocalDateTime interviewDate) { this.interviewDate = interviewDate; }
        public String getPaymentStatus() { return paymentStatus; }
        public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
        public LocalDateTime getPaymentDate() { return paymentDate; }
        public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }
        public LocalDateTime getReferralSubmittedDate() { return referralSubmittedDate; }
        public void setReferralSubmittedDate(LocalDateTime referralSubmittedDate) { this.referralSubmittedDate = referralSubmittedDate; }
        public String getInternalReferenceCode() { return internalReferenceCode; }
        public void setInternalReferenceCode(String internalReferenceCode) { this.internalReferenceCode = internalReferenceCode; }
        public String getFeedback() { return feedback; }
        public void setFeedback(String feedback) { this.feedback = feedback; }
        public String getRejectionReason() { return rejectionReason; }
        public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
        public List<TimelineEventDto> getTimeline() { return timeline; }
        public void setTimeline(List<TimelineEventDto> timeline) { this.timeline = timeline; }
    }
}
