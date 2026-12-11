package com.skill2refer.controller;

import com.skill2refer.dto.*;
import com.skill2refer.security.SecurityUtils;
import com.skill2refer.service.CandidateService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/candidate")
public class CandidateController {

    private final CandidateService candidateService;

    public CandidateController(CandidateService candidateService) {
        this.candidateService = candidateService;
    }

    @GetMapping("/profile")
    public ResponseEntity<AuthDtos.UserDto> getProfile() {
        return ResponseEntity.ok(candidateService.getProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<AuthDtos.UserDto> updateProfile(@RequestBody AuthDtos.UpdateProfileRequest request) {
        return ResponseEntity.ok(candidateService.updateProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobDtos.JobDto>> getActiveJobs(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String company,
        @RequestParam(required = false) String workplace,
        @RequestParam(required = false) String experience,
        @RequestParam(required = false) String sortBy
    ) {
        return ResponseEntity.ok(candidateService.getActiveJobs(search, company, workplace, experience, sortBy));
    }

    @GetMapping("/jobs/{jobId}")
    public ResponseEntity<JobDtos.JobDto> getJobDetails(@PathVariable Long jobId) {
        return ResponseEntity.ok(candidateService.getJobDetails(jobId));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDtos.ApplicationDto>> getMyApplications() {
        return ResponseEntity.ok(candidateService.getMyApplications(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/applications")
    public ResponseEntity<ApplicationDtos.ApplicationDto> applyForJob(
        @Valid @RequestBody ApplicationDtos.ApplyJobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(candidateService.applyForJob(SecurityUtils.getCurrentUserId(), request.getJobId()));
    }

    @GetMapping("/certificates")
    public ResponseEntity<List<CertificateDtos.CertificateDto>> getMyCertificates() {
        return ResponseEntity.ok(candidateService.getMyCertificates(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/certificates")
    public ResponseEntity<CertificateDtos.CertificateDto> addCertificate(
        @Valid @RequestBody CertificateDtos.CertificateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(candidateService.addCertificate(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/certificates/{certId}")
    public ResponseEntity<CertificateDtos.CertificateDto> updateCertificate(
        @PathVariable Long certId,
        @Valid @RequestBody CertificateDtos.CertificateRequest request
    ) {
        return ResponseEntity.ok(candidateService.updateCertificate(SecurityUtils.getCurrentUserId(), certId, request));
    }

    @GetMapping("/assessments")
    public ResponseEntity<List<AssessmentDtos.AssessmentDto>> getAssessments() {
        return ResponseEntity.ok(candidateService.getAssessmentsForCandidate());
    }

    @GetMapping("/assessments/{assessmentId}/questions")
    public ResponseEntity<AssessmentDtos.AssessmentDto> getAssessmentQuestions(@PathVariable Long assessmentId) {
        return ResponseEntity.ok(candidateService.getAssessmentQuestionsForCandidate(assessmentId));
    }

    @GetMapping("/assessments/results")
    public ResponseEntity<List<AssessmentDtos.AssessmentResultDto>> getMyAssessmentResults() {
        return ResponseEntity.ok(candidateService.getMyAssessmentResults(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/assessments/{assessmentId}/submit")
    public ResponseEntity<AssessmentDtos.AssessmentResultDto> submitAssessment(
        @PathVariable Long assessmentId,
        @Valid @RequestBody AssessmentDtos.AssessmentSubmitRequest request
    ) {
        return ResponseEntity.ok(candidateService.submitAssessment(SecurityUtils.getCurrentUserId(), assessmentId, request));
    }

    @GetMapping("/mock-interviews/questions")
    public ResponseEntity<List<InterviewDtos.MockInterviewQuestionDto>> getMockInterviewQuestions(
        @RequestParam(required = false) Long jobId
    ) {
        return ResponseEntity.ok(candidateService.getMockInterviewQuestions(SecurityUtils.getCurrentUserId(), jobId));
    }

    @PostMapping("/mock-interviews/submit")
    public ResponseEntity<InterviewDtos.MockInterviewReportDto> submitMockInterview(
        @RequestBody InterviewDtos.MockInterviewSubmitRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(candidateService.submitMockInterview(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/mock-interviews/reports")
    public ResponseEntity<List<InterviewDtos.MockInterviewReportDto>> getMyInterviewReports() {
        return ResponseEntity.ok(candidateService.getMyInterviewReports(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentDtos.PaymentDto>> getMyPayments() {
        return ResponseEntity.ok(candidateService.getMyPayments(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/payments/simulated")
    public ResponseEntity<PaymentDtos.PaymentDto> processSimulatedPayment(
        @Valid @RequestBody PaymentDtos.SimulatedPaymentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(candidateService.processSimulatedPayment(SecurityUtils.getCurrentUserId(), request));
    }
}
