package com.skill2refer.service;

import com.skill2refer.dto.*;
import com.skill2refer.entity.*;
import com.skill2refer.exception.BadRequestException;
import com.skill2refer.exception.ConflictException;
import com.skill2refer.exception.ForbiddenOperationException;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.*;
import com.skill2refer.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class CandidateService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ReferrerProfileRepository referrerProfileRepository;
    private final StoredFileRepository storedFileRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final ReferralRequestRepository referralRequestRepository;
    private final CertificateRepository certificateRepository;
    private final CertificateVerificationHistoryRepository certificateHistoryRepository;
    private final AssessmentRepository assessmentRepository;
    private final AssessmentAttemptRepository attemptRepository;
    private final MockInterviewQuestionRepository interviewQuestionRepository;
    private final MockInterviewSessionRepository interviewSessionRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;

    public CandidateService(
        UserRepository userRepository,
        CandidateProfileRepository candidateProfileRepository,
        ReferrerProfileRepository referrerProfileRepository,
        StoredFileRepository storedFileRepository,
        JobRepository jobRepository,
        JobApplicationRepository applicationRepository,
        ReferralRequestRepository referralRequestRepository,
        CertificateRepository certificateRepository,
        CertificateVerificationHistoryRepository certificateHistoryRepository,
        AssessmentRepository assessmentRepository,
        AssessmentAttemptRepository attemptRepository,
        MockInterviewQuestionRepository interviewQuestionRepository,
        MockInterviewSessionRepository interviewSessionRepository,
        PaymentRepository paymentRepository,
        NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.referrerProfileRepository = referrerProfileRepository;
        this.storedFileRepository = storedFileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.referralRequestRepository = referralRequestRepository;
        this.certificateRepository = certificateRepository;
        this.certificateHistoryRepository = certificateHistoryRepository;
        this.assessmentRepository = assessmentRepository;
        this.attemptRepository = attemptRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.interviewSessionRepository = interviewSessionRepository;
        this.paymentRepository = paymentRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserDto getProfile(Long candidateId) {
        User user = getCandidateUser(candidateId);
        CandidateProfile profile = candidateProfileRepository.findByUser_Id(candidateId).orElse(null);
        return DtoMapper.toUserDto(user, profile, null);
    }

    @Transactional
    public AuthDtos.UserDto updateProfile(Long candidateId, AuthDtos.UpdateProfileRequest request) {
        User user = getCandidateUser(candidateId);
        if (request.getName() != null && !request.getName().isBlank()) {
            user.setFullName(request.getName().trim());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio().trim());
        }
        if (request.getAvatar() != null && !request.getAvatar().isBlank()) {
            user.setAvatarUrl(request.getAvatar().trim());
        }
        userRepository.save(user);

        CandidateProfile profile = candidateProfileRepository.findByUser_Id(candidateId)
            .orElseGet(() -> {
                CandidateProfile cp = new CandidateProfile();
                cp.setUser(user);
                return cp;
            });

        if (request.getTitle() != null) profile.setProfessionalTitle(request.getTitle().trim());
        if (request.getEducation() != null) profile.setEducation(request.getEducation().trim());
        if (request.getExperienceYears() != null) profile.setExperienceYears(Math.max(0, request.getExperienceYears()));
        if (request.getSkills() != null) profile.replaceSkills(request.getSkills());
        if (request.getResumeFileId() != null) {
            StoredFile resumeFile = storedFileRepository.findById(request.getResumeFileId())
                .orElseThrow(() -> new ResourceNotFoundException("Uploaded resume file not found."));
            if (!resumeFile.getOwner().getId().equals(candidateId)) {
                throw new ForbiddenOperationException("Cannot attach another user's file.");
            }
            profile.setResumeFile(resumeFile);
            profile.setResumeFileName(resumeFile.getOriginalFileName());
            profile.setResumeFileType(resumeFile.getContentType());
            profile.setResumeFileUrl("/api/files/" + resumeFile.getId());
        } else if (request.getResumeName() != null && !request.getResumeName().isBlank()) {
            profile.setResumeFileName(request.getResumeName().trim());
        }

        CandidateProfile savedProfile = candidateProfileRepository.save(profile);
        return DtoMapper.toUserDto(user, savedProfile, null);
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobDto> getActiveJobs(String search, String company, String workplace, String experience, String sortBy) {
        List<Job> activeJobs = jobRepository.findByStatusOrderByCreatedAtDesc(JobStatus.ACTIVE);
        String q = search != null ? search.trim().toLowerCase() : "";

        return activeJobs.stream()
            .filter(job -> {
                boolean matchSearch = q.isEmpty()
                    || job.getTitle().toLowerCase().contains(q)
                    || job.getCompany().toLowerCase().contains(q)
                    || (job.getLocation() != null && job.getLocation().toLowerCase().contains(q))
                    || job.getSkills().stream().anyMatch(s -> s.getSkillName().toLowerCase().contains(q));

                boolean matchCompany = company == null || company.equalsIgnoreCase("All")
                    || job.getCompany().equalsIgnoreCase(company.trim());

                boolean matchWorkplace = workplace == null || workplace.equalsIgnoreCase("All")
                    || job.getWorkplaceType().getLabel().equalsIgnoreCase(workplace.trim());

                boolean matchExp = experience == null || experience.equalsIgnoreCase("All")
                    || (job.getExperienceLevel() != null && job.getExperienceLevel().toLowerCase().contains(experience.trim().toLowerCase()));

                return matchSearch && matchCompany && matchWorkplace && matchExp;
            })
            .sorted((a, b) -> {
                if ("fee-high".equalsIgnoreCase(sortBy)) {
                    return b.getReferralFee().compareTo(a.getReferralFee());
                }
                if ("fee-low".equalsIgnoreCase(sortBy)) {
                    return a.getReferralFee().compareTo(b.getReferralFee());
                }
                return b.getCreatedAt().compareTo(a.getCreatedAt());
            })
            .map(job -> {
                ReferrerProfile refProfile = referrerProfileRepository.findByUser_Id(job.getReferrer().getId()).orElse(null);
                long count = applicationRepository.countByJob_Id(job.getId());
                return DtoMapper.toJobDto(job, refProfile, count);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public JobDtos.JobDto getJobDetails(Long jobId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));
        ReferrerProfile refProfile = referrerProfileRepository.findByUser_Id(job.getReferrer().getId()).orElse(null);
        long count = applicationRepository.countByJob_Id(job.getId());
        return DtoMapper.toJobDto(job, refProfile, count);
    }

    @Transactional
    public ApplicationDtos.ApplicationDto applyForJob(Long candidateId, Long jobId) {
        User candidate = getCandidateUser(candidateId);
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));

        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new BadRequestException("This vacancy is no longer active for applications.");
        }
        if (applicationRepository.existsByJob_IdAndCandidate_Id(jobId, candidateId)) {
            throw new ConflictException("You have already applied for this vacancy.");
        }

        JobApplication app = new JobApplication();
        app.setJob(job);
        app.setCandidate(candidate);
        app.setReferrer(job.getReferrer());
        app.setCurrentStatus(ApplicationStatus.REFERRAL_REQUESTED);
        app.setCertificateStatus(CertificateSummaryStatus.PENDING);
        app.setAssessmentStatus(AssessmentStatus.PENDING);
        app.setInterviewStatus(InterviewStatus.PENDING);

        ReferralRequest req = new ReferralRequest();
        req.setApplication(app);
        req.setReferralFeeAmount(job.getReferralFee());
        req.setDecisionStatus(ReferralDecisionStatus.PENDING);
        req.setPaymentStatus(PaymentEligibilityStatus.NOT_ELIGIBLE);
        req.setInternalPortalSubmitted(false);
        app.setReferralRequest(req);

        ApplicationStatusHistory initialHistory = new ApplicationStatusHistory();
        initialHistory.setApplication(app);
        initialHistory.setStageStatus(ApplicationStatus.REFERRAL_REQUESTED);
        initialHistory.setDescription("Candidate applied and requested referral.");
        initialHistory.setIsCompleted(true);
        initialHistory.setChangedBy(candidate);
        app.getStatusHistory().add(initialHistory);

        JobApplication saved = applicationRepository.save(app);

        notificationService.send(
            candidate,
            "Application Submitted",
            "You applied for " + job.getTitle() + " at " + job.getCompany() + ".",
            NotificationType.INFO,
            "/candidate/my-applications"
        );
        notificationService.send(
            job.getReferrer(),
            "New Candidate Application Received",
            candidate.getFullName() + " applied for " + job.getTitle() + ".",
            NotificationType.INFO,
            "/referrer/candidate-applications"
        );

        CandidateProfile candProfile = candidateProfileRepository.findByUser_Id(candidateId).orElse(null);
        ReferrerProfile refProfile = referrerProfileRepository.findByUser_Id(job.getReferrer().getId()).orElse(null);
        return DtoMapper.toApplicationDto(saved, candProfile, refProfile);
    }

    @Transactional(readOnly = true)
    public List<ApplicationDtos.ApplicationDto> getMyApplications(Long candidateId) {
        CandidateProfile candProfile = candidateProfileRepository.findByUser_Id(candidateId).orElse(null);
        return applicationRepository.findByCandidate_IdOrderByAppliedAtDesc(candidateId).stream()
            .map(app -> {
                ReferrerProfile refProfile = referrerProfileRepository.findByUser_Id(app.getReferrer().getId()).orElse(null);
                return DtoMapper.toApplicationDto(app, candProfile, refProfile);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<CertificateDtos.CertificateDto> getMyCertificates(Long candidateId) {
        return certificateRepository.findByCandidate_IdOrderByCreatedAtDesc(candidateId).stream()
            .map(DtoMapper::toCertificateDto)
            .toList();
    }

    @Transactional
    public CertificateDtos.CertificateDto addCertificate(Long candidateId, CertificateDtos.CertificateRequest request) {
        User candidate = getCandidateUser(candidateId);

        Certificate cert = new Certificate();
        cert.setCandidate(candidate);
        applyCertificateFields(cert, request, candidateId);
        cert.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
        cert.setReviewerNotes("Pending referrer review.");

        Certificate saved = certificateRepository.save(cert);

        CertificateVerificationHistory hist = new CertificateVerificationHistory();
        hist.setCertificate(saved);
        hist.setStatus(VerificationStatus.PENDING_VERIFICATION);
        hist.setNotes("Certificate uploaded by candidate.");
        hist.setReviewedBy(candidate);
        certificateHistoryRepository.save(hist);

        return DtoMapper.toCertificateDto(saved);
    }

    @Transactional
    public CertificateDtos.CertificateDto updateCertificate(Long candidateId, Long certId, CertificateDtos.CertificateRequest request) {
        User candidate = getCandidateUser(candidateId);
        Certificate cert = certificateRepository.findById(certId)
            .orElseThrow(() -> new ResourceNotFoundException("Certificate not found."));
        if (!cert.getCandidate().getId().equals(candidateId)) {
            throw new ForbiddenOperationException("You cannot modify another candidate's certificate.");
        }

        applyCertificateFields(cert, request, candidateId);
        cert.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
        cert.setVerifiedBy(null);
        cert.setVerifiedAt(null);
        cert.setReviewerNotes("Updated by candidate; pending referrer review.");

        Certificate saved = certificateRepository.save(cert);

        CertificateVerificationHistory hist = new CertificateVerificationHistory();
        hist.setCertificate(saved);
        hist.setStatus(VerificationStatus.PENDING_VERIFICATION);
        hist.setNotes("Certificate details updated and resubmitted by candidate.");
        hist.setReviewedBy(candidate);
        certificateHistoryRepository.save(hist);

        return DtoMapper.toCertificateDto(saved);
    }

    private void applyCertificateFields(Certificate cert, CertificateDtos.CertificateRequest request, Long candidateId) {
        cert.setCertificateName(request.getName().trim());
        cert.setIssuer(request.getIssuer().trim());
        cert.setIssueDate(request.getIssueDate());
        cert.setCredentialCode(request.getCertificateId().trim());
        cert.setVerificationUrl(request.getVerificationUrl().trim());

        if (request.getFileId() != null) {
            StoredFile file = storedFileRepository.findById(request.getFileId())
                .orElseThrow(() -> new ResourceNotFoundException("Uploaded certificate file not found."));
            if (!file.getOwner().getId().equals(candidateId)) {
                throw new ForbiddenOperationException("Cannot attach another user's file.");
            }
            cert.setStoredFile(file);
            cert.setFileName(file.getOriginalFileName());
            cert.setFileType(file.getContentType());
            cert.setFileSizeBytes(file.getFileSizeBytes());
            cert.setFileUrl("/api/files/" + file.getId());
        } else {
            cert.setFileName(
                request.getFileName() != null && !request.getFileName().isBlank()
                    ? request.getFileName().trim()
                    : "certificate-upload.pdf"
            );
            cert.setFileType(request.getFileType() != null ? request.getFileType() : "application/pdf");
        }
    }

    @Transactional(readOnly = true)
    public List<AssessmentDtos.AssessmentDto> getAssessmentsForCandidate() {
        // Security: Never expose correct answers or explanations to candidates
        return assessmentRepository.findByIsActiveTrueOrderByCreatedAtDesc().stream()
            .map(asm -> DtoMapper.toAssessmentDto(asm, false))
            .toList();
    }

    @Transactional(readOnly = true)
    public AssessmentDtos.AssessmentDto getAssessmentQuestionsForCandidate(Long assessmentId) {
        Assessment asm = assessmentRepository.findById(assessmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Assessment not found."));
        return DtoMapper.toAssessmentDto(asm, false);
    }

    @Transactional(readOnly = true)
    public List<AssessmentDtos.AssessmentResultDto> getMyAssessmentResults(Long candidateId) {
        return attemptRepository.findByCandidate_IdOrderBySubmittedAtDesc(candidateId).stream()
            .map(DtoMapper::toAssessmentResultDto)
            .toList();
    }

    @Transactional
    public AssessmentDtos.AssessmentResultDto submitAssessment(Long candidateId, Long assessmentId, AssessmentDtos.AssessmentSubmitRequest request) {
        User candidate = getCandidateUser(candidateId);
        Assessment asm = assessmentRepository.findById(assessmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Assessment not found."));
        if (asm.getQuestions().isEmpty()) {
            throw new BadRequestException("Assessment has no configured questions.");
        }

        long previousAttempts = attemptRepository.countByAssessment_IdAndCandidate_Id(assessmentId, candidateId);
        if (previousAttempts >= asm.getMaxAttempts()) {
            throw new BadRequestException("Maximum allowed attempts (" + asm.getMaxAttempts() + ") reached for this assessment.");
        }

        JobApplication linkedApp = null;
        if (request.getApplicationId() != null) {
            linkedApp = applicationRepository.findById(request.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Linked application not found."));
            if (!linkedApp.getCandidate().getId().equals(candidateId)) {
                throw new ForbiddenOperationException("Application does not belong to authenticated candidate.");
            }
        }

        Map<Long, AssessmentDtos.AnswerSubmission> submissionMap = new HashMap<>();
        if (request.getAnswers() != null) {
            for (AssessmentDtos.AnswerSubmission sub : request.getAnswers()) {
                submissionMap.put(sub.getQuestionId(), sub);
            }
        }

        AssessmentAttempt attempt = new AssessmentAttempt();
        attempt.setAssessment(asm);
        attempt.setCandidate(candidate);
        attempt.setApplication(linkedApp);
        attempt.setAttemptNumber((int) previousAttempts + 1);
        attempt.setTotalQuestions(asm.getQuestions().size());
        attempt.setStartedAt(LocalDateTime.now());
        attempt.setSubmittedAt(LocalDateTime.now());

        int correctCount = 0;
        for (AssessmentQuestion q : asm.getQuestions()) {
            AssessmentDtos.AnswerSubmission sub = submissionMap.get(q.getId());
            AssessmentQuestionOption selectedOpt = null;
            if (sub != null) {
                if (sub.getSelectedOptionId() != null) {
                    selectedOpt = q.getOptions().stream()
                        .filter(o -> o.getId().equals(sub.getSelectedOptionId()))
                        .findFirst()
                        .orElse(null);
                } else if (sub.getSelectedOptionIndex() != null
                    && sub.getSelectedOptionIndex() >= 0
                    && sub.getSelectedOptionIndex() < q.getOptions().size()) {
                    selectedOpt = q.getOptions().get(sub.getSelectedOptionIndex());
                }
            }

            boolean isCorrect = selectedOpt != null && Boolean.TRUE.equals(selectedOpt.getIsCorrect());
            if (isCorrect) {
                correctCount++;
            }

            AssessmentAttemptAnswer ans = new AssessmentAttemptAnswer();
            ans.setAttempt(attempt);
            ans.setQuestion(q);
            ans.setSelectedOption(selectedOpt);
            ans.setIsCorrect(isCorrect);
            attempt.getAnswers().add(ans);
        }

        BigDecimal scorePct = BigDecimal.valueOf(correctCount * 100.0 / asm.getQuestions().size())
            .setScale(2, RoundingMode.HALF_UP);
        boolean passed = scorePct.compareTo(asm.getPassingPercentage()) >= 0;

        attempt.setCorrectCount(correctCount);
        attempt.setScorePercentage(scorePct);
        attempt.setPassed(passed);
        AssessmentAttempt savedAttempt = attemptRepository.save(attempt);

        // Sync candidate's matching applications
        List<JobApplication> candidateApps = applicationRepository.findByCandidate_IdOrderByAppliedAtDesc(candidateId);
        for (JobApplication app : candidateApps) {
            boolean matchesJob = app.getJob().getAssessment() == null
                || app.getJob().getAssessment().getId().equals(assessmentId);
            if (matchesJob && (linkedApp == null || app.getId().equals(linkedApp.getId()))) {
                app.setAssessmentStatus(passed ? AssessmentStatus.PASSED : AssessmentStatus.FAILED);
                app.setAssessmentScore(scorePct);
                app.setAssessmentCompletedAt(LocalDateTime.now());
                if (passed && app.getCurrentStatus() == ApplicationStatus.REFERRAL_REQUESTED) {
                    app.setCurrentStatus(ApplicationStatus.UNDER_REFERRER_REVIEW);
                }
                applicationRepository.save(app);
            }
        }

        notificationService.send(
            candidate,
            passed ? "Assessment Passed" : "Assessment Completed",
            "You scored " + scorePct + "% on " + asm.getTitle() + ".",
            passed ? NotificationType.SUCCESS : NotificationType.WARNING,
            "/candidate/technical-assessment"
        );

        return DtoMapper.toAssessmentResultDto(savedAttempt);
    }

    @Transactional(readOnly = true)
    public List<InterviewDtos.MockInterviewQuestionDto> getMockInterviewQuestions(Long candidateId, Long jobId) {
        if (!attemptRepository.existsByCandidate_IdAndPassedTrue(candidateId)) {
            throw new ForbiddenOperationException("You must pass a Technical Assessment before accessing the Mock Interview.");
        }

        List<MockInterviewQuestion> questions = jobId != null
            ? interviewQuestionRepository.findByJob_IdAndIsActiveTrueOrderByDisplayOrderAsc(jobId)
            : List.of();
        if (questions.isEmpty()) {
            questions = interviewQuestionRepository.findByJobIsNullAndIsActiveTrueOrderByDisplayOrderAsc();
        }

        return questions.stream().map(q -> {
            InterviewDtos.MockInterviewQuestionDto dto = new InterviewDtos.MockInterviewQuestionDto();
            dto.setId(q.getId());
            dto.setJobId(q.getJob() != null ? q.getJob().getId() : null);
            dto.setQuestion(q.getQuestionText());
            dto.setFocus(q.getFocusArea());
            dto.setDisplayOrder(q.getDisplayOrder());
            return dto;
        }).toList();
    }

    @Transactional
    public InterviewDtos.MockInterviewReportDto submitMockInterview(Long candidateId, InterviewDtos.MockInterviewSubmitRequest request) {
        User candidate = getCandidateUser(candidateId);

        // Rule 7: Must pass technical assessment before mock interview
        if (!attemptRepository.existsByCandidate_IdAndPassedTrue(candidateId)) {
            throw new ForbiddenOperationException("Prerequisite not met: pass a Technical Assessment with 70%+ first.");
        }

        List<JobApplication> candidateApps = applicationRepository.findByCandidate_IdOrderByAppliedAtDesc(candidateId);
        JobApplication targetApp = null;
        if (request.getApplicationId() != null) {
            targetApp = applicationRepository.findById(request.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
            if (!targetApp.getCandidate().getId().equals(candidateId)) {
                throw new ForbiddenOperationException("Application does not belong to authenticated candidate.");
            }
        } else if (request.getJobId() != null) {
            targetApp = candidateApps.stream()
                .filter(a -> a.getJob().getId().equals(request.getJobId()))
                .findFirst()
                .orElse(null);
        }
        if (targetApp == null) {
            targetApp = candidateApps.stream()
                .filter(a -> a.getAssessmentStatus() == AssessmentStatus.PASSED)
                .findFirst()
                .orElseThrow(() -> new BadRequestException("No eligible application found for mock interview."));
        }

        MockInterviewSession session = new MockInterviewSession();
        session.setApplication(targetApp);
        session.setJob(targetApp.getJob());
        session.setCandidate(candidate);
        session.setResponseMode("VIDEO".equalsIgnoreCase(request.getResponseMode())
            ? InterviewResponseMode.VIDEO
            : InterviewResponseMode.TEXT);
        session.setStatus(InterviewSessionStatus.EVALUATED);
        session.setStartedAt(LocalDateTime.now());
        session.setCompletedAt(LocalDateTime.now());

        int totalWords = 0;
        int answeredCount = 0;
        if (request.getResponses() != null) {
            for (InterviewDtos.InterviewResponseInput r : request.getResponses()) {
                if (r.getQuestionId() == null) continue;
                MockInterviewQuestion question = interviewQuestionRepository.findById(r.getQuestionId()).orElse(null);
                if (question == null) continue;

                MockInterviewResponse resp = new MockInterviewResponse();
                resp.setSession(session);
                resp.setQuestion(question);
                resp.setTextAnswer(r.getTextAnswer());
                if (r.getVideoFileId() != null) {
                    StoredFile vf = storedFileRepository.findById(r.getVideoFileId()).orElse(null);
                    if (vf != null && vf.getOwner().getId().equals(candidateId)) {
                        resp.setVideoFile(vf);
                        resp.setVideoFileName(vf.getOriginalFileName());
                        resp.setVideoFileUrl("/api/files/" + vf.getId());
                    }
                } else {
                    resp.setVideoFileName(r.getVideoFileName());
                }
                session.getResponses().add(resp);

                if (r.getTextAnswer() != null && !r.getTextAnswer().isBlank()) {
                    answeredCount++;
                    totalWords += r.getTextAnswer().trim().split("\\s+").length;
                } else if (r.getVideoFileId() != null || (r.getVideoFileName() != null && !r.getVideoFileName().isBlank())) {
                    answeredCount++;
                    totalWords += 35;
                }
            }
        }

        // Clearly-labelled Simulated AI Evaluation based strictly on technical response completeness & structure
        // Does NOT evaluate appearance, accent, or inferred emotions
        int bonus = Math.min(18, (answeredCount * 3) + (totalWords / 25));
        BigDecimal techKnowledge = BigDecimal.valueOf(Math.min(96, 76 + bonus));
        BigDecimal answerRelevance = BigDecimal.valueOf(Math.min(95, 74 + bonus));
        BigDecimal conceptUnderstanding = BigDecimal.valueOf(Math.min(96, 75 + bonus));
        BigDecimal problemSolving = BigDecimal.valueOf(Math.min(94, 72 + bonus));
        BigDecimal commClarity = BigDecimal.valueOf(Math.min(95, 74 + bonus));
        BigDecimal overall = techKnowledge.add(answerRelevance).add(conceptUnderstanding).add(problemSolving).add(commClarity)
            .divide(BigDecimal.valueOf(5), 2, RoundingMode.HALF_UP);

        MockInterviewReport report = new MockInterviewReport();
        report.setSession(session);
        report.setOverallScore(overall);
        report.setTechnicalKnowledgeScore(techKnowledge);
        report.setAnswerRelevanceScore(answerRelevance);
        report.setConceptUnderstandingScore(conceptUnderstanding);
        report.setProblemSolvingScore(problemSolving);
        report.setCommunicationClarityScore(commClarity);
        report.setIsSimulated(true);
        report.setRecommendationSummary(
            "[SIMULATED AI DIAGNOSTIC] Candidate demonstrated "
                + (overall.compareTo(new BigDecimal("85.00")) >= 0 ? "strong" : "solid")
                + " technical articulation across " + Math.max(1, answeredCount)
                + " prompt(s). Ready for human referrer review."
        );

        addReportPoint(report, ReportPointType.STRENGTH, "Structured technical reasoning aligned with role competencies.", 1);
        addReportPoint(report, ReportPointType.STRENGTH, "Clear breakdown of architectural trade-offs and implementation reliability.", 2);
        addReportPoint(report, ReportPointType.IMPROVEMENT, "Include concrete quantitative latency/throughput metrics where applicable.", 1);
        addReportPoint(report, ReportPointType.IMPROVEMENT, "Mention automated integration test coverage for edge-case failure modes.", 2);

        session.setReport(report);
        MockInterviewSession savedSession = interviewSessionRepository.save(session);

        targetApp.setInterviewStatus(InterviewStatus.COMPLETED);
        targetApp.setInterviewScore(overall);
        targetApp.setInterviewCompletedAt(LocalDateTime.now());
        if (targetApp.getCurrentStatus() == ApplicationStatus.REFERRAL_REQUESTED) {
            targetApp.setCurrentStatus(ApplicationStatus.UNDER_REFERRER_REVIEW);
        }
        applicationRepository.save(targetApp);

        notificationService.send(
            targetApp.getReferrer(),
            "Candidate Mock Interview Completed",
            candidate.getFullName() + " completed the AI-assisted mock interview for " + targetApp.getJob().getTitle() + " (Simulated Score: " + overall + "/100).",
            NotificationType.INFO,
            "/referrer/manage-interviews"
        );

        return DtoMapper.toInterviewReportDto(savedSession);
    }

    @Transactional(readOnly = true)
    public List<InterviewDtos.MockInterviewReportDto> getMyInterviewReports(Long candidateId) {
        return interviewSessionRepository.findByCandidate_IdOrderByStartedAtDesc(candidateId).stream()
            .filter(s -> s.getReport() != null)
            .map(DtoMapper::toInterviewReportDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentDtos.PaymentDto> getMyPayments(Long candidateId) {
        return paymentRepository.findByCandidate_IdOrderByCreatedAtDesc(candidateId).stream()
            .map(DtoMapper::toPaymentDto)
            .toList();
    }

    @Transactional
    public PaymentDtos.PaymentDto processSimulatedPayment(Long candidateId, PaymentDtos.SimulatedPaymentRequest request) {
        User candidate = getCandidateUser(candidateId);
        JobApplication app = applicationRepository.findById(request.getApplicationId())
            .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!app.getCandidate().getId().equals(candidateId)) {
            throw new ForbiddenOperationException("You can only pay for your own referral applications.");
        }

        ReferralRequest req = app.getReferralRequest();
        if (req == null) {
            req = referralRequestRepository.findByApplication_Id(app.getId())
                .orElseThrow(() -> new BadRequestException("Referral request not initialized for this application."));
        }

        // Rule 10: Payment allowed ONLY after referrer approval
        if (req.getDecisionStatus() != ReferralDecisionStatus.APPROVED) {
            throw new BadRequestException("Payment is only allowed after the referrer has approved your referral request.");
        }

        // Prevent duplicate successful payments
        if (req.getPaymentStatus() == PaymentEligibilityStatus.PAID
            || paymentRepository.existsByReferralRequest_IdAndStatus(req.getId(), PaymentStatus.SUCCESSFUL)) {
            throw new ConflictException("Simulated referral fee has already been paid for this application.");
        }

        String digitsOnly = request.getCardNumber() != null ? request.getCardNumber().replaceAll("[^0-9]", "") : "";
        String last4 = digitsOnly.length() >= 4 ? digitsOnly.substring(digitsOnly.length() - 4) : "4242";

        Payment payment = new Payment();
        payment.setReferralRequest(req);
        payment.setApplication(app);
        payment.setCandidate(candidate);
        payment.setReferrer(app.getReferrer());
        payment.setTransactionReference("TXN-" + (100000 + new Random().nextInt(900000)));
        payment.setTransactionHash("tx_sim_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        payment.setAmount(req.getReferralFeeAmount());
        payment.setCurrency("USD");
        payment.setPaymentMethod(request.getMethod() != null && !request.getMethod().isBlank()
            ? request.getMethod().trim()
            : "Credit Card (Simulated)");
        payment.setCardLast4(last4);
        payment.setStatus(PaymentStatus.SUCCESSFUL);
        payment.setIsSimulated(true);
        payment.setReceiptNumber("RCPT-" + System.currentTimeMillis());
        payment.setReceiptUrl("#simulated-receipt");
        payment.setNotes("Simulated referral fee payment processed in sandbox mode.");
        payment.setPaidAt(LocalDateTime.now());

        Payment savedPayment = paymentRepository.save(payment);

        req.setPaymentStatus(PaymentEligibilityStatus.PAID);
        referralRequestRepository.save(req);

        app.setCurrentStatus(ApplicationStatus.PAYMENT_SUCCESSFUL);
        ApplicationStatusHistory payPendingHist = new ApplicationStatusHistory();
        payPendingHist.setApplication(app);
        payPendingHist.setStageStatus(ApplicationStatus.PAYMENT_PENDING);
        payPendingHist.setDescription("Simulated payment initiated.");
        payPendingHist.setIsCompleted(true);
        payPendingHist.setChangedBy(candidate);
        app.getStatusHistory().add(payPendingHist);

        ApplicationStatusHistory paySuccessHist = new ApplicationStatusHistory();
        paySuccessHist.setApplication(app);
        paySuccessHist.setStageStatus(ApplicationStatus.PAYMENT_SUCCESSFUL);
        paySuccessHist.setDescription("Simulated payment of $" + savedPayment.getAmount() + " confirmed.");
        paySuccessHist.setIsCompleted(true);
        paySuccessHist.setChangedBy(candidate);
        app.getStatusHistory().add(paySuccessHist);

        applicationRepository.save(app);

        notificationService.send(
            candidate,
            "Simulated Payment Successful!",
            "Your simulated referral fee ($" + savedPayment.getAmount() + ") for " + app.getJob().getTitle() + " succeeded. Referrer can now submit your referral.",
            NotificationType.SUCCESS,
            "/candidate/referral-tracking"
        );
        notificationService.send(
            app.getReferrer(),
            "Simulated Fee Paid by Candidate",
            candidate.getFullName() + " completed the $" + savedPayment.getAmount() + " simulated fee for " + app.getJob().getTitle() + ". Ready to submit to internal portal.",
            NotificationType.SUCCESS,
            "/referrer/referral-requests"
        );

        return DtoMapper.toPaymentDto(savedPayment);
    }

    private void addReportPoint(MockInterviewReport report, ReportPointType type, String content, int order) {
        MockInterviewReportPoint point = new MockInterviewReportPoint();
        point.setReport(report);
        point.setPointType(type);
        point.setContent(content);
        point.setDisplayOrder(order);
        report.getPoints().add(point);
    }

    private User getCandidateUser(Long candidateId) {
        User user = userRepository.findById(candidateId)
            .orElseThrow(() -> new ResourceNotFoundException("Candidate account not found."));
        if (user.getRole().getName() != RoleName.CANDIDATE) {
            throw new ForbiddenOperationException("User is not a candidate.");
        }
        return user;
    }
}
