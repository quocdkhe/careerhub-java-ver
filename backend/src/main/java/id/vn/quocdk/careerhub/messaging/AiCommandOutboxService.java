package id.vn.quocdk.careerhub.messaging;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.config.AiRabbitConfig;
import id.vn.quocdk.careerhub.entity.RabbitOutboxMessage;
import id.vn.quocdk.careerhub.repository.RabbitOutboxRepository;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Writes AI commands to the database outbox in the caller's transaction before asynchronous publish. */
@Service
/** Writes AI commands to the database outbox in the caller's transaction before asynchronous publish. */
public class AiCommandOutboxService {

    private final RabbitOutboxRepository outboxRepository;
    private final ObjectMapper objectMapper;

    /** Creates the service with its outbox store and JSON serializer. */
    public AiCommandOutboxService(RabbitOutboxRepository outboxRepository, ObjectMapper objectMapper) {
        this.outboxRepository = outboxRepository;
        this.objectMapper = objectMapper;
    }

    /** Adds a CV parsing command to the current transaction's outbox. */
    @Transactional(propagation = Propagation.MANDATORY)
    public UUID enqueueCv(UUID resumeId, String fileUrl) {
        UUID taskId = UUID.randomUUID();
        save(taskId, AiRabbitConfig.CV_ROUTING_KEY,
                Map.of("schema_version", 1, "task_id", taskId, "resume_id", resumeId, "file_url", fileUrl));
        return taskId;
    }

    /** Adds a job description parsing command to the current transaction's outbox. */
    @Transactional(propagation = Propagation.MANDATORY)
    public UUID enqueueJd(UUID jobId, String jdText) {
        UUID taskId = UUID.randomUUID();
        save(taskId, AiRabbitConfig.JD_ROUTING_KEY,
                Map.of("schema_version", 1, "task_id", taskId, "job_id", jobId, "jd_text", jdText));
        return taskId;
    }

    /** Adds an application scoring command to the current transaction's outbox. */
    @Transactional(propagation = Propagation.MANDATORY)
    public UUID enqueueScore(UUID applicationId, Map<String, Object> scoreInput) {
        UUID taskId = UUID.randomUUID();
        scoreInput.put("schema_version", 1);
        scoreInput.put("task_id", taskId);
        scoreInput.put("application_id", applicationId);
        save(taskId, AiRabbitConfig.SCORE_ROUTING_KEY, scoreInput);
        return taskId;
    }

    /** Serializes and persists one command using the configured exchange and routing key. */
    private void save(UUID taskId, String routingKey, Map<String, Object> payload) {
        try {
            Instant now = Instant.now();
            outboxRepository.save(RabbitOutboxMessage.builder()
                    .id(taskId)
                    .exchangeName(AiRabbitConfig.COMMAND_EXCHANGE)
                    .routingKey(routingKey)
                    .payload(objectMapper.writeValueAsString(payload))
                    .createdAt(now)
                    .nextAttemptAt(now)
                    .attempts(0)
                    .build());
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Could not serialize AI parse command", ex);
        }
    }
}
