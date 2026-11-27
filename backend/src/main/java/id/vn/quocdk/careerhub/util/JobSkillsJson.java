package id.vn.quocdk.careerhub.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class JobSkillsJson {

    public record JobSkills(List<String> requiredSkills, List<String> preferredSkills, List<String> niceToHave) {
        public static final JobSkills EMPTY =
                new JobSkills(Collections.emptyList(), Collections.emptyList(), Collections.emptyList());
    }

    private JobSkillsJson() {}

    public static String serialize(
            ObjectMapper objectMapper,
            List<String> requiredSkills,
            List<String> preferredSkills,
            List<String> niceToHave) {
        try {
            Map<String, List<String>> map = new LinkedHashMap<>();
            map.put("required_skills", requiredSkills != null ? requiredSkills : Collections.emptyList());
            map.put("preferred_skills", preferredSkills != null ? preferredSkills : Collections.emptyList());
            map.put("nice_to_have", niceToHave != null ? niceToHave : Collections.emptyList());
            return objectMapper.writeValueAsString(map);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize job skills", e);
        }
    }

    public static JobSkills read(ObjectMapper objectMapper, String raw) {
        if (raw == null || raw.isBlank()) {
            return JobSkills.EMPTY;
        }
        try {
            JsonNode root = objectMapper.readTree(raw);
            if (root.isArray()) {
                return new JobSkills(readStringArray(root), Collections.emptyList(), Collections.emptyList());
            }
            if (!root.isObject()) {
                return JobSkills.EMPTY;
            }
            return new JobSkills(
                    readStringArray(root.get("required_skills")),
                    readStringArray(root.get("preferred_skills")),
                    readStringArray(root.get("nice_to_have")));
        } catch (Exception e) {
            return JobSkills.EMPTY;
        }
    }

    public static List<String> readStringList(ObjectMapper objectMapper, String raw) {
        if (raw == null || raw.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return readStringArray(objectMapper.readTree(raw));
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private static List<String> readStringArray(JsonNode node) {
        if (node == null || !node.isArray()) {
            return Collections.emptyList();
        }
        List<String> result = new ArrayList<>();
        for (JsonNode item : node) {
            if (item.isTextual()) {
                String val = item.asText().trim();
                if (!val.isEmpty()) {
                    result.add(val);
                }
            }
        }
        return result;
    }
}
