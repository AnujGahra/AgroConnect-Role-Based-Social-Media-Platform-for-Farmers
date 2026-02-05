package com.farmersocial.backend.service.impl;

import com.farmersocial.backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendOtpEmail(String to, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject("Your AgriConnect OTP");
            message.setText(
                    "Welcome to AgriConnect!\n\nYour One-Time Password (OTP) for login/registration is: " + otp +
                            "\n\nThis OTP is valid for 5 minutes.\n\nHappy Farming!");
            mailSender.send(message);
        } catch (org.springframework.mail.MailException e) {
            System.err.println("CRITICAL: Failed to send OTP email: " + e.getMessage());
            System.err.println("--------------------------------------------------");
            System.err.println("DEVELOPMENT FALLBACK - OTP for " + to + " is: " + otp);
            System.err.println("--------------------------------------------------");

            // Non-blocking in development: log the error but don't crash the request
            // This allows the user to see the OTP in the console and continue.
        }
    }
}
