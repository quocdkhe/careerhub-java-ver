package id.vn.quocdk.careerhub.constant;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum JobCurrency {
    Usd(0),
    Vnd(1);

    private final int code;

    JobCurrency(int code) {
        this.code = code;
    }

    @JsonValue
    public int getCode() {
        return code;
    }

    @JsonCreator
    public static JobCurrency fromValue(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number n) {
            int c = n.intValue();
            for (JobCurrency jc : values()) {
                if (jc.code == c) {
                    return jc;
                }
            }
        }
        String str = value.toString().trim();
        for (JobCurrency jc : values()) {
            if (jc.name().equalsIgnoreCase(str) || String.valueOf(jc.code).equals(str)) {
                return jc;
            }
        }
        throw new IllegalArgumentException("Invalid JobCurrency: " + value);
    }

    public static JobCurrency fromDb(String dbVal) {
        if (dbVal == null || dbVal.isBlank()) {
            return null;
        }
        return fromValue(dbVal);
    }
}
