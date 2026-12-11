package com.skill2refer.repository;

import com.skill2refer.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    List<Certificate> findByCandidate_IdOrderByCreatedAtDesc(Long candidateId);
    List<Certificate> findByCandidate_IdInOrderByCreatedAtDesc(List<Long> candidateIds);
    List<Certificate> findAllByOrderByCreatedAtDesc();
}
