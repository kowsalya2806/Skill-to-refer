package com.skill2refer.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "mock_interview_sessions",
    indexes = {
        @Index(name = "idx_interview_cand_job", columnList = "candidate_id, job_id")
    }
)
public class MockInterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, foreignKey = @ForeignKey(name = "fk_int_session_app"))
    private JobApplication application;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, foreignKey = @ForeignKey(name = "fk_int_session_job"))
    private Job job;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false, foreignKey = @ForeignKey(name = "fk_int_session_cand"))
    private User candidate;

    @Enumerated(EnumType.STRING)
    @Column(name = "response_mode", nullable = false, length = 20)
    private InterviewResponseMode responseMode = InterviewResponseMode.TEXT;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private InterviewSessionStatus status = InterviewSessionStatus.IN_PROGRESS;

    @Column(name = "referrer_review_status", nullable = false, length = 30)
    private String referrerReviewStatus = "Pending Review";

    @Column(name = "referrer_review_notes", columnDefinition = "TEXT")
    private String referrerReviewNotes;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MockInterviewResponse> responses = new ArrayList<>();

    @OneToOne(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    private MockInterviewReport report;

    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public MockInterviewSession() {
    }

    @PrePersist
    protected void onCreate() {
        if (startedAt == null) startedAt = LocalDateTime.now();
        if (responseMode == null) responseMode = InterviewResponseMode.TEXT;
        if (status == null) status = InterviewSessionStatus.IN_PROGRESS;
        if (referrerReviewStatus == null) referrerReviewStatus = "Pending Review";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public JobApplication getApplication() { return application; }
    public void setApplication(JobApplication application) { this.application = application; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public User getCandidate() { return candidate; }
    public void setCandidate(User candidate) { this.candidate = candidate; }

    public InterviewResponseMode getResponseMode() { return responseMode; }
    public void setResponseMode(InterviewResponseMode responseMode) { this.responseMode = responseMode; }

    public InterviewSessionStatus getStatus() { return status; }
    public void setStatus(InterviewSessionStatus status) { this.status = status; }

    public String getReferrerReviewStatus() { return referrerReviewStatus; }
    public void setReferrerReviewStatus(String referrerReviewStatus) { this.referrerReviewStatus = referrerReviewStatus; }

    public String getReferrerReviewNotes() { return referrerReviewNotes; }
    public void setReferrerReviewNotes(String referrerReviewNotes) { this.referrerReviewNotes = referrerReviewNotes; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }

    public List<MockInterviewResponse> getResponses() { return responses; }
    public void setResponses(List<MockInterviewResponse> responses) { this.responses = responses; }

    public MockInterviewReport getReport() { return report; }
    public void setReport(MockInterviewReport report) { this.report = report; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
