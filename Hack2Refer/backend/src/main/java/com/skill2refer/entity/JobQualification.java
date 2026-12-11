package com.skill2refer.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "job_qualifications")
public class JobQualification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, foreignKey = @ForeignKey(name = "fk_job_qualifications_job"))
    private Job job;

    @Column(name = "qualification_text", nullable = false, columnDefinition = "TEXT")
    private String qualificationText;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 1;

    public JobQualification() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public String getQualificationText() { return qualificationText; }
    public void setQualificationText(String qualificationText) { this.qualificationText = qualificationText; }

    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
}
