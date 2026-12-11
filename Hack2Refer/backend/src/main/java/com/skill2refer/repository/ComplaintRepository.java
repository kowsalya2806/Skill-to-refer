package com.skill2refer.repository;

import com.skill2refer.entity.Complaint;
import com.skill2refer.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findAllByOrderBySubmittedAtDesc();
    List<Complaint> findBySubmittedBy_IdOrderBySubmittedAtDesc(Long userId);
    long countByStatusIn(List<ComplaintStatus> statuses);
}
