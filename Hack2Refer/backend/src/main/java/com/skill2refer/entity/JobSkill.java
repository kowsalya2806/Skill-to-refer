package com.skill2refer.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "job_skills",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_job_skill", columnNames = {"job_id", "skill_name"})
    },
    indexes = {
        @Index(name = "idx_job_skills_name", columnList = "skill_name")
    }
)
public class JobSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, foreignKey = @ForeignKey(name = "fk_job_skills_job"))
    private Job job;

    @Column(name = "skill_name", nullable = false, length = 100)
    private String skillName;

    public JobSkill() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
}
