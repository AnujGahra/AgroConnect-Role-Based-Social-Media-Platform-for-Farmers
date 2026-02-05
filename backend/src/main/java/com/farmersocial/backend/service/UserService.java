package com.farmersocial.backend.service;

import com.farmersocial.backend.dto.UpdateProfileRequest;
import com.farmersocial.backend.entity.User;

import java.io.IOException;

public interface UserService {
    User updateProfile(String email, UpdateProfileRequest request) throws IOException;
}
