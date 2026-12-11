package com.skill2refer.service;

import com.skill2refer.dto.ComplaintDtos;
import com.skill2refer.entity.*;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.ComplaintRepository;
import com.skill2refer.repository.UserRepository;
import com.skill2refer.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ComplaintService(
        ComplaintRepository complaintRepository,
        UserRepository userRepository,
        NotificationService notificationService
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public ComplaintDtos.ComplaintDto submitComplaint(Long userId, ComplaintDtos.ComplaintRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Complaint complaint = new Complaint();
        complaint.setSubmittedBy(user);
        complaint.setSubmitterRole(user.getRole().getName().name());
        complaint.setCategory(request.getCategory() != null && !request.getCategory().isBlank() ? request.getCategory().trim() : "General");
        complaint.setSubject(request.getSubject().trim());
        complaint.setDescription(request.getDescription().trim());
        complaint.setPriority(ComplaintPriority.fromLabel(request.getPriority()));
        complaint.setStatus(ComplaintStatus.OPEN);

        ComplaintHistory initialEvent = new ComplaintHistory();
        initialEvent.setComplaint(complaint);
        initialEvent.setStatus(ComplaintStatus.OPEN);
        initialEvent.setUpdatedBy(user);
        initialEvent.setUpdatedByLabel(user.getFullName() + " (" + user.getRole().getName().toClientRole() + ")");
        initialEvent.setNote("Complaint ticket logged by user.");
        complaint.getHistory().add(initialEvent);

        Complaint saved = complaintRepository.save(complaint);

        String link = user.getRole().getName() == RoleName.REFERRER ? "/referrer/dashboard" : "/candidate/dashboard";
        notificationService.send(
            user,
            "Support Ticket Submitted",
            "Your ticket regarding \"" + saved.getSubject() + "\" has been logged (ID #" + saved.getId() + ").",
            NotificationType.INFO,
            link
        );

        return DtoMapper.toComplaintDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ComplaintDtos.ComplaintDto> getMyComplaints(Long userId) {
        return complaintRepository.findBySubmittedBy_IdOrderBySubmittedAtDesc(userId).stream()
            .map(DtoMapper::toComplaintDto)
            .toList();
    }
}
