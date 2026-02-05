package com.farmersocial.backend.service.impl;

import com.farmersocial.backend.dto.AuthResponse;
import com.farmersocial.backend.dto.LoginRequest;
import com.farmersocial.backend.dto.OtpRequest;
import com.farmersocial.backend.dto.RegisterRequest;
import com.farmersocial.backend.entity.User;
import com.farmersocial.backend.enums.Role;
import com.farmersocial.backend.enums.UserStatus;
import com.farmersocial.backend.repository.UserRepository;
import com.farmersocial.backend.security.JwtUtils;
import com.farmersocial.backend.service.AuthService;
import com.farmersocial.backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;
    private final EmailService emailService;

    @Override
    public void sendOtp(OtpRequest request) {
        String email = request.getEmail();
        Role role = request.getRole();

        User user = userRepository.findByEmail(email).orElse(null);

        if (role == Role.ADMIN) {
            if (user == null || user.getRole() != Role.ADMIN) {
                throw new RuntimeException("You are not an authorized admin");
            }
        }

        String otp = String.format("%06d", new Random().nextInt(999999));
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(5);

        if (user != null) {
            user.setOtp(otp);
            user.setOtpExpiry(expiry);
            userRepository.save(user);
        } else {
            // For new Farmers who haven't registered yet
            User newUser = User.builder()
                    .email(email)
                    .otp(otp)
                    .otpExpiry(expiry)
                    .role(Role.FARMER)
                    .status(UserStatus.PENDING)
                    .fullName("Temp")
                    .build();
            userRepository.save(newUser);
        }

        // Send Real Email
        emailService.sendOtpEmail(email, otp);

        System.out.println("========================================");
        System.out.println("OTP sent to " + email + ": " + otp);
        System.out.println("========================================");
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Please generate OTP first"));

        if (!request.getOtp().equals(user.getOtp()) || user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        user.setFullName(request.getFullName());
        user.setOtp(null);
        user.setOtpExpiry(null);
        user.setStatus(UserStatus.PENDING);
        userRepository.save(user);

        return AuthResponse.builder()
                .role(user.getRole())
                .status(user.getStatus())
                .email(user.getEmail())
                .message("Registration successful. Please wait for admin approval.")
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .filter(u -> u.getRole() == request.getRole())
                .orElseThrow(() -> new RuntimeException("User not found or role mismatch"));

        if (!request.getOtp().equals(user.getOtp()) || user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        if (user.getRole() == Role.FARMER) {

            if (user.getStatus() == UserStatus.OTP_PENDING) {
                throw new RuntimeException("Please complete registration first");
            }

            if (user.getStatus() != UserStatus.APPROVED) {
                throw new RuntimeException("Admin has not approved your account yet");
            }
        }


        user.setOtp(null);
        user.setOtpExpiry(null);
        userRepository.save(user);

        var jwtToken = jwtUtils.generateToken(user.getEmail(), user.getRole());
        return AuthResponse.builder()
                .token(jwtToken)
                .role(user.getRole())
                .status(user.getStatus())
                .email(user.getEmail())
                .build();
    }
}
