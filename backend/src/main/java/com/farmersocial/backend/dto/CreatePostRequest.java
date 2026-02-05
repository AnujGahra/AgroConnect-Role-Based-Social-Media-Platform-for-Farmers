package com.farmersocial.backend.dto;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class CreatePostRequest {
    private String title;
    private String description;
    private String cropType;
    private MultipartFile image;
}
