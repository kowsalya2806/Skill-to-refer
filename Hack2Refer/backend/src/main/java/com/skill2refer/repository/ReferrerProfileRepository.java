package com.skill2refer.repository;

import com.skill2refer.entity.ReferrerProfile;
import com.skill2refer.entity.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReferrerProfileRepository extends JpaRepository<ReferrerProfile, Long> {
    Optional<ReferrerProfile> findByUser_Id(Long userId);
    List<ReferrerProfile> findAllByOrderByCreatedAtDesc();
    long countByVerificationStatus(VerificationStatus status);
    long countByVerificationStatusIn(List<VerificationStatus> statuses);
}
