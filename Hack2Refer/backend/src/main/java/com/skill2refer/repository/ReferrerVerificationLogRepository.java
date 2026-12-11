package com.skill2refer.repository;

import com.skill2refer.entity.ReferrerVerificationLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReferrerVerificationLogRepository extends JpaRepository<ReferrerVerificationLog, Long> {
    List<ReferrerVerificationLog> findAllByOrderByCreatedAtDesc();
    List<ReferrerVerificationLog> findByReferrerProfile_IdOrderByCreatedAtDesc(Long referrerProfileId);
}
