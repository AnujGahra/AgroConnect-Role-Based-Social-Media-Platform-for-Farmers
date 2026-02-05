package com.farmersocial.backend.service;

import com.farmersocial.backend.dto.AuthResponse;
import com.farmersocial.backend.dto.LoginRequest;
import com.farmersocial.backend.dto.RegisterRequest;

public interface AuthService {
    void sendOtp(com.farmersocial.backend.dto.OtpRequest request);

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}
