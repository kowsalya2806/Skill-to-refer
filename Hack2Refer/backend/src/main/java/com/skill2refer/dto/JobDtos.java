package com.skill2refer.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class JobDtos {

    public static class JobRequest {
        @NotBlank(message = "Job title is required")
        private String title;

        @NotBlank(message = "Company name is required")
        private String company;

        private String location;
        private String workplace;
        private String type;
        private String experienceLevel;
        private String experienceRequirements;

        @NotBlank(message = "Salary range is required")
        private String salary;

        @NotBlank(message = "Job description is required")
        private String description;

        private List<String> requiredSkills;
        private List<String> qualifications;
        private List<String> requiredCertificates;
        private Long assessmentId;
        private String interviewCriteria;

        @DecimalMin(value = "0.00", message = "Referral fee cannot be negative")
        private BigDecimal referralFee;

        @Min(value = 1, message = "Openings count must be at least 1")
        private Integer openingsCount;

        private String status;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public String getWorkplace() { return workplace; }
        public void setWorkplace(String workplace) { this.workplace = workplace; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getExperienceLevel() { return experienceLevel; }
        public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }
        public String getExperienceRequirements() { return experienceRequirements; }
        public void setExperienceRequirements(String experienceRequirements) { this.experienceRequirements = experienceRequirements; }
        public String getSalary() { return salary; }
        public void setSalary(String salary) { this.salary = salary; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public List<String> getRequiredSkills() { return requiredSkills; }
        public void setRequiredSkills(List<String> requiredSkills) { this.requiredSkills = requiredSkills; }
        public List<String> getQualifications() { return qualifications; }
        public void setQualifications(List<String> qualifications) { this.qualifications = qualifications; }
        public List<String> getRequiredCertificates() { return requiredCertificates; }
        public void setRequiredCertificates(List<String> requiredCertificates) { this.requiredCertificates = requiredCertificates; }
        public Long getAssessmentId() { return assessmentId; }
        public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }
        public String getInterviewCriteria() { return interviewCriteria; }
        public void setInterviewCriteria(String interviewCriteria) { this.interviewCriteria = interviewCriteria; }
        public BigDecimal getReferralFee() { return referralFee; }
        public void setReferralFee(BigDecimal referralFee) { this.referralFee = referralFee; }
        public Integer getOpeningsCount() { return openingsCount; }
        public void setOpeningsCount(Integer openingsCount) { this.openingsCount = openingsCount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class JobDto {
        private Long id;
        private String title;
        private String company;
        private Long referrerId;
        private String referrerName;
        private String referrerCompany;
        private String referrerDesignation;
        private String location;
        private String type;
        private String workplace;
        private String experienceLevel;
        private String experienceRequirements;
        private String salary;
        private String description;
        private List<String> requiredSkills;
        private List<String> qualifications;
        private List<String> requiredCertificates;
        private Long assessmentId;
        private String assessmentName;
        private String interviewCriteria;
        private BigDecimal referralFee;
        private Integer openingsCount;
        private String status;
        private long applicantsCount;
        private String removalReason;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public Long getReferrerId() { return referrerId; }
        public void setReferrerId(Long referrerId) { this.referrerId = referrerId; }
        public String getReferrerName() { return referrerName; }
        public void setReferrerName(String referrerName) { this.referrerName = referrerName; }
        public String getReferrerCompany() { return referrerCompany; }
        public void setReferrerCompany(String referrerCompany) { this.referrerCompany = referrerCompany; }
        public String getReferrerDesignation() { return referrerDesignation; }
        public void setReferrerDesignation(String referrerDesignation) { this.referrerDesignation = referrerDesignation; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getWorkplace() { return workplace; }
        public void setWorkplace(String workplace) { this.workplace = workplace; }
        public String getExperienceLevel() { return experienceLevel; }
        public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }
        public String getExperienceRequirements() { return experienceRequirements; }
        public void setExperienceRequirements(String experienceRequirements) { this.experienceRequirements = experienceRequirements; }
        public String getSalary() { return salary; }
        public void setSalary(String salary) { this.salary = salary; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public List<String> getRequiredSkills() { return requiredSkills; }
        public void setRequiredSkills(List<String> requiredSkills) { this.requiredSkills = requiredSkills; }
        public List<String> getQualifications() { return qualifications; }
        public void setQualifications(List<String> qualifications) { this.qualifications = qualifications; }
        public List<String> getRequiredCertificates() { return requiredCertificates; }
        public void setRequiredCertificates(List<String> requiredCertificates) { this.requiredCertificates = requiredCertificates; }
        public Long getAssessmentId() { return assessmentId; }
        public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }
        public String getAssessmentName() { return assessmentName; }
        public void setAssessmentName(String assessmentName) { this.assessmentName = assessmentName; }
        public String getInterviewCriteria() { return interviewCriteria; }
        public void setInterviewCriteria(String interviewCriteria) { this.interviewCriteria = interviewCriteria; }
        public BigDecimal getReferralFee() { return referralFee; }
        public void setReferralFee(BigDecimal referralFee) { this.referralFee = referralFee; }
        public Integer getOpeningsCount() { return openingsCount; }
        public void setOpeningsCount(Integer openingsCount) { this.openingsCount = openingsCount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public long getApplicantsCount() { return applicantsCount; }
        public void setApplicantsCount(long applicantsCount) { this.applicantsCount = applicantsCount; }
        public String getRemovalReason() { return removalReason; }
        public void setRemovalReason(String removalReason) { this.removalReason = removalReason; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
