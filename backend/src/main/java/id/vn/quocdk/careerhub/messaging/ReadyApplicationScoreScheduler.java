package id.vn.quocdk.careerhub.messaging;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
/** Finds submitted applications whose CV and JD parsing are ready, then queues score commands. */
public class ReadyApplicationScoreScheduler {
    private static final Logger log = LoggerFactory.getLogger(ReadyApplicationScoreScheduler.class);
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final AiCommandOutboxService outbox;

    /** Creates the scheduler with database access, JSON conversion, and the transactional outbox writer. */
    public ReadyApplicationScoreScheduler(JdbcTemplate jdbc, ObjectMapper mapper, AiCommandOutboxService outbox) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.outbox = outbox;
    }

    /**
     * Periodically locks a batch of eligible applications, builds the Python score request from
     * persisted parse and embedding data, and records each score command in the outbox.
     */
    @Scheduled(fixedDelayString = "${app.rabbitmq.score-poll-interval-ms:2000}")
    @Transactional
    public void enqueueReadyApplications() {
        List<Map<String, Object>> ready = jdbc.queryForList("""
                SELECT a.id, r.parsed_cv::text, j.parsed_jd::text,
                       r.resume_embedding::text, j.jd_embedding::text, j.score_weights::text
                FROM applications a
                JOIN resumes r ON r.id = a.resume_id
                JOIN jobs j ON j.id = a.job_id
                WHERE a.scored_at IS NULL AND a.score_enqueued_at IS NULL
                  AND r.parsed_cv IS NOT NULL AND r.resume_embedding IS NOT NULL
                  AND j.parsed_jd IS NOT NULL AND j.jd_embedding IS NOT NULL
                ORDER BY a.applied_at
                LIMIT 25
                FOR UPDATE OF a SKIP LOCKED
                """);
        for (Map<String, Object> row : ready) {
            UUID applicationId = (UUID) row.get("id");
            try {
                Map<String, Object> input = new HashMap<>();
                input.put("parsed_cv", mapper.readTree((String) row.get("parsed_cv")));
                input.put("parsed_jd", mapper.readTree((String) row.get("parsed_jd")));
                input.put("cv_embedding", mapper.readTree((String) row.get("resume_embedding")));
                input.put("jd_embedding", mapper.readTree((String) row.get("jd_embedding")));
                String weights = (String) row.get("score_weights");
                if (weights != null) input.put("weights", mapper.readTree(weights));
                input.put("include_narrative", false);
                outbox.enqueueScore(applicationId, input);
                jdbc.update("UPDATE applications SET score_enqueued_at = CURRENT_TIMESTAMP WHERE id = ?", applicationId);
                log.info("Queued AI score for ready application {}", applicationId);
            } catch (Exception ex) {
                throw new IllegalStateException("Unable to enqueue score for application " + applicationId, ex);
            }
        }
    }
}
