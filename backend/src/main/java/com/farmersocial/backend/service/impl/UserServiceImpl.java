package com.farmersocial.backend.service.impl;

import com.farmersocial.backend.dto.UpdateProfileRequest;
import com.farmersocial.backend.entity.User;
import com.farmersocial.backend.repository.UserRepository;
import com.farmersocial.backend.service.CloudinaryService;
import com.farmersocial.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;

@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    @Override
    public User updateProfile(String email, UpdateProfileRequest request) throws IOException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }
        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }
        if (request.getProfilePhoto() != null && !request.getProfilePhoto().isEmpty()) {
            String photoUrl = cloudinaryService.uploadImage(request.getProfilePhoto());
            user.setProfilePhoto(photoUrl);
        }

        return userRepository.save(user);
    }
}
