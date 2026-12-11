package com.skill2refer.repository;

import com.skill2refer.entity.MockInterviewSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MockInterviewSessionRepository extends JpaRepository<MockInterviewSession, Long> {
    List<MockInterviewSession> findByCandidate_IdOrderByStartedAtDesc(Long candidateId);
    List<MockInterviewSession> findByJob_Referrer_IdOrderByStartedAtDesc(Long referrerId);
    List<MockInterviewSession> findByJob_IdInOrderByStartedAtDesc(List<Long> jobIds);
}
