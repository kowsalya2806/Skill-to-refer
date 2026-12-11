package com.skill2refer.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AdminDtos {

    public static class UserStatusUpdateRequest {
        private String reason;
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class ReferrerVerificationRequest {
        @NotBlank(message = "Verification status is required")
        private String status;
        private String reason;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class ReferrerVerificationLogDto {
        private Long id;
        private Long referrerId;
        private String referrerName;
        private String company;
        private String action;
        private String reason;
        private String adminName;
        private LocalDateTime date;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getReferrerId() { return referrerId; }
        public void setReferrerId(Long referrerId) { this.referrerId = referrerId; }
        public String getReferrerName() { return referrerName; }
        public void setReferrerName(String referrerName) { this.referrerName = referrerName; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public String getAdminName() { return adminName; }
        public void setAdminName(String adminName) { this.adminName = adminName; }
        public LocalDateTime getDate() { return date; }
        public void setDate(LocalDateTime date) { this.date = date; }
    }

    public static class JobStatusUpdateRequest {
        @NotBlank(message = "Status is required")
        private String status;
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class JobRemoveRequest {
        @NotBlank(message = "Removal reason is required")
        private String reason;
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class AdminDashboardDto {
        private long totalUsers;
        private long totalCandidates;
        private long totalReferrers;
        private long verifiedReferrers;
        private long pendingReferrers;
        private long rejectedRevokedReferrers;
        private long totalJobs;
        private long activeJobs;
        private long totalApplications;
        private long pendingReferralRequests;
        private long completedReferrals;
        private long successfulPaymentsCount;
        private BigDecimal totalSimulatedRevenue;
        private long openComplaintsCount;
        private long totalComplaintsCount;

        public long getTotalUsers() { return totalUsers; }
        public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
        public long getTotalCandidates() { return totalCandidates; }
        public void setTotalCandidates(long totalCandidates) { this.totalCandidates = totalCandidates; }
        public long getTotalReferrers() { return totalReferrers; }
        public void setTotalReferrers(long totalReferrers) { this.totalReferrers = totalReferrers; }
        public long getVerifiedReferrers() { return verifiedReferrers; }
        public void setVerifiedReferrers(long verifiedReferrers) { this.verifiedReferrers = verifiedReferrers; }
        public long getPendingReferrers() { return pendingReferrers; }
        public void setPendingReferrers(long pendingReferrers) { this.pendingReferrers = pendingReferrers; }
        public long getRejectedRevokedReferrers() { return rejectedRevokedReferrers; }
        public void setRejectedRevokedReferrers(long rejectedRevokedReferrers) { this.rejectedRevokedReferrers = rejectedRevokedReferrers; }
        public long getTotalJobs() { return totalJobs; }
        public void setTotalJobs(long totalJobs) { this.totalJobs = totalJobs; }
        public long getActiveJobs() { return activeJobs; }
        public void setActiveJobs(long activeJobs) { this.activeJobs = activeJobs; }
        public long getTotalApplications() { return totalApplications; }
        public void setTotalApplications(long totalApplications) { this.totalApplications = totalApplications; }
        public long getPendingReferralRequests() { return pendingReferralRequests; }
        public void setPendingReferralRequests(long pendingReferralRequests) { this.pendingReferralRequests = pendingReferralRequests; }
        public long getCompletedReferrals() { return completedReferrals; }
        public void setCompletedReferrals(long completedReferrals) { this.completedReferrals = completedReferrals; }
        public long getSuccessfulPaymentsCount() { return successfulPaymentsCount; }
        public void setSuccessfulPaymentsCount(long successfulPaymentsCount) { this.successfulPaymentsCount = successfulPaymentsCount; }
        public BigDecimal getTotalSimulatedRevenue() { return totalSimulatedRevenue; }
        public void setTotalSimulatedRevenue(BigDecimal totalSimulatedRevenue) { this.totalSimulatedRevenue = totalSimulatedRevenue; }
        public long getOpenComplaintsCount() { return openComplaintsCount; }
        public void setOpenComplaintsCount(long openComplaintsCount) { this.openComplaintsCount = openComplaintsCount; }
        public long getTotalComplaintsCount() { return totalComplaintsCount; }
        public void setTotalComplaintsCount(long totalComplaintsCount) { this.totalComplaintsCount = totalComplaintsCount; }
    }
}
