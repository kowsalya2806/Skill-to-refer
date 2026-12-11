package com.skill2refer.repository;

import com.skill2refer.entity.AssessmentAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssessmentAttemptRepository extends JpaRepository<AssessmentAttempt, Long> {
    List<AssessmentAttempt> findByCandidate_IdOrderBySubmittedAtDesc(Long candidateId);
    long countByAssessment_IdAndCandidate_Id(Long assessmentId, Long candidateId);
    boolean existsByCandidate_IdAndPassedTrue(Long candidateId);
    List<AssessmentAttempt> findByAssessment_IdAndCandidate_IdOrderBySubmittedAtDesc(Long assessmentId, Long candidateId);
}
