package com.skill2refer.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "jobs",
    indexes = {
        @Index(name = "idx_jobs_status_company", columnList = "status, company"),
        @Index(name = "idx_jobs_referrer_status", columnList = "referrer_id, status"),
        @Index(name = "idx_jobs_workplace_created", columnList = "workplace_type, created_at")
    }
)
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "referrer_id", nullable = false, foreignKey = @ForeignKey(name = "fk_jobs_referrer"))
    private User referrer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assessment_id", foreignKey = @ForeignKey(name = "fk_jobs_assessment"))
    private Assessment assessment;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 150)
    private String company;

    @Column(length = 150)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "workplace_type", nullable = false, length = 20)
    private WorkplaceType workplaceType = WorkplaceType.HYBRID;

    @Enumerated(EnumType.STRING)
    @Column(name = "job_type", nullable = false, length = 20)
    private JobType jobType = JobType.FULL_TIME;

    @Column(name = "experience_level", length = 100)
    private String experienceLevel;

    @Column(name = "experience_requirements", columnDefinition = "TEXT")
    private String experienceRequirements;

    @Column(name = "salary_range", nullable = false, length = 100)
    private String salaryRange;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "interview_criteria", columnDefinition = "TEXT")
    private String interviewCriteria;

    @Column(name = "referral_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal referralFee = new BigDecimal("100.00");

    @Column(name = "openings_count", nullable = false)
    private Integer openingsCount = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobStatus status = JobStatus.ACTIVE;

    @Column(name = "removal_reason", columnDefinition = "TEXT")
    private String removalReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "removed_by_user_id", foreignKey = @ForeignKey(name = "fk_jobs_removed_by"))
    private User removedBy;

    @OneToMany(mappedBy = "job", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<JobSkill> skills = new ArrayList<>();

    @OneToMany(mappedBy = "job", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<JobQualification> qualifications = new ArrayList<>();

    @OneToMany(mappedBy = "job", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<JobRequiredCertificate> requiredCertificates = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Job() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
        if (workplaceType == null) workplaceType = WorkplaceType.HYBRID;
        if (jobType == null) jobType = JobType.FULL_TIME;
        if (referralFee == null) referralFee = new BigDecimal("100.00");
        if (openingsCount == null) openingsCount = 1;
        if (status == null) status = JobStatus.ACTIVE;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void replaceSkills(List<String> newSkills) {
        this.skills.clear();
        if (newSkills != null) {
            newSkills.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .forEach(s -> {
                    JobSkill js = new JobSkill();
                    js.setJob(this);
                    js.setSkillName(s);
                    this.skills.add(js);
                });
        }
    }

    public void replaceQualifications(List<String> newQualifications) {
        this.qualifications.clear();
        if (newQualifications != null) {
            int order = 1;
            for (String q : newQualifications) {
                if (q != null && !q.trim().isEmpty()) {
                    JobQualification jq = new JobQualification();
                    jq.setJob(this);
                    jq.setQualificationText(q.trim());
                    jq.setDisplayOrder(order++);
                    this.qualifications.add(jq);
                }
            }
        }
    }

    public void replaceRequiredCertificates(List<String> newCerts) {
        this.requiredCertificates.clear();
        if (newCerts != null) {
            newCerts.stream()
                .map(String::trim)
                .filter(c -> !c.isEmpty())
                .distinct()
                .forEach(c -> {
                    JobRequiredCertificate jrc = new JobRequiredCertificate();
                    jrc.setJob(this);
                    jrc.setCertificateName(c);
                    this.requiredCertificates.add(jrc);
                });
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getReferrer() { return referrer; }
    public void setReferrer(User referrer) { this.referrer = referrer; }

    public Assessment getAssessment() { return assessment; }
    public void setAssessment(Assessment assessment) { this.assessment = assessment; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public WorkplaceType getWorkplaceType() { return workplaceType; }
    public void setWorkplaceType(WorkplaceType workplaceType) { this.workplaceType = workplaceType; }

    public JobType getJobType() { return jobType; }
    public void setJobType(JobType jobType) { this.jobType = jobType; }

    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }

    public String getExperienceRequirements() { return experienceRequirements; }
    public void setExperienceRequirements(String experienceRequirements) { this.experienceRequirements = experienceRequirements; }

    public String getSalaryRange() { return salaryRange; }
    public void setSalaryRange(String salaryRange) { this.salaryRange = salaryRange; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getInterviewCriteria() { return interviewCriteria; }
    public void setInterviewCriteria(String interviewCriteria) { this.interviewCriteria = interviewCriteria; }

    public BigDecimal getReferralFee() { return referralFee; }
    public void setReferralFee(BigDecimal referralFee) { this.referralFee = referralFee; }

    public Integer getOpeningsCount() { return openingsCount; }
    public void setOpeningsCount(Integer openingsCount) { this.openingsCount = openingsCount; }

    public JobStatus getStatus() { return status; }
    public void setStatus(JobStatus status) { this.status = status; }

    public String getRemovalReason() { return removalReason; }
    public void setRemovalReason(String removalReason) { this.removalReason = removalReason; }

    public User getRemovedBy() { return removedBy; }
    public void setRemovedBy(User removedBy) { this.removedBy = removedBy; }

    public List<JobSkill> getSkills() { return skills; }
    public void setSkills(List<JobSkill> skills) { this.skills = skills; }

    public List<JobQualification> getQualifications() { return qualifications; }
    public void setQualifications(List<JobQualification> qualifications) { this.qualifications = qualifications; }

    public List<JobRequiredCertificate> getRequiredCertificates() { return requiredCertificates; }
    public void setRequiredCertificates(List<JobRequiredCertificate> requiredCertificates) { this.requiredCertificates = requiredCertificates; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
