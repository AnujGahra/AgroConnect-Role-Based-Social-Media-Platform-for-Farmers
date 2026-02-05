package com.farmersocial.backend.dto;

import com.farmersocial.backend.enums.Role;
import com.farmersocial.backend.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor 
public class AuthResponse {
    private String token;
    private Role role;
    private UserStatus status;
    private String email;
    private String message;
}
