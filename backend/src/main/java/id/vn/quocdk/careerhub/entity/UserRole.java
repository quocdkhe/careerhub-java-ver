package id.vn.quocdk.careerhub.entity;

/**
 * Equivalent to UserRole.cs (JobHunter.Domain) in the old .NET backend.
 *
 * The DB column and JWT "role" claim still use the enum name (ADMIN/HR/CANDIDATE — matches
 * the ROLE_* authorities Spring Security expects); {@link #getLabel()} is only for shaping
 * API responses to match the .NET JsonStringEnumConverter output ("Admin"/"HR"/"Candidate"),
 * which the frontend's UserRole type expects.
 */
public enum UserRole {
    ADMIN("Admin"),
    HR("HR"),
    CANDIDATE("Candidate");

    private final String label;

    UserRole(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
