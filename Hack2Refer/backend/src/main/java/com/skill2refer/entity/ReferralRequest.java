package com.skill2refer.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "referral_requests",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_referral_request_application", columnNames = "application_id")
    }
)
public class ReferralRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, foreignKey = @ForeignKey(name = "fk_referral_req_application"))
    private JobApplication application;

    @Column(name = "referral_fee_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal referralFeeAmount = new BigDecimal("100.00");

    @Enumerated(EnumType.STRING)
    @Column(name = "decision_status", nullable = false, length = 20)
    private ReferralDecisionStatus decisionStatus = ReferralDecisionStatus.PENDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "decided_by_user_id", foreignKey = @ForeignKey(name = "fk_referral_req_decided_by"))
    private User decidedBy;

    @Column(name = "decided_at")
    private LocalDateTime decidedAt;

    @Column(name = "referrer_feedback", columnDefinition = "TEXT")
    private String referrerFeedback;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20)
    private PaymentEligibilityStatus paymentStatus = PaymentEligibilityStatus.NOT_ELIGIBLE;

    @Column(name = "internal_portal_submitted", nullable = false)
    private Boolean internalPortalSubmitted = false;

    @Column(name = "internal_reference_code", length = 100)
    private String internalReferenceCode;

    @Column(name = "submitted_to_portal_at")
    private LocalDateTime submittedToPortalAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public ReferralRequest() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
        if (decisionStatus == null) decisionStatus = ReferralDecisionStatus.PENDING;
        if (paymentStatus == null) paymentStatus = PaymentEligibilityStatus.NOT_ELIGIBLE;
        if (internalPortalSubmitted == null) internalPortalSubmitted = false;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public JobApplication getApplication() { return application; }
    public void setApplication(JobApplication application) { this.application = application; }

    public BigDecimal getReferralFeeAmount() { return referralFeeAmount; }
    public void setReferralFeeAmount(BigDecimal referralFeeAmount) { this.referralFeeAmount = referralFeeAmount; }

    public ReferralDecisionStatus getDecisionStatus() { return decisionStatus; }
    public void setDecisionStatus(ReferralDecisionStatus decisionStatus) { this.decisionStatus = decisionStatus; }

    public User getDecidedBy() { return decidedBy; }
    public void setDecidedBy(User decidedBy) { this.decidedBy = decidedBy; }

    public LocalDateTime getDecidedAt() { return decidedAt; }
    public void setDecidedAt(LocalDateTime decidedAt) { this.decidedAt = decidedAt; }

    public String getReferrerFeedback() { return referrerFeedback; }
    public void setReferrerFeedback(String referrerFeedback) { this.referrerFeedback = referrerFeedback; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public PaymentEligibilityStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentEligibilityStatus paymentStatus) { this.paymentStatus = paymentStatus; }

    public Boolean getInternalPortalSubmitted() { return internalPortalSubmitted; }
    public void setInternalPortalSubmitted(Boolean internalPortalSubmitted) { this.internalPortalSubmitted = internalPortalSubmitted; }

    public String getInternalReferenceCode() { return internalReferenceCode; }
    public void setInternalReferenceCode(String internalReferenceCode) { this.internalReferenceCode = internalReferenceCode; }

    public LocalDateTime getSubmittedToPortalAt() { return submittedToPortalAt; }
    public void setSubmittedToPortalAt(LocalDateTime submittedToPortalAt) { this.submittedToPortalAt = submittedToPortalAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
