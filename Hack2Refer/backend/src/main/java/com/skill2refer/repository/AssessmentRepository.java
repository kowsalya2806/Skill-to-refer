package com.skill2refer.repository;

import com.skill2refer.entity.Assessment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssessmentRepository extends JpaRepository<Assessment, Long> {
    List<Assessment> findByIsActiveTrueOrderByCreatedAtDesc();
}
