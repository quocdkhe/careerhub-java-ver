package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.NotificationListResponse;
import id.vn.quocdk.careerhub.dto.response.NotificationResponse;
import id.vn.quocdk.careerhub.entity.User;
import java.util.UUID;

public interface NotificationService {

    NotificationResponse createNotification(User recipient, String type, String title, String subtitle, String link);

    NotificationListResponse getNotifications(UUID userId, int page, int pageSize);

    void markAllAsRead(UUID userId);
}
