package com.skill2refer.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "assessment_attempt_answers",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_attempt_answer", columnNames = {"attempt_id", "question_id"})
    }
)
public class AssessmentAttemptAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id", nullable = false, foreignKey = @ForeignKey(name = "fk_attempt_ans_attempt"))
    private AssessmentAttempt attempt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false, foreignKey = @ForeignKey(name = "fk_attempt_ans_question"))
    private AssessmentQuestion question;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "selected_option_id", foreignKey = @ForeignKey(name = "fk_attempt_ans_option"))
    private AssessmentQuestionOption selectedOption;

    @Column(name = "is_correct", nullable = false)
    private Boolean isCorrect = false;

    public AssessmentAttemptAnswer() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AssessmentAttempt getAttempt() { return attempt; }
    public void setAttempt(AssessmentAttempt attempt) { this.attempt = attempt; }

    public AssessmentQuestion getQuestion() { return question; }
    public void setQuestion(AssessmentQuestion question) { this.question = question; }

    public AssessmentQuestionOption getSelectedOption() { return selectedOption; }
    public void setSelectedOption(AssessmentQuestionOption selectedOption) { this.selectedOption = selectedOption; }

    public Boolean getIsCorrect() { return isCorrect; }
    public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }
}
