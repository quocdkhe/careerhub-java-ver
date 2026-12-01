package id.vn.quocdk.careerhub.service;

import com.fasterxml.jackson.databind.JsonNode;

/** Synchronous HTTP client for AI microservice endpoints that run on demand. */
public interface AiServiceClient {

    /** Calls POST /ai/evaluate to generate qualitative HR narrative from parsed CV and JD. */
    EvaluateResult evaluate(JsonNode parsedCv, JsonNode parsedJd);

    record EvaluateResult(String narrative, boolean isValidCv) {}
}
