package com.skill2refer.controller;

import com.skill2refer.dto.*;
import com.skill2refer.security.SecurityUtils;
import com.skill2refer.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/profile")
    public ResponseEntity<AuthDtos.UserDto> getProfile() {
        return ResponseEntity.ok(adminService.getAdminProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<AuthDtos.UserDto> updateProfile(@RequestBody AuthDtos.UpdateProfileRequest request) {
        return ResponseEntity.ok(adminService.updateAdminProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDtos.AdminDashboardDto> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<AuthDtos.UserDto>> getAllUsers(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(adminService.getAllUsers(search, role, status));
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<AuthDtos.UserDto> toggleUserStatus(
        @PathVariable Long userId,
        @RequestBody(required = false) AdminDtos.UserStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(adminService.toggleUserStatus(SecurityUtils.getCurrentUserId(), userId, request));
    }

    @GetMapping("/referrers")
    public ResponseEntity<List<AuthDtos.UserDto>> getReferrers(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(adminService.getReferrers(search, status));
    }

    @PatchMapping("/referrers/{referrerUserId}/verify")
    public ResponseEntity<AuthDtos.UserDto> verifyReferrer(
        @PathVariable Long referrerUserId,
        @Valid @RequestBody AdminDtos.ReferrerVerificationRequest request
    ) {
        return ResponseEntity.ok(adminService.verifyReferrer(SecurityUtils.getCurrentUserId(), referrerUserId, request));
    }

    @GetMapping("/referrers/logs")
    public ResponseEntity<List<AdminDtos.ReferrerVerificationLogDto>> getVerificationLogs() {
        return ResponseEntity.ok(adminService.getVerificationLogs());
    }

    @GetMapping("/vacancies")
    public ResponseEntity<List<JobDtos.JobDto>> getAllVacancies(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(adminService.getAllVacancies(search, status));
    }

    @PatchMapping("/vacancies/{jobId}/status")
    public ResponseEntity<JobDtos.JobDto> updateVacancyStatus(
        @PathVariable Long jobId,
        @Valid @RequestBody AdminDtos.JobStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(adminService.updateVacancyStatus(jobId, request));
    }

    @DeleteMapping("/vacancies/{jobId}")
    public ResponseEntity<Map<String, String>> removeVacancy(
        @PathVariable Long jobId,
        @Valid @RequestBody AdminDtos.JobRemoveRequest request
    ) {
        adminService.removeVacancy(SecurityUtils.getCurrentUserId(), jobId, request);
        return ResponseEntity.ok(Map.of("message", "Vacancy removed successfully."));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDtos.ApplicationDto>> getAllApplications() {
        return ResponseEntity.ok(adminService.getAllApplications());
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentDtos.PaymentDto>> getAllPayments() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<ComplaintDtos.ComplaintDto>> getAllComplaints() {
        return ResponseEntity.ok(adminService.getAllComplaints());
    }

    @PatchMapping("/complaints/{complaintId}/status")
    public ResponseEntity<ComplaintDtos.ComplaintDto> updateComplaintStatus(
        @PathVariable Long complaintId,
        @Valid @RequestBody ComplaintDtos.ComplaintStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(
            adminService.updateComplaintStatus(SecurityUtils.getCurrentUserId(), complaintId, request)
        );
    }
}
