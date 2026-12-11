package com.skill2refer.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "job_required_certificates")
public class JobRequiredCertificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, foreignKey = @ForeignKey(name = "fk_job_req_certs_job"))
    private Job job;

    @Column(name = "certificate_name", nullable = false, length = 255)
    private String certificateName;

    public JobRequiredCertificate() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public String getCertificateName() { return certificateName; }
    public void setCertificateName(String certificateName) { this.certificateName = certificateName; }
}
