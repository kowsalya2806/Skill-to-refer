package com.skill2refer.service;

import com.skill2refer.dto.NotificationDtos;
import com.skill2refer.entity.Notification;
import com.skill2refer.entity.NotificationType;
import com.skill2refer.entity.User;
import com.skill2refer.exception.ForbiddenOperationException;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.NotificationRepository;
import com.skill2refer.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public void send(User recipient, String title, String message, NotificationType type, String link) {
        if (recipient == null) return;
        Notification n = new Notification();
        n.setUser(recipient);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type != null ? type : NotificationType.INFO);
        n.setActionLink(link);
        n.setIsRead(false);
        notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationDtos.NotificationDto> getUserNotifications(Long userId) {
        return notificationRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream()
            .map(DtoMapper::toNotificationDto)
            .toList();
    }

    @Transactional
    public NotificationDtos.NotificationDto markAsRead(Long notificationId, Long userId) {
        Notification n = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!n.getUser().getId().equals(userId)) {
            throw new ForbiddenOperationException("Cannot update another user's notification.");
        }
        n.setIsRead(true);
        return DtoMapper.toNotificationDto(notificationRepository.save(n));
    }

    @Transactional
    public void clearAll(Long userId) {
        notificationRepository.deleteByUser_Id(userId);
    }
}
