package com.skill2refer.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "candidate_skills", uniqueConstraints = {
    @UniqueConstraint(name = "uq_candidate_skill", columnNames = {"candidate_profile_id", "skill_name"})
})
public class CandidateSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_profile_id", nullable = false, foreignKey = @ForeignKey(name = "fk_candidate_skills_profile"))
    private CandidateProfile candidateProfile;

    @Column(name = "skill_name", nullable = false, length = 100)
    private String skillName;

    public CandidateSkill() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CandidateProfile getCandidateProfile() { return candidateProfile; }
    public void setCandidateProfile(CandidateProfile candidateProfile) { this.candidateProfile = candidateProfile; }

    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
}
