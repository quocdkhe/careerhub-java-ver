package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.config.AppProperties;
import id.vn.quocdk.careerhub.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * Equivalent to EmailService.cs (JobHunter.Service.Service) in the old .NET backend.
 * Uses Spring Boot's auto-configured JavaMailSender (spring.mail.* properties) instead of a
 * hand-rolled MailKit SmtpClient — the host/port/credentials come from the same values.
 */
@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;
    private final AppProperties appProperties;

    public EmailServiceImpl(JavaMailSender mailSender, AppProperties appProperties) {
        this.mailSender = mailSender;
        this.appProperties = appProperties;
    }

    @Override
    public void sendEmail(String toEmail, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(appProperties.getMail().getFromEmail(), appProperties.getMail().getFromName());
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            mailSender.send(message);
        } catch (MessagingException | MailException | java.io.UnsupportedEncodingException ex) {
            log.error("Failed to send email to {}", toEmail, ex);
            throw new RuntimeException("Failed to send email", ex);
        }
    }
}
