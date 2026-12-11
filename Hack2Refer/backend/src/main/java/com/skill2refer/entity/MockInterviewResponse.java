package com.skill2refer.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "mock_interview_responses",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_session_question_response", columnNames = {"session_id", "question_id"})
    }
)
public class MockInterviewResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false, foreignKey = @ForeignKey(name = "fk_int_resp_session"))
    private MockInterviewSession session;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false, foreignKey = @ForeignKey(name = "fk_int_resp_question"))
    private MockInterviewQuestion question;

    @Column(name = "text_answer", columnDefinition = "TEXT")
    private String textAnswer;

    @Column(name = "video_file_name", length = 255)
    private String videoFileName;

    @Column(name = "video_file_url", length = 500)
    private String videoFileUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "video_file_id", foreignKey = @ForeignKey(name = "fk_int_resp_video_file"))
    private StoredFile videoFile;

    @Column(name = "answered_at", nullable = false)
    private LocalDateTime answeredAt;

    public MockInterviewResponse() {
    }

    @PrePersist
    protected void onCreate() {
        if (answeredAt == null) answeredAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MockInterviewSession getSession() { return session; }
    public void setSession(MockInterviewSession session) { this.session = session; }

    public MockInterviewQuestion getQuestion() { return question; }
    public void setQuestion(MockInterviewQuestion question) { this.question = question; }

    public String getTextAnswer() { return textAnswer; }
    public void setTextAnswer(String textAnswer) { this.textAnswer = textAnswer; }

    public String getVideoFileName() { return videoFileName; }
    public void setVideoFileName(String videoFileName) { this.videoFileName = videoFileName; }

    public String getVideoFileUrl() { return videoFileUrl; }
    public void setVideoFileUrl(String videoFileUrl) { this.videoFileUrl = videoFileUrl; }

    public StoredFile getVideoFile() { return videoFile; }
    public void setVideoFile(StoredFile videoFile) { this.videoFile = videoFile; }

    public LocalDateTime getAnsweredAt() { return answeredAt; }
    public void setAnsweredAt(LocalDateTime answeredAt) { this.answeredAt = answeredAt; }
}
