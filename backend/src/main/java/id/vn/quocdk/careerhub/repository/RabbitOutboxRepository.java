package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.RabbitOutboxMessage;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Reads and persists durable outbox records used to publish commands to RabbitMQ. */
public interface RabbitOutboxRepository extends JpaRepository<RabbitOutboxMessage, UUID> {
    /**
     * Returns the oldest unpublished commands whose retry time has arrived, limiting one polling
     * batch to 25 records.
     *
     * @param now current time used to select eligible commands
     * @return eligible outbox commands ordered by creation time
     */
    List<RabbitOutboxMessage> findTop25ByPublishedAtIsNullAndNextAttemptAtLessThanEqualOrderByCreatedAtAsc(
            Instant now);
}
