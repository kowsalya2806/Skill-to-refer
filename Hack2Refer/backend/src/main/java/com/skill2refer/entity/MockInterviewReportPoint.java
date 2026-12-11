package com.skill2refer.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "mock_interview_report_points")
public class MockInterviewReportPoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false, foreignKey = @ForeignKey(name = "fk_report_points_report"))
    private MockInterviewReport report;

    @Enumerated(EnumType.STRING)
    @Column(name = "point_type", nullable = false, length = 20)
    private ReportPointType pointType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 1;

    public MockInterviewReportPoint() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MockInterviewReport getReport() { return report; }
    public void setReport(MockInterviewReport report) { this.report = report; }

    public ReportPointType getPointType() { return pointType; }
    public void setPointType(ReportPointType pointType) { this.pointType = pointType; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
}
