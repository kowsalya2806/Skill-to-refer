package com.skill2refer.repository;

import com.skill2refer.entity.CertificateVerificationHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CertificateVerificationHistoryRepository extends JpaRepository<CertificateVerificationHistory, Long> {
    List<CertificateVerificationHistory> findByCertificate_IdOrderByReviewedAtDesc(Long certificateId);
}
