package id.vn.quocdk.careerhub.service;

/**
 * Equivalent to IEmailService / EmailService.cs (JobHunter.Service.Service) in the old .NET
 * backend.
 */
public interface EmailService {

    /**
     * Sends an HTML email via SMTP.
     */
    void sendEmail(String toEmail, String subject, String htmlBody);
}
