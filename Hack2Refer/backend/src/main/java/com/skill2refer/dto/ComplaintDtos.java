package com.skill2refer.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;
import java.util.List;

public class ComplaintDtos {

    public static class ComplaintRequest {
        private String category;

        @NotBlank(message = "Subject is required")
        private String subject;

        @NotBlank(message = "Description is required")
        private String description;

        private String priority;

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
    }

    public static class ComplaintStatusUpdateRequest {
        @NotBlank(message = "Status is required")
        private String status;
        private String adminNotes;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminNotes() { return adminNotes; }
        public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    }

    public static class ComplaintHistoryDto {
        private String status;
        private String updatedBy;
        private String note;
        private LocalDateTime date;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getUpdatedBy() { return updatedBy; }
        public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
        public LocalDateTime getDate() { return date; }
        public void setDate(LocalDateTime date) { this.date = date; }
    }

    public static class ComplaintDto {
        private Long id;
        private String submittedBy;
        private String userEmail;
        private String userRole;
        private String category;
        private String subject;
        private String description;
        private String priority;
        private String status;
        private String adminNotes;
        private LocalDateTime submittedAt;
        private LocalDateTime updatedAt;
        private List<ComplaintHistoryDto> history;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getSubmittedBy() { return submittedBy; }
        public void setSubmittedBy(String submittedBy) { this.submittedBy = submittedBy; }
        public String getUserEmail() { return userEmail; }
        public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
        public String getUserRole() { return userRole; }
        public void setUserRole(String userRole) { this.userRole = userRole; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminNotes() { return adminNotes; }
        public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
        public LocalDateTime getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
        public List<ComplaintHistoryDto> getHistory() { return history; }
        public void setHistory(List<ComplaintHistoryDto> history) { this.history = history; }
    }
}
