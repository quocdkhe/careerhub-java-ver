package id.vn.quocdk.careerhub.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to ResponseBase.cs (JobHunter.Service.DTOs) in the old .NET backend. Wraps
 * EVERY response (success and error alike) — the frontend expects success/status/message/
 * errorCode/data on every endpoint, not just errors. Null fields (e.g. "data" on a
 * message-only response) are serialized as null, not omitted — same as the .NET backend's
 * default System.Text.Json behavior.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

    private boolean success;
    private int status;
    private String message;
    private String errorCode;
    private T data;

    /** Equivalent to `new ResponseBase&lt;T&gt;(data)` — success, status 200, message "Thành công.". */
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, 200, "Thành công.", null, data);
    }

    /** Equivalent to `new ResponseBase&lt;T&gt;(message)` — success, status 200, no data. */
    public static <T> ApiResponse<T> message(String message) {
        return new ApiResponse<>(true, 200, message, null, null);
    }

    public static ApiResponse<Object> error(int status, String message, String errorCode) {
        return new ApiResponse<>(false, status, message, errorCode, null);
    }
}
