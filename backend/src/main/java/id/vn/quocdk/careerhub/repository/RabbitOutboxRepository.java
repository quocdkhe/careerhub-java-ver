package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.RabbitOutboxMessage;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RabbitOutboxRepository extends JpaRepository<RabbitOutboxMessage, UUID> {
    List<RabbitOutboxMessage> findTop25ByPublishedAtIsNullAndNextAttemptAtLessThanEqualOrderByCreatedAtAsc(
            Instant now);
}
