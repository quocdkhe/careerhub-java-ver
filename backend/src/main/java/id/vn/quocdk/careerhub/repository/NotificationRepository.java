package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Notification;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {}
