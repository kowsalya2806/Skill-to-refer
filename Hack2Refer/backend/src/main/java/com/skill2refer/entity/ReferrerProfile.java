package com.skill2refer.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "referrer_profiles",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_referrer_profiles_user_id", columnNames = "user_id")
    },
    indexes = {
        @Index(name = "idx_referrer_verification_status", columnList = "verification_status"),
        @Index(name = "idx_referrer_company", columnList = "company_name")
    }
)
public class ReferrerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_referrer_profiles_user"))
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "referrer_category", nullable = false, length = 40)
    private ReferrerCategory referrerCategory = ReferrerCategory.COMPANY_EMPLOYEE;

    @Column(name = "company_name", nullable = false, length = 150)
    private String companyName;

    @Column(nullable = false, length = 150)
    private String designation;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, length = 40)
    private VerificationStatus verificationStatus = VerificationStatus.PENDING_VERIFICATION;

    @Column(name = "verification_reason", columnDefinition = "TEXT")
    private String verificationReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by_user_id", foreignKey = @ForeignKey(name = "fk_referrer_profiles_verified_by"))
    private User verifiedBy;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "proof_file_name", nullable = false, length = 255)
    private String proofFileName;

    @Column(name = "proof_file_url", length = 500)
    private String proofFileUrl;

    @Column(name = "proof_file_type", length = 100)
    private String proofFileType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proof_file_id", foreignKey = @ForeignKey(name = "fk_referrer_profiles_proof_file"))
    private StoredFile proofFile;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public ReferrerProfile() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
        if (verificationStatus == null) verificationStatus = VerificationStatus.PENDING_VERIFICATION;
        if (referrerCategory == null) referrerCategory = ReferrerCategory.COMPANY_EMPLOYEE;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public ReferrerCategory getReferrerCategory() { return referrerCategory; }
    public void setReferrerCategory(ReferrerCategory referrerCategory) { this.referrerCategory = referrerCategory; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public String getVerificationReason() { return verificationReason; }
    public void setVerificationReason(String verificationReason) { this.verificationReason = verificationReason; }

    public User getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(User verifiedBy) { this.verifiedBy = verifiedBy; }

    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }

    public String getProofFileName() { return proofFileName; }
    public void setProofFileName(String proofFileName) { this.proofFileName = proofFileName; }

    public String getProofFileUrl() { return proofFileUrl; }
    public void setProofFileUrl(String proofFileUrl) { this.proofFileUrl = proofFileUrl; }

    public String getProofFileType() { return proofFileType; }
    public void setProofFileType(String proofFileType) { this.proofFileType = proofFileType; }

    public StoredFile getProofFile() { return proofFile; }
    public void setProofFile(StoredFile proofFile) { this.proofFile = proofFile; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
