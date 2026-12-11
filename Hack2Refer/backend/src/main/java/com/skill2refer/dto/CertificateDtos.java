package com.skill2refer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class CertificateDtos {

    public static class CertificateRequest {
        @NotBlank(message = "Certificate name is required")
        private String name;

        @NotBlank(message = "Issuing organization is required")
        private String issuer;

        @NotNull(message = "Issue date is required")
        private LocalDate issueDate;

        @NotBlank(message = "Certificate ID is required")
        private String certificateId;

        @NotBlank(message = "Verification URL is required")
        private String verificationUrl;

        private String fileName;
        private String fileType;
        private Long fileId;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getIssuer() { return issuer; }
        public void setIssuer(String issuer) { this.issuer = issuer; }
        public LocalDate getIssueDate() { return issueDate; }
        public void setIssueDate(LocalDate issueDate) { this.issueDate = issueDate; }
        public String getCertificateId() { return certificateId; }
        public void setCertificateId(String certificateId) { this.certificateId = certificateId; }
        public String getVerificationUrl() { return verificationUrl; }
        public void setVerificationUrl(String verificationUrl) { this.verificationUrl = verificationUrl; }
        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }
        public String getFileType() { return fileType; }
        public void setFileType(String fileType) { this.fileType = fileType; }
        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
    }

    public static class CertificateVerifyRequest {
        @NotBlank(message = "Status is required")
        private String status;
        private String notes;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class CertificateDto {
        private Long id;
        private Long candidateId;
        private String candidateName;
        private String name;
        private String issuer;
        private LocalDate issueDate;
        private String certificateId;
        private String verificationUrl;
        private String fileName;
        private String fileType;
        private Long fileId;
        private String fileUrl;
        private String status;
        private String verifiedBy;
        private LocalDateTime verifiedAt;
        private String notes;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
        public String getCandidateName() { return candidateName; }
        public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getIssuer() { return issuer; }
        public void setIssuer(String issuer) { this.issuer = issuer; }
        public LocalDate getIssueDate() { return issueDate; }
        public void setIssueDate(LocalDate issueDate) { this.issueDate = issueDate; }
        public String getCertificateId() { return certificateId; }
        public void setCertificateId(String certificateId) { this.certificateId = certificateId; }
        public String getVerificationUrl() { return verificationUrl; }
        public void setVerificationUrl(String verificationUrl) { this.verificationUrl = verificationUrl; }
        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }
        public String getFileType() { return fileType; }
        public void setFileType(String fileType) { this.fileType = fileType; }
        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
        public String getFileUrl() { return fileUrl; }
        public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getVerifiedBy() { return verifiedBy; }
        public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }
        public LocalDateTime getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
