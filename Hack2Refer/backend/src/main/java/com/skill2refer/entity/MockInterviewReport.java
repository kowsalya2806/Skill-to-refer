package com.skill2refer.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "mock_interview_reports",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_report_session", columnNames = "session_id")
    }
)
public class MockInterviewReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false, foreignKey = @ForeignKey(name = "fk_int_report_session"))
    private MockInterviewSession session;

    @Column(name = "overall_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal overallScore;

    @Column(name = "technical_knowledge_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal technicalKnowledgeScore;

    @Column(name = "answer_relevance_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal answerRelevanceScore;

    @Column(name = "concept_understanding_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal conceptUnderstandingScore;

    @Column(name = "problem_solving_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal problemSolvingScore;

    @Column(name = "communication_clarity_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal communicationClarityScore;

    @Column(name = "recommendation_summary", nullable = false, columnDefinition = "TEXT")
    private String recommendationSummary;

    @Column(name = "is_simulated", nullable = false)
    private Boolean isSimulated = true;

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<MockInterviewReportPoint> points = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public MockInterviewReport() {
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (isSimulated == null) isSimulated = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MockInterviewSession getSession() { return session; }
    public void setSession(MockInterviewSession session) { this.session = session; }

    public BigDecimal getOverallScore() { return overallScore; }
    public void setOverallScore(BigDecimal overallScore) { this.overallScore = overallScore; }

    public BigDecimal getTechnicalKnowledgeScore() { return technicalKnowledgeScore; }
    public void setTechnicalKnowledgeScore(BigDecimal technicalKnowledgeScore) { this.technicalKnowledgeScore = technicalKnowledgeScore; }

    public BigDecimal getAnswerRelevanceScore() { return answerRelevanceScore; }
    public void setAnswerRelevanceScore(BigDecimal answerRelevanceScore) { this.answerRelevanceScore = answerRelevanceScore; }

    public BigDecimal getConceptUnderstandingScore() { return conceptUnderstandingScore; }
    public void setConceptUnderstandingScore(BigDecimal conceptUnderstandingScore) { this.conceptUnderstandingScore = conceptUnderstandingScore; }

    public BigDecimal getProblemSolvingScore() { return problemSolvingScore; }
    public void setProblemSolvingScore(BigDecimal problemSolvingScore) { this.problemSolvingScore = problemSolvingScore; }

    public BigDecimal getCommunicationClarityScore() { return communicationClarityScore; }
    public void setCommunicationClarityScore(BigDecimal communicationClarityScore) { this.communicationClarityScore = communicationClarityScore; }

    public String getRecommendationSummary() { return recommendationSummary; }
    public void setRecommendationSummary(String recommendationSummary) { this.recommendationSummary = recommendationSummary; }

    public Boolean getIsSimulated() { return isSimulated; }
    public void setIsSimulated(Boolean isSimulated) { this.isSimulated = isSimulated; }

    public List<MockInterviewReportPoint> getPoints() { return points; }
    public void setPoints(List<MockInterviewReportPoint> points) { this.points = points; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
