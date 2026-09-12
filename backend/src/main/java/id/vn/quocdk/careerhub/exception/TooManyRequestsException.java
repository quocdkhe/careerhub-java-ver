package id.vn.quocdk.careerhub.exception;

/**
 * Equivalent to the HttpRequestException(..., HttpStatusCode.TooManyRequests) thrown by
 * VietQrBusinessService.cs in the old .NET backend.
 */
public class TooManyRequestsException extends RuntimeException {

    public TooManyRequestsException(String message) {
        super(message);
    }
}
