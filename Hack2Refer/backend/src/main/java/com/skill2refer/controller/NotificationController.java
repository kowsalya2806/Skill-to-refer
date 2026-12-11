package com.skill2refer.controller;

import com.skill2refer.dto.NotificationDtos;
import com.skill2refer.security.SecurityUtils;
import com.skill2refer.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<NotificationDtos.NotificationDto>> getMyNotifications() {
        return ResponseEntity.ok(notificationService.getUserNotifications(SecurityUtils.getCurrentUserId()));
    }

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<NotificationDtos.NotificationDto> markAsRead(@PathVariable Long notificationId) {
        return ResponseEntity.ok(notificationService.markAsRead(notificationId, SecurityUtils.getCurrentUserId()));
    }

    @DeleteMapping
    public ResponseEntity<Map<String, String>> clearAll() {
        notificationService.clearAll(SecurityUtils.getCurrentUserId());
        return ResponseEntity.ok(Map.of("message", "Notifications cleared."));
    }
}
