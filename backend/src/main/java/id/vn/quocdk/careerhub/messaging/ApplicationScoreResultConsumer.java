package id.vn.quocdk.careerhub.messaging;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.config.AiRabbitConfig;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
/** Consumes Python application score results and persists the score and complete detail document. */
public class ApplicationScoreResultConsumer {
    private static final Logger log = LoggerFactory.getLogger(ApplicationScoreResultConsumer.class);
    private final ObjectMapper mapper;
    private final JdbcTemplate jdbc;

    /** Creates the consumer with JSON decoding and database update dependencies. */
    public ApplicationScoreResultConsumer(ObjectMapper mapper, JdbcTemplate jdbc) {
        this.mapper = mapper;
        this.jdbc = jdbc;
    }

    /** Decodes one score result and saves successful scoring output against the submitted application. */
    @RabbitListener(queues = AiRabbitConfig.SCORE_RESULT_QUEUE)
    public void consume(Message message) throws Exception {
        JsonNode result = mapper.readTree(new String(message.getBody(), StandardCharsets.UTF_8));
        UUID appId = UUID.fromString(result.path("application_id").asText());
        UUID taskId = UUID.fromString(result.path("task_id").asText());
        if (!"SUCCEEDED".equals(result.path("status").asText())) {
            log.warn("AI score task {} failed for application {}: {}", taskId, appId, result.path("error").asText());
            return;
        }
        JsonNode details = result.get("score_details");
        if (details == null || details.isNull() || !result.path("final_score").isNumber()) {
            throw new IllegalStateException("Score result is incomplete for application " + appId);
        }
        int updated = jdbc.update(
                "UPDATE applications SET match_score = ?, score_details = CAST(? AS jsonb), "
                        + "scored_at = CURRENT_TIMESTAMP WHERE id = ?",
                result.path("final_score").decimalValue(), mapper.writeValueAsString(details), appId);
        if (updated == 0) log.warn("Application {} no longer exists for score task {}", appId, taskId);
        else log.info("Saved AI score for application {} (task {})", appId, taskId);
    }
}
