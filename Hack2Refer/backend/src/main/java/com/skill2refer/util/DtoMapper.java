package com.skill2refer.util;

import com.skill2refer.dto.*;
import com.skill2refer.entity.*;

import java.math.BigDecimal;
import java.util.*;

public final class DtoMapper {

    private DtoMapper() {
    }

    public static AuthDtos.UserDto toUserDto(User user, CandidateProfile candidateProfile, ReferrerProfile referrerProfile) {
        AuthDtos.UserDto dto = new AuthDtos.UserDto();
        dto.setId(user.getId());
        dto.setName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().getName().toClientRole());
        dto.setStatus(user.getStatus().toClientStatus());
        dto.setAvatar(user.getAvatarUrl());
        dto.setBio(user.getBio());
        dto.setDeactivationReason(user.getDeactivationReason());
        dto.setCreatedAt(user.getCreatedAt());

        if (candidateProfile != null) {
            dto.setTitle(candidateProfile.getProfessionalTitle());
            dto.setEducation(candidateProfile.getEducation());
            dto.setExperienceYears(candidateProfile.getExperienceYears());
            dto.setSkills(candidateProfile.getSkills().stream().map(CandidateSkill::getSkillName).toList());
            dto.setResumeName(candidateProfile.getResumeFileName());
            dto.setResumeFileId(candidateProfile.getResumeFile() != null ? candidateProfile.getResumeFile().getId() : null);
            dto.setResumeUrl(candidateProfile.getResumeFile() != null
                ? "/api/files/" + candidateProfile.getResumeFile().getId()
                : candidateProfile.getResumeFileUrl());
        }

        if (referrerProfile != null) {
            dto.setReferrerCategory(referrerProfile.getReferrerCategory().getLabel());
            dto.setCompany(referrerProfile.getCompanyName());
            dto.setDesignation(referrerProfile.getDesignation());
            dto.setVerificationStatus(referrerProfile.getVerificationStatus().getLabel());
            dto.setVerificationReason(referrerProfile.getVerificationReason());
            dto.setVerifiedAt(referrerProfile.getVerifiedAt());
            dto.setVerifiedBy(referrerProfile.getVerifiedBy() != null ? referrerProfile.getVerifiedBy().getFullName() : null);
            dto.setProofName(referrerProfile.getProofFileName());
            dto.setProofFileId(referrerProfile.getProofFile() != null ? referrerProfile.getProofFile().getId() : null);
            dto.setProofUrl(referrerProfile.getProofFile() != null
                ? "/api/files/" + referrerProfile.getProofFile().getId()
                : referrerProfile.getProofFileUrl());
        }

        return dto;
    }

    public static JobDtos.JobDto toJobDto(Job job, ReferrerProfile referrerProfile, long applicantsCount) {
        JobDtos.JobDto dto = new JobDtos.JobDto();
        dto.setId(job.getId());
        dto.setTitle(job.getTitle());
        dto.setCompany(job.getCompany());
        dto.setReferrerId(job.getReferrer().getId());
        dto.setReferrerName(job.getReferrer().getFullName());
        dto.setReferrerCompany(referrerProfile != null ? referrerProfile.getCompanyName() : job.getCompany());
        dto.setReferrerDesignation(referrerProfile != null ? referrerProfile.getDesignation() : "Verified Referrer");
        dto.setLocation(job.getLocation());
        dto.setType(job.getJobType().getLabel());
        dto.setWorkplace(job.getWorkplaceType().getLabel());
        dto.setExperienceLevel(job.getExperienceLevel());
        dto.setExperienceRequirements(job.getExperienceRequirements());
        dto.setSalary(job.getSalaryRange());
        dto.setDescription(job.getDescription());
        dto.setRequiredSkills(job.getSkills().stream().map(JobSkill::getSkillName).toList());
        dto.setQualifications(job.getQualifications().stream().map(JobQualification::getQualificationText).toList());
        dto.setRequiredCertificates(job.getRequiredCertificates().stream().map(JobRequiredCertificate::getCertificateName).toList());
        if (job.getAssessment() != null) {
            dto.setAssessmentId(job.getAssessment().getId());
            dto.setAssessmentName(job.getAssessment().getTitle());
        }
        dto.setInterviewCriteria(job.getInterviewCriteria());
        dto.setReferralFee(job.getReferralFee());
        dto.setOpeningsCount(job.getOpeningsCount());
        dto.setStatus(job.getStatus().getLabel());
        dto.setApplicantsCount(applicantsCount);
        dto.setRemovalReason(job.getRemovalReason());
        dto.setCreatedAt(job.getCreatedAt());
        return dto;
    }

    public static ApplicationDtos.ApplicationDto toApplicationDto(
        JobApplication app,
        CandidateProfile candidateProfile,
        ReferrerProfile referrerProfile
    ) {
        ApplicationDtos.ApplicationDto dto = new ApplicationDtos.ApplicationDto();
        dto.setId(app.getId());
        dto.setJobId(app.getJob().getId());
        dto.setJobTitle(app.getJob().getTitle());
        dto.setCompany(app.getJob().getCompany());
        dto.setCandidateId(app.getCandidate().getId());
        dto.setCandidateName(app.getCandidate().getFullName());
        dto.setCandidateEmail(app.getCandidate().getEmail());
        if (candidateProfile != null) {
            dto.setCandidateTitle(candidateProfile.getProfessionalTitle());
            dto.setCandidateSkills(candidateProfile.getSkills().stream().map(CandidateSkill::getSkillName).toList());
            dto.setCandidateResumeName(candidateProfile.getResumeFileName());
            dto.setCandidateResumeFileId(candidateProfile.getResumeFile() != null ? candidateProfile.getResumeFile().getId() : null);
        }
        dto.setReferrerId(app.getReferrer().getId());
        dto.setReferrerName(app.getReferrer().getFullName());
        dto.setReferrerCompany(referrerProfile != null ? referrerProfile.getCompanyName() : app.getJob().getCompany());
        dto.setApplicationDate(app.getAppliedAt());
        dto.setStatus(app.getCurrentStatus().getLabel());
        dto.setCertificateStatus(app.getCertificateStatus().getLabel());
        dto.setAssessmentStatus(app.getAssessmentStatus().getLabel());
        dto.setAssessmentScore(app.getAssessmentScore());
        dto.setAssessmentDate(app.getAssessmentCompletedAt());
        dto.setInterviewStatus(app.getInterviewStatus().getLabel());
        dto.setInterviewScore(app.getInterviewScore());
        dto.setInterviewDate(app.getInterviewCompletedAt());

        ReferralRequest req = app.getReferralRequest();
        if (req != null) {
            dto.setReferralFee(req.getReferralFeeAmount());
            dto.setPaymentStatus(req.getPaymentStatus().getLabel());
            dto.setReferralSubmittedDate(req.getSubmittedToPortalAt());
            dto.setInternalReferenceCode(req.getInternalReferenceCode());
            dto.setFeedback(req.getReferrerFeedback());
            dto.setRejectionReason(req.getRejectionReason());
        } else {
            dto.setReferralFee(app.getJob().getReferralFee());
            dto.setPaymentStatus(PaymentEligibilityStatus.NOT_ELIGIBLE.getLabel());
        }

        List<ApplicationDtos.TimelineEventDto> timeline = app.getStatusHistory().stream().map(h -> {
            ApplicationDtos.TimelineEventDto ev = new ApplicationDtos.TimelineEventDto();
            ev.setStatus(h.getStageStatus().getLabel());
            ev.setDate(h.getChangedAt());
            ev.setDescription(h.getDescription());
            ev.setCompleted(Boolean.TRUE.equals(h.getIsCompleted()));
            ev.setActive(h.getStageStatus() == app.getCurrentStatus());
            return ev;
        }).toList();
        dto.setTimeline(timeline);

        return dto;
    }

    public static CertificateDtos.CertificateDto toCertificateDto(Certificate cert) {
        CertificateDtos.CertificateDto dto = new CertificateDtos.CertificateDto();
        dto.setId(cert.getId());
        dto.setCandidateId(cert.getCandidate().getId());
        dto.setCandidateName(cert.getCandidate().getFullName());
        dto.setName(cert.getCertificateName());
        dto.setIssuer(cert.getIssuer());
        dto.setIssueDate(cert.getIssueDate());
        dto.setCertificateId(cert.getCredentialCode());
        dto.setVerificationUrl(cert.getVerificationUrl());
        dto.setFileName(cert.getFileName());
        dto.setFileType(cert.getFileType());
        dto.setFileId(cert.getStoredFile() != null ? cert.getStoredFile().getId() : null);
        dto.setFileUrl(cert.getStoredFile() != null
            ? "/api/files/" + cert.getStoredFile().getId()
            : cert.getFileUrl());
        dto.setStatus(cert.getVerificationStatus().getLabel());
        dto.setVerifiedBy(cert.getVerifiedBy() != null ? cert.getVerifiedBy().getFullName() : null);
        dto.setVerifiedAt(cert.getVerifiedAt());
        dto.setNotes(cert.getReviewerNotes());
        dto.setCreatedAt(cert.getCreatedAt());
        return dto;
    }

    public static AssessmentDtos.AssessmentDto toAssessmentDto(Assessment asm, boolean includeCorrectAnswers) {
        AssessmentDtos.AssessmentDto dto = new AssessmentDtos.AssessmentDto();
        dto.setId(asm.getId());
        dto.setTitle(asm.getTitle());
        dto.setDescription(asm.getDescription());
        dto.setDurationMinutes(asm.getDurationMinutes());
        dto.setTotalMarks(asm.getTotalMarks());
        dto.setPassingPercentage(asm.getPassingPercentage());
        dto.setMaxAttempts(asm.getMaxAttempts());
        dto.setTotalQuestions(asm.getQuestions().size());
        dto.setCreatedByUserId(asm.getCreatedBy() != null ? asm.getCreatedBy().getId() : null);
        dto.setCreatedAt(asm.getCreatedAt());

        List<AssessmentDtos.AssessmentQuestionDto> qDtos = asm.getQuestions().stream().map(q -> {
            AssessmentDtos.AssessmentQuestionDto qDto = new AssessmentDtos.AssessmentQuestionDto();
            qDto.setId(q.getId());
            qDto.setQuestion(q.getQuestionText());
            qDto.setOptions(q.getOptions().stream().map(AssessmentQuestionOption::getOptionText).toList());
            qDto.setOptionItems(q.getOptions().stream()
                .map(o -> new AssessmentDtos.QuestionOptionDto(o.getId(), o.getOptionText()))
                .toList());

            if (includeCorrectAnswers) {
                qDto.setExplanation(q.getExplanation());
                int correctIdx = 0;
                for (int i = 0; i < q.getOptions().size(); i++) {
                    if (Boolean.TRUE.equals(q.getOptions().get(i).getIsCorrect())) {
                        correctIdx = i;
                        break;
                    }
                }
                qDto.setCorrectOptionIndex(correctIdx);
            }
            return qDto;
        }).toList();
        dto.setQuestions(qDtos);
        return dto;
    }

    public static AssessmentDtos.AssessmentResultDto toAssessmentResultDto(AssessmentAttempt attempt) {
        AssessmentDtos.AssessmentResultDto dto = new AssessmentDtos.AssessmentResultDto();
        dto.setId(attempt.getId());
        dto.setAssessmentId(attempt.getAssessment().getId());
        dto.setAssessmentTitle(attempt.getAssessment().getTitle());
        dto.setCandidateId(attempt.getCandidate().getId());
        dto.setApplicationId(attempt.getApplication() != null ? attempt.getApplication().getId() : null);
        dto.setAttemptNumber(attempt.getAttemptNumber());
        dto.setScore(attempt.getScorePercentage());
        dto.setPassed(attempt.getPassed());
        dto.setTotalQuestions(attempt.getTotalQuestions());
        dto.setCorrectCount(attempt.getCorrectCount());
        dto.setSubmittedAt(attempt.getSubmittedAt());
        return dto;
    }

    public static InterviewDtos.MockInterviewReportDto toInterviewReportDto(MockInterviewSession session) {
        MockInterviewReport report = session.getReport();
        InterviewDtos.MockInterviewReportDto dto = new InterviewDtos.MockInterviewReportDto();
        dto.setId(report != null ? report.getId() : session.getId());
        dto.setSessionId(session.getId());
        dto.setApplicationId(session.getApplication().getId());
        dto.setJobId(session.getJob().getId());
        dto.setJobTitle(session.getJob().getTitle());
        dto.setCandidateId(session.getCandidate().getId());
        dto.setCandidateName(session.getCandidate().getFullName());
        dto.setResponseMode(session.getResponseMode().name());
        dto.setReferrerReviewStatus(session.getReferrerReviewStatus());
        dto.setReferrerReviewNotes(session.getReferrerReviewNotes());
        dto.setReviewedAt(session.getReviewedAt());

        if (report != null) {
            dto.setOverallScore(report.getOverallScore());
            Map<String, BigDecimal> categories = new LinkedHashMap<>();
            categories.put("technicalKnowledge", report.getTechnicalKnowledgeScore());
            categories.put("answerRelevance", report.getAnswerRelevanceScore());
            categories.put("conceptUnderstanding", report.getConceptUnderstandingScore());
            categories.put("problemSolving", report.getProblemSolvingScore());
            categories.put("communicationClarity", report.getCommunicationClarityScore());
            dto.setCategories(categories);
            dto.setStrengths(report.getPoints().stream()
                .filter(p -> p.getPointType() == ReportPointType.STRENGTH)
                .map(MockInterviewReportPoint::getContent)
                .toList());
            dto.setImprovements(report.getPoints().stream()
                .filter(p -> p.getPointType() == ReportPointType.IMPROVEMENT)
                .map(MockInterviewReportPoint::getContent)
                .toList());
            dto.setRecommendations(report.getRecommendationSummary());
            dto.setSimulated(Boolean.TRUE.equals(report.getIsSimulated()));
            dto.setSimulationDisclaimer("Simulated AI diagnostic scorecard for technical practice & referrer review support only. Does not evaluate appearance, accent, or emotions.");
            dto.setCreatedAt(report.getCreatedAt());
        }
        return dto;
    }

    public static PaymentDtos.PaymentDto toPaymentDto(Payment p) {
        PaymentDtos.PaymentDto dto = new PaymentDtos.PaymentDto();
        dto.setId(p.getTransactionReference());
        dto.setNumericId(p.getId());
        dto.setReferralRequestId(p.getReferralRequest().getId());
        dto.setApplicationId(p.getApplication().getId());
        dto.setJobId(p.getApplication().getJob().getId());
        dto.setJobTitle(p.getApplication().getJob().getTitle());
        dto.setCompany(p.getApplication().getJob().getCompany());
        dto.setCandidateId(p.getCandidate().getId());
        dto.setCandidateName(p.getCandidate().getFullName());
        dto.setCandidateEmail(p.getCandidate().getEmail());
        dto.setReferrerId(p.getReferrer().getId());
        dto.setReferrerName(p.getReferrer().getFullName());
        dto.setReferrerEmail(p.getReferrer().getEmail());
        dto.setAmount(p.getAmount());
        dto.setCurrency(p.getCurrency());
        dto.setPaymentMethod(p.getPaymentMethod());
        dto.setCardNumberLast4(p.getCardLast4());
        dto.setStatus(p.getStatus().getLabel());
        dto.setSimulated(Boolean.TRUE.equals(p.getIsSimulated()));
        dto.setTransactionHash(p.getTransactionHash());
        dto.setReceiptNumber(p.getReceiptNumber());
        dto.setReceiptUrl(p.getReceiptUrl());
        dto.setNotes(p.getNotes());
        dto.setPaidAt(p.getPaidAt() != null ? p.getPaidAt() : p.getCreatedAt());
        return dto;
    }

    public static ComplaintDtos.ComplaintDto toComplaintDto(Complaint c) {
        ComplaintDtos.ComplaintDto dto = new ComplaintDtos.ComplaintDto();
        dto.setId(c.getId());
        dto.setSubmittedBy(c.getSubmittedBy().getFullName());
        dto.setUserEmail(c.getSubmittedBy().getEmail());
        dto.setUserRole(c.getSubmitterRole().toLowerCase());
        dto.setCategory(c.getCategory());
        dto.setSubject(c.getSubject());
        dto.setDescription(c.getDescription());
        dto.setPriority(c.getPriority().getLabel());
        dto.setStatus(c.getStatus().getLabel());
        dto.setAdminNotes(c.getAdminNotes());
        dto.setSubmittedAt(c.getSubmittedAt());
        dto.setUpdatedAt(c.getUpdatedAt());
        dto.setHistory(c.getHistory().stream().map(h -> {
            ComplaintDtos.ComplaintHistoryDto hd = new ComplaintDtos.ComplaintHistoryDto();
            hd.setStatus(h.getStatus().getLabel());
            hd.setUpdatedBy(h.getUpdatedByLabel());
            hd.setNote(h.getNote());
            hd.setDate(h.getCreatedAt());
            return hd;
        }).toList());
        return dto;
    }

    public static NotificationDtos.NotificationDto toNotificationDto(Notification n) {
        NotificationDtos.NotificationDto dto = new NotificationDtos.NotificationDto();
        dto.setId(n.getId());
        dto.setUserId(n.getUser().getId());
        dto.setTitle(n.getTitle());
        dto.setMessage(n.getMessage());
        dto.setType(n.getNotificationType().getLabel());
        dto.setLink(n.getActionLink());
        dto.setRead(Boolean.TRUE.equals(n.getIsRead()));
        dto.setCreatedAt(n.getCreatedAt());
        return dto;
    }
}
