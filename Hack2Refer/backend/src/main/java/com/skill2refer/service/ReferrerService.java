package com.skill2refer.service;

import com.skill2refer.dto.*;
import com.skill2refer.entity.*;
import com.skill2refer.exception.BadRequestException;
import com.skill2refer.exception.ForbiddenOperationException;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.*;
import com.skill2refer.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReferrerService {

    private final UserRepository userRepository;
    private final ReferrerProfileRepository referrerProfileRepository;
    private final ReferrerVerificationLogRepository verificationLogRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final StoredFileRepository storedFileRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final ReferralRequestRepository referralRequestRepository;
    private final CertificateRepository certificateRepository;
    private final CertificateVerificationHistoryRepository certificateHistoryRepository;
    private final AssessmentRepository assessmentRepository;
    private final MockInterviewQuestionRepository interviewQuestionRepository;
    private final MockInterviewSessionRepository interviewSessionRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;

    public ReferrerService(
        UserRepository userRepository,
        ReferrerProfileRepository referrerProfileRepository,
        ReferrerVerificationLogRepository verificationLogRepository,
        CandidateProfileRepository candidateProfileRepository,
        StoredFileRepository storedFileRepository,
        JobRepository jobRepository,
        JobApplicationRepository applicationRepository,
        ReferralRequestRepository referralRequestRepository,
        CertificateRepository certificateRepository,
        CertificateVerificationHistoryRepository certificateHistoryRepository,
        AssessmentRepository assessmentRepository,
        MockInterviewQuestionRepository interviewQuestionRepository,
        MockInterviewSessionRepository interviewSessionRepository,
        PaymentRepository paymentRepository,
        NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.referrerProfileRepository = referrerProfileRepository;
        this.verificationLogRepository = verificationLogRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.storedFileRepository = storedFileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.referralRequestRepository = referralRequestRepository;
        this.certificateRepository = certificateRepository;
        this.certificateHistoryRepository = certificateHistoryRepository;
        this.assessmentRepository = assessmentRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.interviewSessionRepository = interviewSessionRepository;
        this.paymentRepository = paymentRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserDto getProfile(Long referrerId) {
        User user = getReferrerUser(referrerId);
        ReferrerProfile profile = referrerProfileRepository.findByUser_Id(referrerId)
            .orElseThrow(() -> new ResourceNotFoundException("Referrer profile not found."));
        return DtoMapper.toUserDto(user, null, profile);
    }

    @Transactional
    public AuthDtos.UserDto updateProfile(Long referrerId, AuthDtos.UpdateProfileRequest request) {
        User user = getReferrerUser(referrerId);
        ReferrerProfile profile = referrerProfileRepository.findByUser_Id(referrerId)
            .orElseThrow(() -> new ResourceNotFoundException("Referrer profile not found."));

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setFullName(request.getName().trim());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio().trim());
        }
        userRepository.save(user);

        if (request.getCompany() != null && !request.getCompany().isBlank()) {
            profile.setCompanyName(request.getCompany().trim());
        }
        if (request.getDesignation() != null && !request.getDesignation().isBlank()) {
            profile.setDesignation(request.getDesignation().trim());
        }
        if (request.getProofFileId() != null) {
            StoredFile proofFile = storedFileRepository.findById(request.getProofFileId())
                .orElseThrow(() -> new ResourceNotFoundException("Uploaded proof file not found."));
            if (!proofFile.getOwner().getId().equals(referrerId)) {
                throw new ForbiddenOperationException("Cannot attach another user's proof document.");
            }
            profile.setProofFile(proofFile);
            profile.setProofFileName(proofFile.getOriginalFileName());
            profile.setProofFileType(proofFile.getContentType());
            profile.setProofFileUrl("/api/files/" + proofFile.getId());

            if (profile.getVerificationStatus() == VerificationStatus.ADDITIONAL_INFO_REQUIRED) {
                profile.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
                ReferrerVerificationLog log = new ReferrerVerificationLog();
                log.setReferrerProfile(profile);
                log.setAction(VerificationStatus.PENDING_VERIFICATION);
                log.setReason("Referrer resubmitted employment/authorization proof.");
                log.setPerformedBy(user);
                log.setPerformedByName(user.getFullName());
                log.setProofSnapshotName(proofFile.getOriginalFileName());
                log.setProofSnapshotUrl(profile.getProofFileUrl());
                verificationLogRepository.save(log);
            }
        } else if (request.getProofName() != null && !request.getProofName().isBlank()) {
            profile.setProofFileName(request.getProofName().trim());
        }

        // Strict invariant: Referrer can NEVER self-approve verificationStatus
        ReferrerProfile saved = referrerProfileRepository.save(profile);
        return DtoMapper.toUserDto(user, null, saved);
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobDto> getMyJobs(Long referrerId) {
        ReferrerProfile refProfile = referrerProfileRepository.findByUser_Id(referrerId).orElse(null);
        return jobRepository.findByReferrer_IdAndStatusNotOrderByCreatedAtDesc(referrerId, JobStatus.REMOVED).stream()
            .map(job -> DtoMapper.toJobDto(job, refProfile, applicationRepository.countByJob_Id(job.getId())))
            .toList();
    }

    @Transactional
    public JobDtos.JobDto createJob(Long referrerId, JobDtos.JobRequest request) {
        User referrer = getReferrerUser(referrerId);
        ReferrerProfile refProfile = requireVerifiedReferrer(referrerId);

        Job job = new Job();
        job.setReferrer(referrer);
        applyJobRequest(job, request);

        JobStatus requestedStatus = request.getStatus() != null
            ? JobStatus.fromLabel(request.getStatus())
            : JobStatus.ACTIVE;
        job.setStatus(requestedStatus == JobStatus.DRAFT ? JobStatus.DRAFT : JobStatus.ACTIVE);

        Job saved = jobRepository.save(job);
        return DtoMapper.toJobDto(saved, refProfile, 0);
    }

    @Transactional
    public JobDtos.JobDto updateJob(Long referrerId, Long jobId, JobDtos.JobRequest request) {
        ReferrerProfile refProfile = requireVerifiedReferrer(referrerId);
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));
        if (!job.getReferrer().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only modify your own job vacancies.");
        }

        applyJobRequest(job, request);
        if (request.getStatus() != null) {
            job.setStatus(JobStatus.fromLabel(request.getStatus()));
        }
        Job saved = jobRepository.save(job);
        return DtoMapper.toJobDto(saved, refProfile, applicationRepository.countByJob_Id(saved.getId()));
    }

    @Transactional
    public JobDtos.JobDto toggleJobStatus(Long referrerId, Long jobId) {
        ReferrerProfile refProfile = requireVerifiedReferrer(referrerId);
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));
        if (!job.getReferrer().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only update your own job vacancies.");
        }
        job.setStatus(job.getStatus() == JobStatus.ACTIVE ? JobStatus.CLOSED : JobStatus.ACTIVE);
        Job saved = jobRepository.save(job);
        return DtoMapper.toJobDto(saved, refProfile, applicationRepository.countByJob_Id(saved.getId()));
    }

    @Transactional
    public void deleteJob(Long referrerId, Long jobId) {
        requireVerifiedReferrer(referrerId);
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));
        if (!job.getReferrer().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only delete your own job vacancies.");
        }
        if (applicationRepository.countByJob_Id(jobId) > 0) {
            // Preserve existing applications & payment audit records by marking REMOVED
            job.setStatus(JobStatus.REMOVED);
            jobRepository.save(job);
        } else {
            jobRepository.delete(job);
        }
    }

    @Transactional(readOnly = true)
    public List<ApplicationDtos.ApplicationDto> getApplications(Long referrerId) {
        ReferrerProfile refProfile = referrerProfileRepository.findByUser_Id(referrerId).orElse(null);
        return applicationRepository.findByReferrer_IdOrderByAppliedAtDesc(referrerId).stream()
            .map(app -> {
                CandidateProfile candProfile = candidateProfileRepository.findByUser_Id(app.getCandidate().getId()).orElse(null);
                return DtoMapper.toApplicationDto(app, candProfile, refProfile);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<CertificateDtos.CertificateDto> getCertificatesForReferrer(Long referrerId) {
        List<Long> candidateIds = applicationRepository.findByReferrer_IdOrderByAppliedAtDesc(referrerId).stream()
            .map(app -> app.getCandidate().getId())
            .distinct()
            .toList();
        if (candidateIds.isEmpty()) {
            return List.of();
        }
        return certificateRepository.findByCandidate_IdInOrderByCreatedAtDesc(candidateIds).stream()
            .map(DtoMapper::toCertificateDto)
            .toList();
    }

    @Transactional
    public CertificateDtos.CertificateDto verifyCertificate(Long referrerId, Long certId, CertificateDtos.CertificateVerifyRequest request) {
        User referrer = getReferrerUser(referrerId);
        requireVerifiedReferrer(referrerId);

        Certificate cert = certificateRepository.findById(certId)
            .orElseThrow(() -> new ResourceNotFoundException("Certificate not found."));

        // Ensure candidate has an application assigned to this referrer
        List<JobApplication> referrerApps = applicationRepository.findByReferrer_IdOrderByAppliedAtDesc(referrerId).stream()
            .filter(app -> app.getCandidate().getId().equals(cert.getCandidate().getId()))
            .toList();
        if (referrerApps.isEmpty()) {
            throw new ForbiddenOperationException("You can only verify certificates for candidates who applied to your vacancies.");
        }

        VerificationStatus newStatus = VerificationStatus.fromLabel(request.getStatus());
        if (newStatus != VerificationStatus.APPROVED
            && newStatus != VerificationStatus.REJECTED
            && newStatus != VerificationStatus.ADDITIONAL_INFO_REQUIRED) {
            throw new BadRequestException("Unsupported certificate verification status: " + request.getStatus());
        }

        cert.setVerificationStatus(newStatus);
        cert.setVerifiedBy(referrer);
        cert.setVerifiedAt(LocalDateTime.now());
        if (request.getNotes() != null && !request.getNotes().isBlank()) {
            cert.setReviewerNotes(request.getNotes().trim());
        }
        Certificate savedCert = certificateRepository.save(cert);

        CertificateVerificationHistory hist = new CertificateVerificationHistory();
        hist.setCertificate(savedCert);
        hist.setStatus(newStatus);
        hist.setNotes(savedCert.getReviewerNotes());
        hist.setReviewedBy(referrer);
        certificateHistoryRepository.save(hist);

        // Sync candidate's active applications belonging to this referrer
        boolean approved = newStatus == VerificationStatus.APPROVED;
        CertificateSummaryStatus summaryStatus = switch (newStatus) {
            case APPROVED -> CertificateSummaryStatus.VERIFIED;
            case REJECTED -> CertificateSummaryStatus.REJECTED;
            case ADDITIONAL_INFO_REQUIRED -> CertificateSummaryStatus.ADDITIONAL_INFO_REQUIRED;
            default -> CertificateSummaryStatus.PENDING;
        };

        for (JobApplication app : referrerApps) {
            app.setCertificateStatus(summaryStatus);
            if (approved && app.getCurrentStatus() == ApplicationStatus.REFERRAL_REQUESTED) {
                app.setCurrentStatus(ApplicationStatus.UNDER_REFERRER_REVIEW);
                ApplicationStatusHistory reviewHist = new ApplicationStatusHistory();
                reviewHist.setApplication(app);
                reviewHist.setStageStatus(ApplicationStatus.UNDER_REFERRER_REVIEW);
                reviewHist.setDescription("Referrer verified external certificates and opened review.");
                reviewHist.setIsCompleted(true);
                reviewHist.setChangedBy(referrer);
                app.getStatusHistory().add(reviewHist);
            }
            applicationRepository.save(app);
        }

        notificationService.send(
            cert.getCandidate(),
            "Certificate Status: " + newStatus.getLabel(),
            "Your certificate \"" + cert.getCertificateName() + "\" was marked as \"" + newStatus.getLabel() + "\" by " + referrer.getFullName() + ".",
            approved ? NotificationType.SUCCESS : NotificationType.WARNING,
            "/candidate/my-certificates"
        );

        return DtoMapper.toCertificateDto(savedCert);
    }

    @Transactional(readOnly = true)
    public List<AssessmentDtos.AssessmentDto> getAssessmentsForReferrer() {
        return assessmentRepository.findByIsActiveTrueOrderByCreatedAtDesc().stream()
            .map(asm -> DtoMapper.toAssessmentDto(asm, true))
            .toList();
    }

    @Transactional
    public AssessmentDtos.AssessmentDto createAssessment(Long referrerId, AssessmentDtos.AssessmentRequest request) {
        User referrer = getReferrerUser(referrerId);
        requireVerifiedReferrer(referrerId);

        Assessment asm = new Assessment();
        asm.setCreatedBy(referrer);
        applyAssessmentRequest(asm, request);
        Assessment saved = assessmentRepository.save(asm);
        return DtoMapper.toAssessmentDto(saved, true);
    }

    @Transactional
    public AssessmentDtos.AssessmentDto updateAssessment(Long referrerId, Long assessmentId, AssessmentDtos.AssessmentRequest request) {
        requireVerifiedReferrer(referrerId);
        Assessment asm = assessmentRepository.findById(assessmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Assessment not found."));
        if (asm.getCreatedBy() != null && !asm.getCreatedBy().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only edit assessments you created.");
        }
        applyAssessmentRequest(asm, request);
        Assessment saved = assessmentRepository.save(asm);
        return DtoMapper.toAssessmentDto(saved, true);
    }

    @Transactional
    public void deleteAssessment(Long referrerId, Long assessmentId) {
        requireVerifiedReferrer(referrerId);
        Assessment asm = assessmentRepository.findById(assessmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Assessment not found."));
        if (asm.getCreatedBy() != null && !asm.getCreatedBy().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only delete assessments you created.");
        }
        asm.setIsActive(false);
        assessmentRepository.save(asm);
    }

    @Transactional(readOnly = true)
    public List<InterviewDtos.MockInterviewReportDto> getInterviewReportsForReferrer(Long referrerId) {
        return interviewSessionRepository.findByJob_Referrer_IdOrderByStartedAtDesc(referrerId).stream()
            .filter(s -> s.getReport() != null)
            .map(DtoMapper::toInterviewReportDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<InterviewDtos.MockInterviewQuestionDto> getJobInterviewQuestions(Long referrerId, Long jobId) {
        List<MockInterviewQuestion> list = jobId != null
            ? interviewQuestionRepository.findByJob_IdAndIsActiveTrueOrderByDisplayOrderAsc(jobId)
            : interviewQuestionRepository.findByJobIsNullAndIsActiveTrueOrderByDisplayOrderAsc();
        return list.stream().map(q -> {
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
    public InterviewDtos.MockInterviewQuestionDto addInterviewQuestion(Long referrerId, InterviewDtos.MockInterviewQuestionRequest request) {
        requireVerifiedReferrer(referrerId);
        Job job = null;
        if (request.getJobId() != null) {
            job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));
            if (!job.getReferrer().getId().equals(referrerId)) {
                throw new ForbiddenOperationException("You can only configure interview questions for your own vacancies.");
            }
        }

        MockInterviewQuestion q = new MockInterviewQuestion();
        q.setJob(job);
        q.setQuestionText(request.getQuestion().trim());
        q.setFocusArea(request.getFocus().trim());
        q.setDisplayOrder(1);
        q.setIsActive(true);
        MockInterviewQuestion saved = interviewQuestionRepository.save(q);

        InterviewDtos.MockInterviewQuestionDto dto = new InterviewDtos.MockInterviewQuestionDto();
        dto.setId(saved.getId());
        dto.setJobId(job != null ? job.getId() : null);
        dto.setQuestion(saved.getQuestionText());
        dto.setFocus(saved.getFocusArea());
        dto.setDisplayOrder(saved.getDisplayOrder());
        return dto;
    }

    @Transactional
    public InterviewDtos.MockInterviewReportDto reviewInterviewSession(
        Long referrerId,
        Long sessionId,
        InterviewDtos.MockInterviewReviewRequest request
    ) {
        requireVerifiedReferrer(referrerId);
        MockInterviewSession session = interviewSessionRepository.findById(sessionId)
            .orElseThrow(() -> new ResourceNotFoundException("Interview session not found."));
        if (!session.getJob().getReferrer().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only review interviews for your own job vacancies.");
        }
        session.setReferrerReviewStatus(request.getReviewStatus().trim());
        session.setReferrerReviewNotes(request.getReviewNotes() != null ? request.getReviewNotes().trim() : null);
        session.setReviewedAt(LocalDateTime.now());
        return DtoMapper.toInterviewReportDto(interviewSessionRepository.save(session));
    }

    @Transactional
    public ApplicationDtos.ApplicationDto decideReferral(Long referrerId, Long applicationId, ApplicationDtos.ReferralDecisionRequest request) {
        User referrer = getReferrerUser(referrerId);
        ReferrerProfile refProfile = requireVerifiedReferrer(referrerId);

        JobApplication app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        if (!app.getReferrer().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only decide referral requests for your own vacancies.");
        }

        ReferralRequest req = app.getReferralRequest();
        if (req == null) {
            req = new ReferralRequest();
            req.setApplication(app);
            req.setReferralFeeAmount(app.getJob().getReferralFee());
            app.setReferralRequest(req);
        }

        boolean approve = "Approve".equalsIgnoreCase(request.getDecision()) || "Approved".equalsIgnoreCase(request.getDecision());
        req.setDecidedBy(referrer);
        req.setDecidedAt(LocalDateTime.now());

        if (approve) {
            req.setDecisionStatus(ReferralDecisionStatus.APPROVED);
            req.setPaymentStatus(PaymentEligibilityStatus.PENDING);
            req.setReferrerFeedback(
                request.getFeedback() != null && !request.getFeedback().isBlank()
                    ? request.getFeedback().trim()
                    : "Candidate meets technical requirements. Referral approved!"
            );
            req.setRejectionReason(null);

            app.setCurrentStatus(ApplicationStatus.APPROVED);

            ApplicationStatusHistory approvedHist = new ApplicationStatusHistory();
            approvedHist.setApplication(app);
            approvedHist.setStageStatus(ApplicationStatus.APPROVED);
            approvedHist.setDescription("Referrer approved referral request.");
            approvedHist.setIsCompleted(true);
            approvedHist.setChangedBy(referrer);
            app.getStatusHistory().add(approvedHist);

            ApplicationStatusHistory payPendingHist = new ApplicationStatusHistory();
            payPendingHist.setApplication(app);
            payPendingHist.setStageStatus(ApplicationStatus.PAYMENT_PENDING);
            payPendingHist.setDescription("Candidate can now complete simulated referral fee payment.");
            payPendingHist.setIsCompleted(false);
            payPendingHist.setChangedBy(referrer);
            app.getStatusHistory().add(payPendingHist);

            notificationService.send(
                app.getCandidate(),
                "Referral Request Approved!",
                referrer.getFullName() + " approved your referral request for " + app.getJob().getTitle() + ". Please proceed to simulated payment.",
                NotificationType.SUCCESS,
                "/candidate/payments"
            );
        } else {
            String reason = request.getReason() != null && !request.getReason().isBlank()
                ? request.getReason().trim()
                : "Candidate does not currently meet role requirements.";
            req.setDecisionStatus(ReferralDecisionStatus.REJECTED);
            req.setPaymentStatus(PaymentEligibilityStatus.NOT_ELIGIBLE);
            req.setRejectionReason(reason);
            req.setReferrerFeedback(request.getFeedback() != null ? request.getFeedback().trim() : "");

            app.setCurrentStatus(ApplicationStatus.REJECTED);

            ApplicationStatusHistory rejectHist = new ApplicationStatusHistory();
            rejectHist.setApplication(app);
            rejectHist.setStageStatus(ApplicationStatus.REJECTED);
            rejectHist.setDescription("Referral rejected: " + reason);
            rejectHist.setIsCompleted(true);
            rejectHist.setChangedBy(referrer);
            app.getStatusHistory().add(rejectHist);

            notificationService.send(
                app.getCandidate(),
                "Referral Request Update",
                referrer.getFullName() + " reviewed your referral request for " + app.getJob().getTitle() + ": " + reason,
                NotificationType.ERROR,
                "/candidate/referral-tracking"
            );
        }

        JobApplication saved = applicationRepository.save(app);
        CandidateProfile candProfile = candidateProfileRepository.findByUser_Id(app.getCandidate().getId()).orElse(null);
        return DtoMapper.toApplicationDto(saved, candProfile, refProfile);
    }

    @Transactional
    public ApplicationDtos.ApplicationDto markReferralSubmitted(
        Long referrerId,
        Long applicationId,
        ApplicationDtos.ReferralSubmitRequest request
    ) {
        User referrer = getReferrerUser(referrerId);
        ReferrerProfile refProfile = requireVerifiedReferrer(referrerId);

        JobApplication app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        if (!app.getReferrer().getId().equals(referrerId)) {
            throw new ForbiddenOperationException("You can only submit referrals for your own vacancies.");
        }

        ReferralRequest req = app.getReferralRequest();
        if (req == null || req.getDecisionStatus() != ReferralDecisionStatus.APPROVED) {
            throw new BadRequestException("Referral must be approved before submission.");
        }
        // Rule 11: Payment success must be recorded before referrer can mark referral as submitted
        boolean hasSuccessfulPayment = req.getPaymentStatus() == PaymentEligibilityStatus.PAID
            && paymentRepository.existsByReferralRequest_IdAndStatus(req.getId(), PaymentStatus.SUCCESSFUL);
        if (!hasSuccessfulPayment) {
            throw new BadRequestException("Simulated payment must succeed before marking this referral as submitted.");
        }

        req.setInternalPortalSubmitted(true);
        req.setSubmittedToPortalAt(LocalDateTime.now());
        if (request != null && request.getInternalReferenceCode() != null && !request.getInternalReferenceCode().isBlank()) {
            req.setInternalReferenceCode(request.getInternalReferenceCode().trim());
        } else if (req.getInternalReferenceCode() == null) {
            req.setInternalReferenceCode("REF-" + app.getId() + "-" + System.currentTimeMillis() % 10000);
        }
        referralRequestRepository.save(req);

        app.setCurrentStatus(ApplicationStatus.REFERRAL_SUBMITTED);
        ApplicationStatusHistory submittedHist = new ApplicationStatusHistory();
        submittedHist.setApplication(app);
        submittedHist.setStageStatus(ApplicationStatus.REFERRAL_SUBMITTED);
        submittedHist.setDescription(referrer.getFullName() + " submitted candidate into " + app.getJob().getCompany() + " internal referral portal.");
        submittedHist.setIsCompleted(true);
        submittedHist.setChangedBy(referrer);
        app.getStatusHistory().add(submittedHist);

        JobApplication saved = applicationRepository.save(app);

        notificationService.send(
            app.getCandidate(),
            "Referral Submitted to " + app.getJob().getCompany() + "!",
            referrer.getFullName() + " marked your referral for " + app.getJob().getTitle() + " as submitted to the internal portal.",
            NotificationType.SUCCESS,
            "/candidate/referral-tracking"
        );

        CandidateProfile candProfile = candidateProfileRepository.findByUser_Id(app.getCandidate().getId()).orElse(null);
        return DtoMapper.toApplicationDto(saved, candProfile, refProfile);
    }

    private void applyJobRequest(Job job, JobDtos.JobRequest request) {
        job.setTitle(request.getTitle().trim());
        job.setCompany(request.getCompany().trim());
        job.setLocation(request.getLocation() != null ? request.getLocation().trim() : "Remote");
        job.setWorkplaceType(WorkplaceType.fromLabel(request.getWorkplace()));
        job.setJobType(JobType.fromLabel(request.getType()));
        job.setExperienceLevel(request.getExperienceLevel());
        job.setExperienceRequirements(request.getExperienceRequirements());
        job.setSalaryRange(request.getSalary().trim());
        job.setDescription(request.getDescription().trim());
        job.setInterviewCriteria(request.getInterviewCriteria());
        job.setReferralFee(request.getReferralFee() != null ? request.getReferralFee() : new BigDecimal("100.00"));
        job.setOpeningsCount(request.getOpeningsCount() != null ? request.getOpeningsCount() : 1);

        if (request.getAssessmentId() != null) {
            Assessment asm = assessmentRepository.findById(request.getAssessmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Assigned assessment not found."));
            job.setAssessment(asm);
        }

        job.replaceSkills(request.getRequiredSkills());
        job.replaceQualifications(request.getQualifications());
        job.replaceRequiredCertificates(request.getRequiredCertificates());
    }

    private void applyAssessmentRequest(Assessment asm, AssessmentDtos.AssessmentRequest request) {
        asm.setTitle(request.getTitle().trim());
        asm.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        asm.setDurationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 15);
        asm.setTotalMarks(request.getTotalMarks() != null ? request.getTotalMarks() : 100);
        asm.setPassingPercentage(request.getPassingPercentage() != null ? request.getPassingPercentage() : new BigDecimal("70.00"));
        asm.setMaxAttempts(request.getMaxAttempts() != null ? request.getMaxAttempts() : 2);
        asm.setIsActive(true);

        List<AssessmentQuestion> builtQuestions = new ArrayList<>();
        int qOrder = 1;
        for (AssessmentDtos.QuestionInput qIn : request.getQuestions()) {
            if (qIn.getOptions() == null || qIn.getOptions().size() != 4) {
                throw new BadRequestException("Each MCQ question must contain exactly 4 options.");
            }
            if (qIn.getCorrectOptionIndex() < 0 || qIn.getCorrectOptionIndex() >= 4) {
                throw new BadRequestException("Correct option index must be between 0 and 3.");
            }
            AssessmentQuestion q = new AssessmentQuestion();
            q.setAssessment(asm);
            q.setQuestionText(qIn.getQuestion().trim());
            q.setExplanation(qIn.getExplanation());
            q.setMarks(1);
            q.setQuestionOrder(qOrder++);

            List<AssessmentQuestionOption> optEntities = new ArrayList<>();
            for (int i = 0; i < qIn.getOptions().size(); i++) {
                AssessmentQuestionOption opt = new AssessmentQuestionOption();
                opt.setQuestion(q);
                opt.setOptionText(qIn.getOptions().get(i).trim());
                opt.setIsCorrect(i == qIn.getCorrectOptionIndex());
                opt.setOptionOrder(i + 1);
                optEntities.add(opt);
            }
            q.setOptions(optEntities);
            builtQuestions.add(q);
        }

        asm.getQuestions().clear();
        asm.getQuestions().addAll(builtQuestions);
    }

    private ReferrerProfile requireVerifiedReferrer(Long referrerId) {
        ReferrerProfile profile = referrerProfileRepository.findByUser_Id(referrerId)
            .orElseThrow(() -> new ResourceNotFoundException("Referrer profile not found."));
        if (profile.getVerificationStatus() != VerificationStatus.APPROVED) {
            throw new ForbiddenOperationException("Only verified referrers can perform this operation. Current status: " + profile.getVerificationStatus().getLabel());
        }
        return profile;
    }

    private User getReferrerUser(Long referrerId) {
        User user = userRepository.findById(referrerId)
            .orElseThrow(() -> new ResourceNotFoundException("Referrer account not found."));
        if (user.getRole().getName() != RoleName.REFERRER) {
            throw new ForbiddenOperationException("User is not a referrer.");
        }
        return user;
    }
}
