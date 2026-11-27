package id.vn.quocdk.careerhub.util;

import java.math.BigDecimal;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.util.Locale;

public final class SalaryFormatter {

    private static final DecimalFormatSymbols INVARIANT = DecimalFormatSymbols.getInstance(Locale.US);

    private SalaryFormatter() {}

    public static String formatSalaryRange(
            BigDecimal salaryMin, BigDecimal salaryMax, String currency, boolean isNegotiable) {
        if (isNegotiable) {
            return "Negotiable";
        }

        String currencyLabel = "";
        if ("Usd".equalsIgnoreCase(currency)) {
            currencyLabel = "USD";
        } else if ("Vnd".equalsIgnoreCase(currency)) {
            currencyLabel = "VND";
        }

        String suffix = currencyLabel.isEmpty() ? "" : " " + currencyLabel;

        if (salaryMin != null && salaryMax != null) {
            return formatAmount(salaryMin, currency) + " - " + formatAmount(salaryMax, currency) + suffix;
        }
        if (salaryMin != null) {
            return formatAmount(salaryMin, currency) + suffix;
        }
        if (salaryMax != null) {
            return formatAmount(salaryMax, currency) + suffix;
        }
        return currencyLabel;
    }

    private static String formatAmount(BigDecimal amount, String currency) {
        String pattern = "Vnd".equalsIgnoreCase(currency) ? "#,##0" : "#,##0.00";
        DecimalFormat df = new DecimalFormat(pattern, INVARIANT);
        return df.format(amount);
    }
}
