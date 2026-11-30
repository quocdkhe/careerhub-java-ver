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
/** Consumes Python CV parse results and persists parsed content and embeddings on the resume. */
public class CvParseResultConsumer {

    private static final Logger log = LoggerFactory.getLogger(CvParseResultConsumer.class);

    private final ObjectMapper objectMapper;
    private final JdbcTemplate jdbcTemplate;

    /** Creates the consumer with JSON decoding and database update dependencies. */
    public CvParseResultConsumer(ObjectMapper objectMapper, JdbcTemplate jdbcTemplate) {
        this.objectMapper = objectMapper;
        this.jdbcTemplate = jdbcTemplate;
    }

    /** Decodes one CV result, validates its status and payload, then updates the matching resume. */
    @RabbitListener(queues = AiRabbitConfig.CV_RESULT_QUEUE)
    public void consume(Message message) throws Exception {
        JsonNode result = objectMapper.readTree(new String(message.getBody(), StandardCharsets.UTF_8));
        UUID resumeId = UUID.fromString(result.path("resume_id").asText());
        UUID taskId = UUID.fromString(result.path("task_id").asText());
        String status = result.path("status").asText("FAILED");
        if (!"SUCCEEDED".equals(status)) {
            log.warn("Python CV task {} for resume {} completed with status {}: {}",
                    taskId, resumeId, status, result.path("error").asText("no error detail"));
            return;
        }

        JsonNode parsedCv = result.get("parsed_cv");
        if (parsedCv == null || parsedCv.isNull()) {
            throw new IllegalStateException("Successful CV task " + taskId + " has no parsed_cv payload");
        }

        String rawText = textOrNull(result.get("cv_raw_text"));
        String parsedCvJson = objectMapper.writeValueAsString(parsedCv);
        String embedding = vectorLiteral(result.get("cv_embedding"));
        int updated = jdbcTemplate.update(
                "UPDATE resumes SET cv_raw_text = ?, parsed_cv = CAST(? AS jsonb), "
                + "resume_embedding = CASE WHEN ? IS NULL THEN resume_embedding ELSE CAST(? AS vector) END, "
                + "updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                rawText,
                parsedCvJson,
                embedding,
                embedding,
                resumeId);
        if (updated == 0) {
            log.warn("Resume {} no longer exists for successful Python task {}", resumeId, taskId);
        } else {
            log.info("Saved Python parse-cv result for resume {} (task {})", resumeId, taskId);
        }
    }

    /** Converts an optional JSON scalar into nullable text for the resume columns. */
    private String textOrNull(JsonNode node) {
        return node == null || node.isNull() ? null : node.asText();
    }

    /** Converts a JSON numeric array into the PostgreSQL vector literal accepted by pgvector. */
    private String vectorLiteral(JsonNode embedding) {
        if (embedding == null || !embedding.isArray() || embedding.isEmpty()) {
            return null;
        }
        StringBuilder vector = new StringBuilder("[");
        for (int i = 0; i < embedding.size(); i++) {
            JsonNode value = embedding.get(i);
            if (!value.isNumber()) {
                throw new IllegalArgumentException("CV embedding contains a non-numeric value");
            }
            if (i > 0) {
                vector.append(',');
            }
            vector.append(value.numberValue());
        }
        return vector.append(']').toString();
    }
}
