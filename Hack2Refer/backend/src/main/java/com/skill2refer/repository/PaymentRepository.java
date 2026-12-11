package com.skill2refer.repository;

import com.skill2refer.entity.Payment;
import com.skill2refer.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByCandidate_IdOrderByCreatedAtDesc(Long candidateId);
    List<Payment> findAllByOrderByCreatedAtDesc();
    boolean existsByReferralRequest_IdAndStatus(Long referralRequestId, PaymentStatus status);
    long countByStatus(PaymentStatus status);
}
