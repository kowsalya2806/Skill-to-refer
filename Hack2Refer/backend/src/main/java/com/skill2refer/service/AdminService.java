package com.skill2refer.service;

import com.skill2refer.dto.*;
import com.skill2refer.entity.*;
import com.skill2refer.exception.BadRequestException;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.*;
import com.skill2refer.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ReferrerProfileRepository referrerProfileRepository;
    private final ReferrerVerificationLogRepository verificationLogRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final NotificationService notificationService;

    public AdminService(
        UserRepository userRepository,
        CandidateProfileRepository candidateProfileRepository,
        ReferrerProfileRepository referrerProfileRepository,
        ReferrerVerificationLogRepository verificationLogRepository,
        JobRepository jobRepository,
        JobApplicationRepository applicationRepository,
        PaymentRepository paymentRepository,
        ComplaintRepository complaintRepository,
        NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.referrerProfileRepository = referrerProfileRepository;
        this.verificationLogRepository = verificationLogRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.paymentRepository = paymentRepository;
        this.complaintRepository = complaintRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserDto getAdminProfile(Long adminId) {
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        return DtoMapper.toUserDto(admin, null, null);
    }

    @Transactional
    public AuthDtos.UserDto updateAdminProfile(Long adminId, AuthDtos.UpdateProfileRequest request) {
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        if (request.getName() != null && !request.getName().isBlank()) {
            admin.setFullName(request.getName().trim());
        }
        if (request.getAvatar() != null && !request.getAvatar().isBlank()) {
            admin.setAvatarUrl(request.getAvatar().trim());
        }
        if (request.getBio() != null) {
            admin.setBio(request.getBio().trim());
        }
        return DtoMapper.toUserDto(userRepository.save(admin), null, null);
    }

    @Transactional(readOnly = true)
    public AdminDtos.AdminDashboardDto getDashboardStats() {
        AdminDtos.AdminDashboardDto dto = new AdminDtos.AdminDashboardDto();
        dto.setTotalUsers(userRepository.count());
        dto.setTotalCandidates(userRepository.countByRole_Name(RoleName.CANDIDATE));
        dto.setTotalReferrers(userRepository.countByRole_Name(RoleName.REFERRER));
        dto.setVerifiedReferrers(referrerProfileRepository.countByVerificationStatus(VerificationStatus.APPROVED));
        dto.setPendingReferrers(referrerProfileRepository.countByVerificationStatus(VerificationStatus.PENDING_VERIFICATION));
        dto.setRejectedRevokedReferrers(referrerProfileRepository.countByVerificationStatusIn(
            List.of(VerificationStatus.REJECTED, VerificationStatus.REVOKED)
        ));
        dto.setTotalJobs(jobRepository.countByStatusNot(JobStatus.REMOVED));
        dto.setActiveJobs(jobRepository.countByStatus(JobStatus.ACTIVE));
        dto.setTotalApplications(applicationRepository.count());
        dto.setPendingReferralRequests(applicationRepository.countByCurrentStatusIn(
            List.of(ApplicationStatus.REFERRAL_REQUESTED, ApplicationStatus.UNDER_REFERRER_REVIEW, ApplicationStatus.APPROVED)
        ));
        dto.setCompletedReferrals(applicationRepository.countByCurrentStatus(ApplicationStatus.REFERRAL_SUBMITTED));

        List<Payment> allPayments = paymentRepository.findAllByOrderByCreatedAtDesc();
        long successfulCount = allPayments.stream().filter(p -> p.getStatus() == PaymentStatus.SUCCESSFUL).count();
        BigDecimal totalRevenue = allPayments.stream()
            .filter(p -> p.getStatus() == PaymentStatus.SUCCESSFUL)
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setSuccessfulPaymentsCount(successfulCount);
        dto.setTotalSimulatedRevenue(totalRevenue);

        dto.setOpenComplaintsCount(complaintRepository.countByStatusIn(
            List.of(ComplaintStatus.OPEN, ComplaintStatus.UNDER_REVIEW)
        ));
        dto.setTotalComplaintsCount(complaintRepository.count());
        return dto;
    }

    @Transactional(readOnly = true)
    public List<AuthDtos.UserDto> getAllUsers(String search, String role, String status) {
        String q = search != null ? search.trim().toLowerCase() : "";
        return userRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(u -> {
                CandidateProfile cp = u.getRole().getName() == RoleName.CANDIDATE
                    ? candidateProfileRepository.findByUser_Id(u.getId()).orElse(null) : null;
                ReferrerProfile rp = u.getRole().getName() == RoleName.REFERRER
                    ? referrerProfileRepository.findByUser_Id(u.getId()).orElse(null) : null;
                return DtoMapper.toUserDto(u, cp, rp);
            })
            .filter(u -> {
                boolean matchQ = q.isEmpty()
                    || u.getName().toLowerCase().contains(q)
                    || u.getEmail().toLowerCase().contains(q)
                    || (u.getCompany() != null && u.getCompany().toLowerCase().contains(q));
                boolean matchRole = role == null || role.equalsIgnoreCase("All")
                    || u.getRole().equalsIgnoreCase(role.trim());
                boolean matchStatus = status == null || status.equalsIgnoreCase("All")
                    || u.getStatus().equalsIgnoreCase(status.trim());
                return matchQ && matchRole && matchStatus;
            })
            .toList();
    }

    @Transactional
    public AuthDtos.UserDto toggleUserStatus(Long adminId, Long targetUserId, AdminDtos.UserStatusUpdateRequest request) {
        if (adminId.equals(targetUserId)) {
            throw new BadRequestException("Administrators cannot deactivate their own active account.");
        }
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        User target = userRepository.findById(targetUserId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (target.getStatus() == AccountStatus.ACTIVE) {
            target.setStatus(AccountStatus.DEACTIVATED);
            target.setDeactivationReason(request != null ? request.getReason() : null);
            target.setDeactivatedAt(LocalDateTime.now());
            target.setDeactivatedBy(admin);
        } else {
            target.setStatus(AccountStatus.ACTIVE);
            target.setDeactivationReason(null);
            target.setDeactivatedAt(null);
            target.setDeactivatedBy(null);
        }

        User saved = userRepository.save(target);
        CandidateProfile cp = saved.getRole().getName() == RoleName.CANDIDATE
            ? candidateProfileRepository.findByUser_Id(saved.getId()).orElse(null) : null;
        ReferrerProfile rp = saved.getRole().getName() == RoleName.REFERRER
            ? referrerProfileRepository.findByUser_Id(saved.getId()).orElse(null) : null;
        return DtoMapper.toUserDto(saved, cp, rp);
    }

    @Transactional(readOnly = true)
    public List<AuthDtos.UserDto> getReferrers(String search, String status) {
        return getAllUsers(search, "referrer", "All").stream()
            .filter(u -> status == null || status.equalsIgnoreCase("All")
                || (u.getVerificationStatus() != null && u.getVerificationStatus().equalsIgnoreCase(status.trim())))
            .toList();
    }

    @Transactional
    public AuthDtos.UserDto verifyReferrer(Long adminId, Long referrerUserId, AdminDtos.ReferrerVerificationRequest request) {
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        User referrerUser = userRepository.findById(referrerUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Referrer user not found."));
        ReferrerProfile profile = referrerProfileRepository.findByUser_Id(referrerUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Referrer profile not found."));

        VerificationStatus newStatus = VerificationStatus.fromLabel(request.getStatus());
        if ((newStatus == VerificationStatus.REJECTED
            || newStatus == VerificationStatus.REVOKED
            || newStatus == VerificationStatus.ADDITIONAL_INFO_REQUIRED)
            && (request.getReason() == null || request.getReason().isBlank())) {
            throw new BadRequestException("A reason is mandatory for this verification decision.");
        }

        String reasonText = request.getReason() != null && !request.getReason().isBlank()
            ? request.getReason().trim()
            : (newStatus == VerificationStatus.APPROVED
                ? "Employment proof and credentials verified by Admin."
                : "Verification status updated.");

        profile.setVerificationStatus(newStatus);
        profile.setVerificationReason(reasonText);
        profile.setVerifiedAt(LocalDateTime.now());
        profile.setVerifiedBy(admin);
        ReferrerProfile savedProfile = referrerProfileRepository.save(profile);

        ReferrerVerificationLog log = new ReferrerVerificationLog();
        log.setReferrerProfile(savedProfile);
        log.setAction(newStatus);
        log.setReason(reasonText);
        log.setPerformedBy(admin);
        log.setPerformedByName(admin.getFullName());
        log.setProofSnapshotName(savedProfile.getProofFileName());
        log.setProofSnapshotUrl(savedProfile.getProofFileUrl());
        verificationLogRepository.save(log);

        notificationService.send(
            referrerUser,
            "Referrer Verification: " + newStatus.getLabel(),
            "Your referrer verification status was updated to \"" + newStatus.getLabel() + "\" by " + admin.getFullName() + ". Note: " + reasonText,
            newStatus == VerificationStatus.APPROVED ? NotificationType.SUCCESS : NotificationType.WARNING,
            "/referrer/dashboard"
        );

        return DtoMapper.toUserDto(referrerUser, null, savedProfile);
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.ReferrerVerificationLogDto> getVerificationLogs() {
        return verificationLogRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(l -> {
                AdminDtos.ReferrerVerificationLogDto dto = new AdminDtos.ReferrerVerificationLogDto();
                dto.setId(l.getId());
                dto.setReferrerId(l.getReferrerProfile().getUser().getId());
                dto.setReferrerName(l.getReferrerProfile().getUser().getFullName());
                dto.setCompany(l.getReferrerProfile().getCompanyName());
                dto.setAction(l.getAction().getLabel());
                dto.setReason(l.getReason());
                dto.setAdminName(l.getPerformedByName());
                dto.setDate(l.getCreatedAt());
                return dto;
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobDto> getAllVacancies(String search, String status) {
        String q = search != null ? search.trim().toLowerCase() : "";
        return jobRepository.findByStatusNotOrderByCreatedAtDesc(JobStatus.REMOVED).stream()
            .filter(j -> {
                boolean matchQ = q.isEmpty()
                    || j.getTitle().toLowerCase().contains(q)
                    || j.getCompany().toLowerCase().contains(q)
                    || j.getReferrer().getFullName().toLowerCase().contains(q);
                boolean matchStatus = status == null || status.equalsIgnoreCase("All")
                    || j.getStatus().getLabel().equalsIgnoreCase(status.trim());
                return matchQ && matchStatus;
            })
            .map(j -> {
                ReferrerProfile rp = referrerProfileRepository.findByUser_Id(j.getReferrer().getId()).orElse(null);
                return DtoMapper.toJobDto(j, rp, applicationRepository.countByJob_Id(j.getId()));
            })
            .toList();
    }

    @Transactional
    public JobDtos.JobDto updateVacancyStatus(Long jobId, AdminDtos.JobStatusUpdateRequest request) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));
        job.setStatus(JobStatus.fromLabel(request.getStatus()));
        Job saved = jobRepository.save(job);
        ReferrerProfile rp = referrerProfileRepository.findByUser_Id(saved.getReferrer().getId()).orElse(null);
        return DtoMapper.toJobDto(saved, rp, applicationRepository.countByJob_Id(saved.getId()));
    }

    @Transactional
    public void removeVacancy(Long adminId, Long jobId, AdminDtos.JobRemoveRequest request) {
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job vacancy not found."));

        job.setStatus(JobStatus.REMOVED);
        job.setRemovalReason(request.getReason().trim());
        job.setRemovedBy(admin);
        jobRepository.save(job);

        notificationService.send(
            job.getReferrer(),
            "Vacancy Listing Removed by Admin",
            "Your job listing \"" + job.getTitle() + "\" at " + job.getCompany() + " was removed by " + admin.getFullName() + ". Reason: " + request.getReason().trim(),
            NotificationType.ERROR,
            "/referrer/manage-jobs"
        );
    }

    @Transactional(readOnly = true)
    public List<ApplicationDtos.ApplicationDto> getAllApplications() {
        return applicationRepository.findAllByOrderByAppliedAtDesc().stream()
            .map(app -> {
                CandidateProfile cp = candidateProfileRepository.findByUser_Id(app.getCandidate().getId()).orElse(null);
                ReferrerProfile rp = referrerProfileRepository.findByUser_Id(app.getReferrer().getId()).orElse(null);
                return DtoMapper.toApplicationDto(app, cp, rp);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentDtos.PaymentDto> getAllPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(DtoMapper::toPaymentDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ComplaintDtos.ComplaintDto> getAllComplaints() {
        return complaintRepository.findAllByOrderBySubmittedAtDesc().stream()
            .map(DtoMapper::toComplaintDto)
            .toList();
    }

    @Transactional
    public ComplaintDtos.ComplaintDto updateComplaintStatus(
        Long adminId,
        Long complaintId,
        ComplaintDtos.ComplaintStatusUpdateRequest request
    ) {
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        Complaint complaint = complaintRepository.findById(complaintId)
            .orElseThrow(() -> new ResourceNotFoundException("Complaint not found."));

        ComplaintStatus newStatus = ComplaintStatus.fromLabel(request.getStatus());
        complaint.setStatus(newStatus);
        if (request.getAdminNotes() != null && !request.getAdminNotes().isBlank()) {
            complaint.setAdminNotes(request.getAdminNotes().trim());
        }

        ComplaintHistory hist = new ComplaintHistory();
        hist.setComplaint(complaint);
        hist.setStatus(newStatus);
        hist.setUpdatedBy(admin);
        hist.setUpdatedByLabel(admin.getFullName());
        hist.setNote(request.getAdminNotes() != null && !request.getAdminNotes().isBlank()
            ? request.getAdminNotes().trim()
            : "Status updated to " + newStatus.getLabel());
        complaint.getHistory().add(hist);

        Complaint saved = complaintRepository.save(complaint);

        notificationService.send(
            complaint.getSubmittedBy(),
            "Support Ticket Updated: " + newStatus.getLabel(),
            "Your ticket \"" + complaint.getSubject() + "\" is now \"" + newStatus.getLabel() + "\".",
            newStatus == ComplaintStatus.RESOLVED ? NotificationType.SUCCESS : NotificationType.INFO,
            complaint.getSubmittedBy().getRole().getName() == RoleName.REFERRER ? "/referrer/dashboard" : "/candidate/dashboard"
        );

        return DtoMapper.toComplaintDto(saved);
    }
}
