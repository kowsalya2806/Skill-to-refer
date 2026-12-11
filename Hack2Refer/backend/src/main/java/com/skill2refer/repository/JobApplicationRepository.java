package com.skill2refer.repository;

import com.skill2refer.entity.ApplicationStatus;
import com.skill2refer.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    boolean existsByJob_IdAndCandidate_Id(Long jobId, Long candidateId);
    Optional<JobApplication> findByJob_IdAndCandidate_Id(Long jobId, Long candidateId);
    List<JobApplication> findByCandidate_IdOrderByAppliedAtDesc(Long candidateId);
    List<JobApplication> findByReferrer_IdOrderByAppliedAtDesc(Long referrerId);
    List<JobApplication> findByJob_Id(Long jobId);
    long countByJob_Id(Long jobId);
    long countByCurrentStatus(ApplicationStatus status);
    long countByCurrentStatusIn(List<ApplicationStatus> statuses);
    List<JobApplication> findAllByOrderByAppliedAtDesc();
}
