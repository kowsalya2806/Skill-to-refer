package com.skill2refer.repository;

import com.skill2refer.entity.ReferralRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReferralRequestRepository extends JpaRepository<ReferralRequest, Long> {
    Optional<ReferralRequest> findByApplication_Id(Long applicationId);
}
