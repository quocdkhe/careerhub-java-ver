package id.vn.quocdk.careerhub.exception;

/**
 * Equivalent to UnauthorizedAccessException in .NET (mapped to 401 UNAUTHORIZED in ExceptionMiddleware.cs).
 */
public class UnauthorizedAccessException extends RuntimeException {
    public UnauthorizedAccessException(String message) {
        super(message);
    }
}
