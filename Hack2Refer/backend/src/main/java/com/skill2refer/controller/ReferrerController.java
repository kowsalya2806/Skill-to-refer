package com.skill2refer.controller;

import com.skill2refer.dto.*;
import com.skill2refer.security.SecurityUtils;
import com.skill2refer.service.ReferrerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/referrer")
public class ReferrerController {

    private final ReferrerService referrerService;

    public ReferrerController(ReferrerService referrerService) {
        this.referrerService = referrerService;
    }

    @GetMapping("/profile")
    public ResponseEntity<AuthDtos.UserDto> getProfile() {
        return ResponseEntity.ok(referrerService.getProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<AuthDtos.UserDto> updateProfile(@RequestBody AuthDtos.UpdateProfileRequest request) {
        return ResponseEntity.ok(referrerService.updateProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobDtos.JobDto>> getMyJobs() {
        return ResponseEntity.ok(referrerService.getMyJobs(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/jobs")
    public ResponseEntity<JobDtos.JobDto> createJob(@Valid @RequestBody JobDtos.JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(referrerService.createJob(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/jobs/{jobId}")
    public ResponseEntity<JobDtos.JobDto> updateJob(
        @PathVariable Long jobId,
        @Valid @RequestBody JobDtos.JobRequest request
    ) {
        return ResponseEntity.ok(referrerService.updateJob(SecurityUtils.getCurrentUserId(), jobId, request));
    }

    @PatchMapping("/jobs/{jobId}/toggle-status")
    public ResponseEntity<JobDtos.JobDto> toggleJobStatus(@PathVariable Long jobId) {
        return ResponseEntity.ok(referrerService.toggleJobStatus(SecurityUtils.getCurrentUserId(), jobId));
    }

    @DeleteMapping("/jobs/{jobId}")
    public ResponseEntity<Map<String, String>> deleteJob(@PathVariable Long jobId) {
        referrerService.deleteJob(SecurityUtils.getCurrentUserId(), jobId);
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully."));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDtos.ApplicationDto>> getApplications() {
        return ResponseEntity.ok(referrerService.getApplications(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/certificates")
    public ResponseEntity<List<CertificateDtos.CertificateDto>> getCertificates() {
        return ResponseEntity.ok(referrerService.getCertificatesForReferrer(SecurityUtils.getCurrentUserId()));
    }

    @PatchMapping("/certificates/{certId}/verify")
    public ResponseEntity<CertificateDtos.CertificateDto> verifyCertificate(
        @PathVariable Long certId,
        @Valid @RequestBody CertificateDtos.CertificateVerifyRequest request
    ) {
        return ResponseEntity.ok(referrerService.verifyCertificate(SecurityUtils.getCurrentUserId(), certId, request));
    }

    @GetMapping("/assessments")
    public ResponseEntity<List<AssessmentDtos.AssessmentDto>> getAssessments() {
        return ResponseEntity.ok(referrerService.getAssessmentsForReferrer());
    }

    @PostMapping("/assessments")
    public ResponseEntity<AssessmentDtos.AssessmentDto> createAssessment(
        @Valid @RequestBody AssessmentDtos.AssessmentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(referrerService.createAssessment(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/assessments/{assessmentId}")
    public ResponseEntity<AssessmentDtos.AssessmentDto> updateAssessment(
        @PathVariable Long assessmentId,
        @Valid @RequestBody AssessmentDtos.AssessmentRequest request
    ) {
        return ResponseEntity.ok(referrerService.updateAssessment(SecurityUtils.getCurrentUserId(), assessmentId, request));
    }

    @DeleteMapping("/assessments/{assessmentId}")
    public ResponseEntity<Map<String, String>> deleteAssessment(@PathVariable Long assessmentId) {
        referrerService.deleteAssessment(SecurityUtils.getCurrentUserId(), assessmentId);
        return ResponseEntity.ok(Map.of("message", "Assessment deleted successfully."));
    }

    @GetMapping("/interviews")
    public ResponseEntity<List<InterviewDtos.MockInterviewReportDto>> getInterviewReports() {
        return ResponseEntity.ok(referrerService.getInterviewReportsForReferrer(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/interviews/questions")
    public ResponseEntity<List<InterviewDtos.MockInterviewQuestionDto>> getInterviewQuestions(
        @RequestParam(required = false) Long jobId
    ) {
        return ResponseEntity.ok(referrerService.getJobInterviewQuestions(SecurityUtils.getCurrentUserId(), jobId));
    }

    @PostMapping("/interviews/questions")
    public ResponseEntity<InterviewDtos.MockInterviewQuestionDto> addInterviewQuestion(
        @Valid @RequestBody InterviewDtos.MockInterviewQuestionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(referrerService.addInterviewQuestion(SecurityUtils.getCurrentUserId(), request));
    }

    @PatchMapping("/interviews/{sessionId}/review")
    public ResponseEntity<InterviewDtos.MockInterviewReportDto> reviewInterviewSession(
        @PathVariable Long sessionId,
        @Valid @RequestBody InterviewDtos.MockInterviewReviewRequest request
    ) {
        return ResponseEntity.ok(referrerService.reviewInterviewSession(SecurityUtils.getCurrentUserId(), sessionId, request));
    }

    @PatchMapping("/referrals/{applicationId}/decision")
    public ResponseEntity<ApplicationDtos.ApplicationDto> decideReferral(
        @PathVariable Long applicationId,
        @Valid @RequestBody ApplicationDtos.ReferralDecisionRequest request
    ) {
        return ResponseEntity.ok(referrerService.decideReferral(SecurityUtils.getCurrentUserId(), applicationId, request));
    }

    @PostMapping("/referrals/{applicationId}/submit")
    public ResponseEntity<ApplicationDtos.ApplicationDto> markReferralSubmitted(
        @PathVariable Long applicationId,
        @RequestBody(required = false) ApplicationDtos.ReferralSubmitRequest request
    ) {
        return ResponseEntity.ok(referrerService.markReferralSubmitted(SecurityUtils.getCurrentUserId(), applicationId, request));
    }
}
