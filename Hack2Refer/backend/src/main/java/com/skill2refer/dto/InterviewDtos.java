package com.skill2refer.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class InterviewDtos {

    public static class MockInterviewQuestionDto {
        private Long id;
        private Long jobId;
        private String question;
        private String focus;
        private Integer displayOrder;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
        public String getQuestion() { return question; }
        public void setQuestion(String question) { this.question = question; }
        public String getFocus() { return focus; }
        public void setFocus(String focus) { this.focus = focus; }
        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    }

    public static class MockInterviewQuestionRequest {
        private Long jobId;

        @NotBlank(message = "Question text is required")
        private String question;

        @NotBlank(message = "Focus area is required")
        private String focus;

        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
        public String getQuestion() { return question; }
        public void setQuestion(String question) { this.question = question; }
        public String getFocus() { return focus; }
        public void setFocus(String focus) { this.focus = focus; }
    }

    public static class InterviewResponseInput {
        private Long questionId;
        private String textAnswer;
        private String videoFileName;
        private Long videoFileId;

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }
        public String getTextAnswer() { return textAnswer; }
        public void setTextAnswer(String textAnswer) { this.textAnswer = textAnswer; }
        public String getVideoFileName() { return videoFileName; }
        public void setVideoFileName(String videoFileName) { this.videoFileName = videoFileName; }
        public Long getVideoFileId() { return videoFileId; }
        public void setVideoFileId(Long videoFileId) { this.videoFileId = videoFileId; }
    }

    public static class MockInterviewSubmitRequest {
        private Long applicationId;
        private Long jobId;
        private String responseMode;
        private List<InterviewResponseInput> responses;

        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
        public String getResponseMode() { return responseMode; }
        public void setResponseMode(String responseMode) { this.responseMode = responseMode; }
        public List<InterviewResponseInput> getResponses() { return responses; }
        public void setResponses(List<InterviewResponseInput> responses) { this.responses = responses; }
    }

    public static class MockInterviewReviewRequest {
        @NotBlank(message = "Review status is required")
        private String reviewStatus;
        private String reviewNotes;

        public String getReviewStatus() { return reviewStatus; }
        public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }
        public String getReviewNotes() { return reviewNotes; }
        public void setReviewNotes(String reviewNotes) { this.reviewNotes = reviewNotes; }
    }

    public static class MockInterviewReportDto {
        private Long id;
        private Long sessionId;
        private Long applicationId;
        private Long jobId;
        private String jobTitle;
        private Long candidateId;
        private String candidateName;
        private String responseMode;
        private BigDecimal overallScore;
        private Map<String, BigDecimal> categories;
        private List<String> strengths;
        private List<String> improvements;
        private String recommendations;
        private boolean isSimulated;
        private String simulationDisclaimer;
        private String referrerReviewStatus;
        private String referrerReviewNotes;
        private LocalDateTime reviewedAt;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getSessionId() { return sessionId; }
        public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
        public String getJobTitle() { return jobTitle; }
        public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
        public String getCandidateName() { return candidateName; }
        public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
        public String getResponseMode() { return responseMode; }
        public void setResponseMode(String responseMode) { this.responseMode = responseMode; }
        public BigDecimal getOverallScore() { return overallScore; }
        public void setOverallScore(BigDecimal overallScore) { this.overallScore = overallScore; }
        public Map<String, BigDecimal> getCategories() { return categories; }
        public void setCategories(Map<String, BigDecimal> categories) { this.categories = categories; }
        public List<String> getStrengths() { return strengths; }
        public void setStrengths(List<String> strengths) { this.strengths = strengths; }
        public List<String> getImprovements() { return improvements; }
        public void setImprovements(List<String> improvements) { this.improvements = improvements; }
        public String getRecommendations() { return recommendations; }
        public void setRecommendations(String recommendations) { this.recommendations = recommendations; }
        public boolean isSimulated() { return isSimulated; }
        public void setSimulated(boolean simulated) { isSimulated = simulated; }
        public String getSimulationDisclaimer() { return simulationDisclaimer; }
        public void setSimulationDisclaimer(String simulationDisclaimer) { this.simulationDisclaimer = simulationDisclaimer; }
        public String getReferrerReviewStatus() { return referrerReviewStatus; }
        public void setReferrerReviewStatus(String referrerReviewStatus) { this.referrerReviewStatus = referrerReviewStatus; }
        public String getReferrerReviewNotes() { return referrerReviewNotes; }
        public void setReferrerReviewNotes(String referrerReviewNotes) { this.referrerReviewNotes = referrerReviewNotes; }
        public LocalDateTime getReviewedAt() { return reviewedAt; }
        public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
