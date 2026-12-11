package com.skill2refer.controller;

import com.skill2refer.dto.ComplaintDtos;
import com.skill2refer.security.SecurityUtils;
import com.skill2refer.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/my")
    public ResponseEntity<List<ComplaintDtos.ComplaintDto>> getMyComplaints() {
        return ResponseEntity.ok(complaintService.getMyComplaints(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping
    public ResponseEntity<ComplaintDtos.ComplaintDto> submitComplaint(
        @Valid @RequestBody ComplaintDtos.ComplaintRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(complaintService.submitComplaint(SecurityUtils.getCurrentUserId(), request));
    }
}
