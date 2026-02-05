package com.farmersocial.backend.service;

import com.farmersocial.backend.dto.CreatePostRequest;
import com.farmersocial.backend.entity.Post;

import java.io.IOException;
import java.util.List;

public interface PostService {
    Post createPost(CreatePostRequest request, String email) throws IOException;

    List<Post> getAllPosts();

    List<Post> getMyPosts(String email);

    List<Post> searchPosts(String query);

    Post likePost(Long postId, String email);

    Post addComment(Long postId, String text, String email);
}
