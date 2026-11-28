package id.vn.quocdk.careerhub.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationListResponse {
    private PageResponse<NotificationResponse> notifications;
    private int unreadCount;
}
