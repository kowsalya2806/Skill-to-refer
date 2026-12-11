package com.skill2refer.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "application_status_history",
    indexes = {
        @Index(name = "idx_app_history_app_date", columnList = "application_id, changed_at")
    }
)
public class ApplicationStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, foreignKey = @ForeignKey(name = "fk_app_history_application"))
    private JobApplication application;

    @Enumerated(EnumType.STRING)
    @Column(name = "stage_status", nullable = false, length = 40)
    private ApplicationStatus stageStatus;

    @Column(nullable = false, length = 500)
    private String description;

    @Column(name = "is_completed", nullable = false)
    private Boolean isCompleted = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by_user_id", foreignKey = @ForeignKey(name = "fk_app_history_user"))
    private User changedBy;

    @Column(name = "changed_at", nullable = false)
    private LocalDateTime changedAt;

    public ApplicationStatusHistory() {
    }

    @PrePersist
    protected void onCreate() {
        if (changedAt == null) changedAt = LocalDateTime.now();
        if (isCompleted == null) isCompleted = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public JobApplication getApplication() { return application; }
    public void setApplication(JobApplication application) { this.application = application; }

    public ApplicationStatus getStageStatus() { return stageStatus; }
    public void setStageStatus(ApplicationStatus stageStatus) { this.stageStatus = stageStatus; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Boolean getIsCompleted() { return isCompleted; }
    public void setIsCompleted(Boolean isCompleted) { this.isCompleted = isCompleted; }

    public User getChangedBy() { return changedBy; }
    public void setChangedBy(User changedBy) { this.changedBy = changedBy; }

    public LocalDateTime getChangedAt() { return changedAt; }
    public void setChangedAt(LocalDateTime changedAt) { this.changedAt = changedAt; }
}
