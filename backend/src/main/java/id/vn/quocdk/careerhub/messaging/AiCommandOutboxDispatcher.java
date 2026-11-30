package id.vn.quocdk.careerhub.messaging;

import id.vn.quocdk.careerhub.entity.RabbitOutboxMessage;
import id.vn.quocdk.careerhub.repository.RabbitOutboxRepository;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.core.MessagePostProcessor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Publishes pending transactional outbox commands to RabbitMQ and records delivery attempts. */
@Component
/** Publishes pending transactional outbox commands to RabbitMQ and records delivery attempts. */
public class AiCommandOutboxDispatcher {

    private static final Logger log = LoggerFactory.getLogger(AiCommandOutboxDispatcher.class);

    private final RabbitOutboxRepository outboxRepository;
    private final RabbitTemplate rabbitTemplate;

    /** Creates the dispatcher with the durable outbox repository and configured RabbitTemplate. */
    public AiCommandOutboxDispatcher(RabbitOutboxRepository outboxRepository, RabbitTemplate rabbitTemplate) {
        this.outboxRepository = outboxRepository;
        this.rabbitTemplate = rabbitTemplate;
    }

    /**
     * Polls eligible outbox records, publishes persistent JSON messages with publisher confirms,
     * and schedules backoff retries for failed or unroutable sends.
     */
    @Scheduled(fixedDelayString = "${app.rabbitmq.outbox.poll-interval-ms:1000}")
    @Transactional
    public void dispatchPending() {
        List<RabbitOutboxMessage> pending = outboxRepository
                .findTop25ByPublishedAtIsNullAndNextAttemptAtLessThanEqualOrderByCreatedAtAsc(Instant.now());
        for (RabbitOutboxMessage event : pending) {
            try {
                CorrelationData correlation = new CorrelationData(event.getId().toString());
                MessagePostProcessor properties = message -> {
                    message.getMessageProperties().setContentType("application/json");
                    message.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
                    message.getMessageProperties().setMessageId(event.getId().toString());
                    return message;
                };
                rabbitTemplate.convertAndSend(
                        event.getExchangeName(), event.getRoutingKey(), event.getPayload(), properties, correlation);
                CorrelationData.Confirm confirm = correlation.getFuture().get(10, java.util.concurrent.TimeUnit.SECONDS);
                if (!confirm.isAck()) {
                    throw new IllegalStateException("RabbitMQ negatively acknowledged outbox event " + event.getId());
                }
                if (correlation.getReturned() != null) {
                    throw new IllegalStateException("RabbitMQ returned unroutable outbox event " + event.getId()
                            + ": " + correlation.getReturned());
                }
                event.setPublishedAt(Instant.now());
                event.setLastError(null);
                log.debug("Published AI command {} with routing key {}", event.getId(), event.getRoutingKey());
            } catch (Exception ex) {
                int attempts = event.getAttempts() + 1;
                event.setAttempts(attempts);
                event.setNextAttemptAt(Instant.now().plusSeconds(Math.min(60, 1L << Math.min(attempts, 6))));
                event.setLastError(truncate(ex.getMessage(), 2000));
                log.error("Could not publish AI command {}; will retry", event.getId(), ex);
            }
        }
    }

    /** Truncates an error description before storing it in the outbox record. */
    private String truncate(String message, int maxLength) {
        if (message == null || message.length() <= maxLength) return message;
        return message.substring(0, maxLength);
    }
}
