package com.skill2refer.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class AssessmentDtos {

    public static class QuestionOptionDto {
        private Long id;
        private String text;

        public QuestionOptionDto() {}
        public QuestionOptionDto(Long id, String text) {
            this.id = id;
            this.text = text;
        }
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
    }

    public static class AssessmentQuestionDto {
        private Long id;
        private String question;
        private List<String> options;
        private List<QuestionOptionDto> optionItems;
        // Exposed ONLY to referrers, NEVER to candidates
        private Integer correctOptionIndex;
        private String explanation;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getQuestion() { return question; }
        public void setQuestion(String question) { this.question = question; }
        public List<String> getOptions() { return options; }
        public void setOptions(List<String> options) { this.options = options; }
        public List<QuestionOptionDto> getOptionItems() { return optionItems; }
        public void setOptionItems(List<QuestionOptionDto> optionItems) { this.optionItems = optionItems; }
        public Integer getCorrectOptionIndex() { return correctOptionIndex; }
        public void setCorrectOptionIndex(Integer correctOptionIndex) { this.correctOptionIndex = correctOptionIndex; }
        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
    }

    public static class AssessmentDto {
        private Long id;
        private String title;
        private String description;
        private Integer durationMinutes;
        private Integer totalMarks;
        private BigDecimal passingPercentage;
        private Integer maxAttempts;
        private Integer totalQuestions;
        private Long createdByUserId;
        private List<AssessmentQuestionDto> questions;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getDurationMinutes() { return durationMinutes; }
        public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
        public Integer getTotalMarks() { return totalMarks; }
        public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }
        public BigDecimal getPassingPercentage() { return passingPercentage; }
        public void setPassingPercentage(BigDecimal passingPercentage) { this.passingPercentage = passingPercentage; }
        public Integer getMaxAttempts() { return maxAttempts; }
        public void setMaxAttempts(Integer maxAttempts) { this.maxAttempts = maxAttempts; }
        public Integer getTotalQuestions() { return totalQuestions; }
        public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
        public Long getCreatedByUserId() { return createdByUserId; }
        public void setCreatedByUserId(Long createdByUserId) { this.createdByUserId = createdByUserId; }
        public List<AssessmentQuestionDto> getQuestions() { return questions; }
        public void setQuestions(List<AssessmentQuestionDto> questions) { this.questions = questions; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class QuestionInput {
        @NotBlank(message = "Question prompt is required")
        private String question;

        @NotEmpty(message = "Four options are required")
        private List<String> options;

        @NotNull(message = "Correct option index is required")
        private Integer correctOptionIndex;

        private String explanation;

        public String getQuestion() { return question; }
        public void setQuestion(String question) { this.question = question; }
        public List<String> getOptions() { return options; }
        public void setOptions(List<String> options) { this.options = options; }
        public Integer getCorrectOptionIndex() { return correctOptionIndex; }
        public void setCorrectOptionIndex(Integer correctOptionIndex) { this.correctOptionIndex = correctOptionIndex; }
        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
    }

    public static class AssessmentRequest {
        @NotBlank(message = "Assessment title is required")
        private String title;

        private String description;

        @Min(1)
        private Integer durationMinutes = 15;

        @Min(1)
        private Integer totalMarks = 100;

        private BigDecimal passingPercentage = new BigDecimal("70.00");

        @Min(1)
        private Integer maxAttempts = 2;

        @Valid
        @NotEmpty(message = "At least one question is required")
        private List<QuestionInput> questions;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getDurationMinutes() { return durationMinutes; }
        public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
        public Integer getTotalMarks() { return totalMarks; }
        public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }
        public BigDecimal getPassingPercentage() { return passingPercentage; }
        public void setPassingPercentage(BigDecimal passingPercentage) { this.passingPercentage = passingPercentage; }
        public Integer getMaxAttempts() { return maxAttempts; }
        public void setMaxAttempts(Integer maxAttempts) { this.maxAttempts = maxAttempts; }
        public List<QuestionInput> getQuestions() { return questions; }
        public void setQuestions(List<QuestionInput> questions) { this.questions = questions; }
    }

    public static class AnswerSubmission {
        @NotNull
        private Long questionId;
        private Long selectedOptionId;
        private Integer selectedOptionIndex;

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }
        public Long getSelectedOptionId() { return selectedOptionId; }
        public void setSelectedOptionId(Long selectedOptionId) { this.selectedOptionId = selectedOptionId; }
        public Integer getSelectedOptionIndex() { return selectedOptionIndex; }
        public void setSelectedOptionIndex(Integer selectedOptionIndex) { this.selectedOptionIndex = selectedOptionIndex; }
    }

    public static class AssessmentSubmitRequest {
        private Long applicationId;
        @NotNull
        private List<AnswerSubmission> answers;

        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public List<AnswerSubmission> getAnswers() { return answers; }
        public void setAnswers(List<AnswerSubmission> answers) { this.answers = answers; }
    }

    public static class AssessmentResultDto {
        private Long id;
        private Long assessmentId;
        private String assessmentTitle;
        private Long candidateId;
        private Long applicationId;
        private Integer attemptNumber;
        private BigDecimal score;
        private Boolean passed;
        private Integer totalQuestions;
        private Integer correctCount;
        private LocalDateTime submittedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getAssessmentId() { return assessmentId; }
        public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }
        public String getAssessmentTitle() { return assessmentTitle; }
        public void setAssessmentTitle(String assessmentTitle) { this.assessmentTitle = assessmentTitle; }
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public Integer getAttemptNumber() { return attemptNumber; }
        public void setAttemptNumber(Integer attemptNumber) { this.attemptNumber = attemptNumber; }
        public BigDecimal getScore() { return score; }
        public void setScore(BigDecimal score) { this.score = score; }
        public Boolean getPassed() { return passed; }
        public void setPassed(Boolean passed) { this.passed = passed; }
        public Integer getTotalQuestions() { return totalQuestions; }
        public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
        public Integer getCorrectCount() { return correctCount; }
        public void setCorrectCount(Integer correctCount) { this.correctCount = correctCount; }
        public LocalDateTime getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    }
}
