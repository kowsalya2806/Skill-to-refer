package com.skill2refer.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "job_applications",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_application_job_candidate", columnNames = {"job_id", "candidate_id"})
    },
    indexes = {
        @Index(name = "idx_app_candidate_status", columnList = "candidate_id, current_status"),
        @Index(name = "idx_app_referrer_status", columnList = "referrer_id, current_status")
    }
)
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, foreignKey = @ForeignKey(name = "fk_app_job"))
    private Job job;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false, foreignKey = @ForeignKey(name = "fk_app_candidate"))
    private User candidate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "referrer_id", nullable = false, foreignKey = @ForeignKey(name = "fk_app_referrer"))
    private User referrer;

    @Enumerated(EnumType.STRING)
    @Column(name = "current_status", nullable = false, length = 40)
    private ApplicationStatus currentStatus = ApplicationStatus.REFERRAL_REQUESTED;

    @Enumerated(EnumType.STRING)
    @Column(name = "certificate_status", nullable = false, length = 40)
    private CertificateSummaryStatus certificateStatus = CertificateSummaryStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "assessment_status", nullable = false, length = 20)
    private AssessmentStatus assessmentStatus = AssessmentStatus.PENDING;

    @Column(name = "assessment_score", precision = 5, scale = 2)
    private BigDecimal assessmentScore;

    @Column(name = "assessment_completed_at")
    private LocalDateTime assessmentCompletedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "interview_status", nullable = false, length = 20)
    private InterviewStatus interviewStatus = InterviewStatus.PENDING;

    @Column(name = "interview_score", precision = 5, scale = 2)
    private BigDecimal interviewScore;

    @Column(name = "interview_completed_at")
    private LocalDateTime interviewCompletedAt;

    @OneToOne(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    private ReferralRequest referralRequest;

    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("changedAt ASC, id ASC")
    private List<ApplicationStatusHistory> statusHistory = new ArrayList<>();

    @Column(name = "applied_at", nullable = false, updatable = false)
    private LocalDateTime appliedAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public JobApplication() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (appliedAt == null) appliedAt = now;
        if (updatedAt == null) updatedAt = now;
        if (currentStatus == null) currentStatus = ApplicationStatus.REFERRAL_REQUESTED;
        if (certificateStatus == null) certificateStatus = CertificateSummaryStatus.PENDING;
        if (assessmentStatus == null) assessmentStatus = AssessmentStatus.PENDING;
        if (interviewStatus == null) interviewStatus = InterviewStatus.PENDING;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public User getCandidate() { return candidate; }
    public void setCandidate(User candidate) { this.candidate = candidate; }

    public User getReferrer() { return referrer; }
    public void setReferrer(User referrer) { this.referrer = referrer; }

    public ApplicationStatus getCurrentStatus() { return currentStatus; }
    public void setCurrentStatus(ApplicationStatus currentStatus) { this.currentStatus = currentStatus; }

    public CertificateSummaryStatus getCertificateStatus() { return certificateStatus; }
    public void setCertificateStatus(CertificateSummaryStatus certificateStatus) { this.certificateStatus = certificateStatus; }

    public AssessmentStatus getAssessmentStatus() { return assessmentStatus; }
    public void setAssessmentStatus(AssessmentStatus assessmentStatus) { this.assessmentStatus = assessmentStatus; }

    public BigDecimal getAssessmentScore() { return assessmentScore; }
    public void setAssessmentScore(BigDecimal assessmentScore) { this.assessmentScore = assessmentScore; }

    public LocalDateTime getAssessmentCompletedAt() { return assessmentCompletedAt; }
    public void setAssessmentCompletedAt(LocalDateTime assessmentCompletedAt) { this.assessmentCompletedAt = assessmentCompletedAt; }

    public InterviewStatus getInterviewStatus() { return interviewStatus; }
    public void setInterviewStatus(InterviewStatus interviewStatus) { this.interviewStatus = interviewStatus; }

    public BigDecimal getInterviewScore() { return interviewScore; }
    public void setInterviewScore(BigDecimal interviewScore) { this.interviewScore = interviewScore; }

    public LocalDateTime getInterviewCompletedAt() { return interviewCompletedAt; }
    public void setInterviewCompletedAt(LocalDateTime interviewCompletedAt) { this.interviewCompletedAt = interviewCompletedAt; }

    public ReferralRequest getReferralRequest() { return referralRequest; }
    public void setReferralRequest(ReferralRequest referralRequest) { this.referralRequest = referralRequest; }

    public List<ApplicationStatusHistory> getStatusHistory() { return statusHistory; }
    public void setStatusHistory(List<ApplicationStatusHistory> statusHistory) { this.statusHistory = statusHistory; }

    public LocalDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
