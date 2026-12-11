package com.skill2refer.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "referrer_verification_logs",
    indexes = {
        @Index(name = "idx_verif_logs_profile_date", columnList = "referrer_profile_id, created_at")
    }
)
public class ReferrerVerificationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "referrer_profile_id", nullable = false, foreignKey = @ForeignKey(name = "fk_verif_logs_profile"))
    private ReferrerProfile referrerProfile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private VerificationStatus action;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "performed_by_user_id", foreignKey = @ForeignKey(name = "fk_verif_logs_performer"))
    private User performedBy;

    @Column(name = "performed_by_name", nullable = false, length = 150)
    private String performedByName;

    @Column(name = "proof_snapshot_name", length = 255)
    private String proofSnapshotName;

    @Column(name = "proof_snapshot_url", length = 500)
    private String proofSnapshotUrl;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public ReferrerVerificationLog() {
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ReferrerProfile getReferrerProfile() { return referrerProfile; }
    public void setReferrerProfile(ReferrerProfile referrerProfile) { this.referrerProfile = referrerProfile; }

    public VerificationStatus getAction() { return action; }
    public void setAction(VerificationStatus action) { this.action = action; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public User getPerformedBy() { return performedBy; }
    public void setPerformedBy(User performedBy) { this.performedBy = performedBy; }

    public String getPerformedByName() { return performedByName; }
    public void setPerformedByName(String performedByName) { this.performedByName = performedByName; }

    public String getProofSnapshotName() { return proofSnapshotName; }
    public void setProofSnapshotName(String proofSnapshotName) { this.proofSnapshotName = proofSnapshotName; }

    public String getProofSnapshotUrl() { return proofSnapshotUrl; }
    public void setProofSnapshotUrl(String proofSnapshotUrl) { this.proofSnapshotUrl = proofSnapshotUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
