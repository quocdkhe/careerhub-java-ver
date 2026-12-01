package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.service.AiServiceClient;
import java.time.Duration;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class AiServiceClientImpl implements AiServiceClient {

    private static final Logger log = LoggerFactory.getLogger(AiServiceClientImpl.class);

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public AiServiceClientImpl(
            @Value("${app.ai-service.base-url:http://127.0.0.1:8000}") String baseUrl,
            ObjectMapper objectMapper) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(60));
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
        this.objectMapper = objectMapper;
    }

    @Override
    public EvaluateResult evaluate(JsonNode parsedCv, JsonNode parsedJd) {
        String requestBody;
        try {
            requestBody = objectMapper.writeValueAsString(
                    Map.of("parsed_cv", parsedCv, "parsed_jd", parsedJd));
        } catch (JsonProcessingException ex) {
            log.error("Failed to serialize /ai/evaluate request body", ex);
            return null;
        }

        try {
            String rawResponse = restClient.post()
                    .uri("/ai/evaluate")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);
            if (rawResponse == null || rawResponse.isBlank()) {
                log.error("AI Service returned empty body for /ai/evaluate");
                return null;
            }
            JsonNode response = objectMapper.readTree(rawResponse);
            JsonNode narrativeNode = response.get("narrative");
            String narrative = (narrativeNode != null && !narrativeNode.isNull()) ? narrativeNode.asText() : null;
            boolean isValidCv = response.path("is_valid_cv").asBoolean(true);
            return new EvaluateResult(narrative, isValidCv);
        } catch (RestClientException | JsonProcessingException ex) {
            log.error("AI Service error when calling /ai/evaluate", ex);
            return null;
        }
    }
}
