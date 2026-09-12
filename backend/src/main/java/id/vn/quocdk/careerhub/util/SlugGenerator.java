package id.vn.quocdk.careerhub.util;

import java.text.Normalizer;
import java.util.regex.Pattern;

/**
 * Equivalent to SlugGenerator.cs (JobHunter.Service.Utils) in the old .NET backend.
 */
public final class SlugGenerator {

    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9]+");

    private SlugGenerator() {
    }

    public static String generateSlug(String value) {
        if (value == null || value.isBlank()) {
            return "";
        }

        String normalized = value.trim()
                .replace('đ', 'd')
                .replace('Đ', 'D');
        normalized = Normalizer.normalize(normalized, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        String lower = normalized.toLowerCase();
        String slug = NON_ALPHANUMERIC.matcher(lower).replaceAll("-");

        return trimHyphens(slug);
    }

    private static String trimHyphens(String value) {
        int start = 0;
        int end = value.length();
        while (start < end && value.charAt(start) == '-') {
            start++;
        }
        while (end > start && value.charAt(end - 1) == '-') {
            end--;
        }
        return value.substring(start, end);
    }
}
