package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.response.NotificationListResponse;
import id.vn.quocdk.careerhub.dto.response.NotificationResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Notification;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.repository.NotificationRepository;
import id.vn.quocdk.careerhub.service.NotificationService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationServiceImpl.class);

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationServiceImpl(
            NotificationRepository notificationRepository,
            SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    @Transactional
    public NotificationResponse createNotification(
            User recipient, String type, String title, String subtitle, String link) {
        Notification saved = notificationRepository.save(Notification.builder()
                .recipient(recipient)
                .type(type)
                .title(title)
                .subtitle(subtitle)
                .link(link)
                .isRead(false)
                .build());
        NotificationResponse dto = toResponse(saved);
        UUID recipientId = recipient.getId();
        runAfterCommit(() -> {
            try {
                messagingTemplate.convertAndSend("/topic/users/" + recipientId + "/notifications", dto);
            } catch (Exception ex) {
                log.warn("Failed to broadcast notification {} over WebSocket", saved.getId(), ex);
            }
        });
        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationListResponse getNotifications(UUID userId, int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }
        Page<Notification> result = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(
                userId, PageRequest.of(page - 1, pageSize));
        List<NotificationResponse> items = result.getContent().stream().map(this::toResponse).toList();
        int unreadCount = (int) notificationRepository.countByRecipientIdAndIsReadFalse(userId);
        return NotificationListResponse.builder()
                .notifications(new PageResponse<>(items, page, pageSize, result.getTotalElements()))
                .unreadCount(unreadCount)
                .build();
    }

    @Override
    @Transactional
    public void markAllAsRead(UUID userId) {
        notificationRepository.markAllAsRead(userId, Instant.now());
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .recipientId(n.getRecipient().getId())
                .type(n.getType())
                .title(n.getTitle())
                .subtitle(n.getSubtitle())
                .link(n.getLink())
                .isRead(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }

    private static void runAfterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
        } else {
            action.run();
        }
    }
}
