package com.skill2refer.repository;

import com.skill2refer.entity.MockInterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MockInterviewQuestionRepository extends JpaRepository<MockInterviewQuestion, Long> {
    List<MockInterviewQuestion> findByJob_IdAndIsActiveTrueOrderByDisplayOrderAsc(Long jobId);
    List<MockInterviewQuestion> findByJobIsNullAndIsActiveTrueOrderByDisplayOrderAsc();
}
