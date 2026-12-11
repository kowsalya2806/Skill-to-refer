package com.skill2refer.repository;

import com.skill2refer.entity.Job;
import com.skill2refer.entity.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByStatusOrderByCreatedAtDesc(JobStatus status);
    List<Job> findByReferrer_IdAndStatusNotOrderByCreatedAtDesc(Long referrerId, JobStatus excludedStatus);
    List<Job> findByStatusNotOrderByCreatedAtDesc(JobStatus excludedStatus);
    List<Job> findByAssessment_Id(Long assessmentId);
    long countByStatus(JobStatus status);
    long countByStatusNot(JobStatus excludedStatus);
}
