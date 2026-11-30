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
/** Consumes Python JD parse results and persists parsed job content and its embedding. */
public class JdParseResultConsumer {

    private static final Logger log = LoggerFactory.getLogger(JdParseResultConsumer.class);

    private final ObjectMapper objectMapper;
    private final JdbcTemplate jdbcTemplate;

    /** Creates the consumer with JSON decoding and database update dependencies. */
    public JdParseResultConsumer(ObjectMapper objectMapper, JdbcTemplate jdbcTemplate) {
        this.objectMapper = objectMapper;
        this.jdbcTemplate = jdbcTemplate;
    }

    /** Decodes one JD result, ignores failed parses, and applies successful or partial output to its job. */
    @RabbitListener(queues = AiRabbitConfig.JD_RESULT_QUEUE)
    public void consume(Message message) throws Exception {
        JsonNode result = objectMapper.readTree(new String(message.getBody(), StandardCharsets.UTF_8));
        UUID jobId = UUID.fromString(result.path("job_id").asText());
        UUID taskId = UUID.fromString(result.path("task_id").asText());
        String status = result.path("status").asText("FAILED");
        JsonNode parsedJd = result.get("parsed_jd");
        if ("FAILED".equals(status) || parsedJd == null || parsedJd.isNull()) {
            log.warn("Python JD task {} for job {} failed: {}",
                    taskId, jobId, result.path("error").asText("no parsed_jd payload"));
            return;
        }

        String parsedJdJson = objectMapper.writeValueAsString(parsedJd);
        String embedding = vectorLiteral(result.get("jd_embedding"));
        int updated = jdbcTemplate.update(
                "UPDATE jobs SET parsed_jd = CAST(? AS jsonb), jd_embedding = CAST(? AS vector), "
                        + "updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                parsedJdJson,
                embedding,
                jobId);
        if (updated == 0) {
            log.warn("Job {} no longer exists for successful Python task {}", jobId, taskId);
        } else if ("PARTIAL".equals(status)) {
            log.warn("Saved partial JD parse for job {} (task {}): {}",
                    jobId, taskId, result.path("error").asText("partial result"));
        } else {
            log.info("Saved Python parse-jd result for job {} (task {})", jobId, taskId);
        }
    }

    /** Converts a JSON numeric array into the PostgreSQL vector literal accepted by pgvector. */
    private String vectorLiteral(JsonNode embedding) {
        if (embedding == null || !embedding.isArray() || embedding.isEmpty()) return null;
        StringBuilder vector = new StringBuilder("[");
        for (int i = 0; i < embedding.size(); i++) {
            JsonNode value = embedding.get(i);
            if (!value.isNumber()) throw new IllegalArgumentException("JD embedding contains a non-numeric value");
            if (i > 0) vector.append(',');
            vector.append(value.numberValue());
        }
        return vector.append(']').toString();
    }
}
