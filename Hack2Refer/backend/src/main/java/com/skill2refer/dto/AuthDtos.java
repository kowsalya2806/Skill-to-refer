package com.skill2refer.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public class AuthDtos {

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class RegisterRequest {
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150)
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        private String password;

        private String role; // "candidate" or "referrer" only

        // Candidate fields
        private String title;
        private List<String> skills;
        private String education;
        private Integer experienceYears;

        // Referrer fields
        private String referrerCategory;
        private String company;
        private String designation;
        private String proofName;
        private Long proofFileId;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public List<String> getSkills() { return skills; }
        public void setSkills(List<String> skills) { this.skills = skills; }
        public String getEducation() { return education; }
        public void setEducation(String education) { this.education = education; }
        public Integer getExperienceYears() { return experienceYears; }
        public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }
        public String getReferrerCategory() { return referrerCategory; }
        public void setReferrerCategory(String referrerCategory) { this.referrerCategory = referrerCategory; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public String getDesignation() { return designation; }
        public void setDesignation(String designation) { this.designation = designation; }
        public String getProofName() { return proofName; }
        public void setProofName(String proofName) { this.proofName = proofName; }
        public Long getProofFileId() { return proofFileId; }
        public void setProofFileId(Long proofFileId) { this.proofFileId = proofFileId; }
    }

    public static class AuthResponse {
        private String token;
        private UserDto user;

        public AuthResponse() {}
        public AuthResponse(String token, UserDto user) {
            this.token = token;
            this.user = user;
        }
        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public UserDto getUser() { return user; }
        public void setUser(UserDto user) { this.user = user; }
    }

    public static class UserDto {
        private Long id;
        private String name;
        private String email;
        private String role;
        private String status;
        private String avatar;
        private String bio;

        // Candidate details
        private String title;
        private String education;
        private Integer experienceYears;
        private List<String> skills;
        private String resumeName;
        private Long resumeFileId;
        private String resumeUrl;

        // Referrer details
        private String referrerCategory;
        private String company;
        private String designation;
        private String verificationStatus;
        private String verificationReason;
        private LocalDateTime verifiedAt;
        private String verifiedBy;
        private String proofName;
        private Long proofFileId;
        private String proofUrl;

        private String deactivationReason;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getEducation() { return education; }
        public void setEducation(String education) { this.education = education; }
        public Integer getExperienceYears() { return experienceYears; }
        public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }
        public List<String> getSkills() { return skills; }
        public void setSkills(List<String> skills) { this.skills = skills; }
        public String getResumeName() { return resumeName; }
        public void setResumeName(String resumeName) { this.resumeName = resumeName; }
        public Long getResumeFileId() { return resumeFileId; }
        public void setResumeFileId(Long resumeFileId) { this.resumeFileId = resumeFileId; }
        public String getResumeUrl() { return resumeUrl; }
        public void setResumeUrl(String resumeUrl) { this.resumeUrl = resumeUrl; }
        public String getReferrerCategory() { return referrerCategory; }
        public void setReferrerCategory(String referrerCategory) { this.referrerCategory = referrerCategory; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public String getDesignation() { return designation; }
        public void setDesignation(String designation) { this.designation = designation; }
        public String getVerificationStatus() { return verificationStatus; }
        public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
        public String getVerificationReason() { return verificationReason; }
        public void setVerificationReason(String verificationReason) { this.verificationReason = verificationReason; }
        public LocalDateTime getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
        public String getVerifiedBy() { return verifiedBy; }
        public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }
        public String getProofName() { return proofName; }
        public void setProofName(String proofName) { this.proofName = proofName; }
        public Long getProofFileId() { return proofFileId; }
        public void setProofFileId(Long proofFileId) { this.proofFileId = proofFileId; }
        public String getProofUrl() { return proofUrl; }
        public void setProofUrl(String proofUrl) { this.proofUrl = proofUrl; }
        public String getDeactivationReason() { return deactivationReason; }
        public void setDeactivationReason(String deactivationReason) { this.deactivationReason = deactivationReason; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class UpdateProfileRequest {
        private String name;
        private String avatar;
        private String bio;

        // Candidate fields
        private String title;
        private String education;
        private Integer experienceYears;
        private List<String> skills;
        private String resumeName;
        private Long resumeFileId;

        // Referrer fields
        private String company;
        private String designation;
        private String proofName;
        private Long proofFileId;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getEducation() { return education; }
        public void setEducation(String education) { this.education = education; }
        public Integer getExperienceYears() { return experienceYears; }
        public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }
        public List<String> getSkills() { return skills; }
        public void setSkills(List<String> skills) { this.skills = skills; }
        public String getResumeName() { return resumeName; }
        public void setResumeName(String resumeName) { this.resumeName = resumeName; }
        public Long getResumeFileId() { return resumeFileId; }
        public void setResumeFileId(Long resumeFileId) { this.resumeFileId = resumeFileId; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public String getDesignation() { return designation; }
        public void setDesignation(String designation) { this.designation = designation; }
        public String getProofName() { return proofName; }
        public void setProofName(String proofName) { this.proofName = proofName; }
        public Long getProofFileId() { return proofFileId; }
        public void setProofFileId(Long proofFileId) { this.proofFileId = proofFileId; }
    }

    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;

        @NotBlank(message = "New password is required")
        @Size(min = 6, max = 100, message = "New password must be at least 6 characters")
        private String newPassword;

        public String getCurrentPassword() { return currentPassword; }
        public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }

    public static class ForgotPasswordRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
    }
}
