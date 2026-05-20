package com.jobportal.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Async
    public void sendApplicationConfirmation(String to, String name, String jobTitle, String company) {
        String subject = "Application Submitted - " + jobTitle + " at " + company;
        String body = "Dear " + name + ",\n\n"
                + "Your application for " + jobTitle + " at " + company + " has been successfully submitted.\n\n"
                + "We will notify you when the employer reviews your application.\n\n"
                + "Best regards,\nSmart Job Portal Team";
        sendEmail(to, subject, body);
    }

    @Async
    public void sendStatusUpdateEmail(String to, String name, String jobTitle, String status) {
        String subject = "Application Update - " + jobTitle;
        String body = "Dear " + name + ",\n\n"
                + "Your application for " + jobTitle + " has been updated.\n"
                + "New Status: " + status + "\n\n"
                + "Login to your account for more details.\n\n"
                + "Best regards,\nSmart Job Portal Team";
        sendEmail(to, subject, body);
    }

    @Async
    public void sendInterviewScheduledEmail(String to, String name, String jobTitle,
                                             String dateTime, String link) {
        String subject = "Interview Scheduled - " + jobTitle;
        String body = "Dear " + name + ",\n\n"
                + "Congratulations! Your interview for " + jobTitle + " has been scheduled.\n\n"
                + "Date & Time: " + dateTime + "\n"
                + (link != null ? "Interview Link: " + link + "\n" : "")
                + "\nPlease be on time and prepare well.\n\n"
                + "Best regards,\nSmart Job Portal Team";
        sendEmail(to, subject, body);
    }

    @Async
    public void sendWelcomeEmail(String to, String name) {
        String subject = "Welcome to Smart Job Portal!";
        String body = "Dear " + name + ",\n\n"
                + "Welcome to Smart Job Portal! Your account has been successfully created.\n\n"
                + "Start exploring thousands of job opportunities tailored for you.\n\n"
                + "Best regards,\nSmart Job Portal Team";
        sendEmail(to, subject, body);
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            if (mailSender != null) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(to);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                logger.info("Email sent to: {}", to);
            } else {
                logger.info("Mail sender not configured. Would send to: {} | Subject: {}", to, subject);
            }
        } catch (Exception e) {
            logger.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
