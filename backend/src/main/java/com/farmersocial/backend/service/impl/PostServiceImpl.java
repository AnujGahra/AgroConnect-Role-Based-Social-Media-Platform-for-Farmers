package com.farmersocial.backend.service.impl;

import com.farmersocial.backend.dto.CreatePostRequest;
import com.farmersocial.backend.entity.Comment;
import com.farmersocial.backend.entity.Post;
import com.farmersocial.backend.entity.User;
import com.farmersocial.backend.repository.CommentRepository;
import com.farmersocial.backend.repository.PostRepository;
import com.farmersocial.backend.repository.UserRepository;
import com.farmersocial.backend.service.CloudinaryService;
import com.farmersocial.backend.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PostServiceImpl implements PostService {
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final CloudinaryService cloudinaryService;

    @Override
    public Post createPost(CreatePostRequest request, String email) throws IOException {
        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String imageUrl = null;
        if (request.getImage() != null && !request.getImage().isEmpty()) {
            imageUrl = cloudinaryService.uploadImage(request.getImage());
        }

        Post post = Post.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .cropType(request.getCropType())
                .imageUrl(imageUrl)
                .author(author)
                .build();

        return postRepository.save(post);
    }

    @Override
    public List<Post> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public List<Post> getMyPosts(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(user.getId());
    }

    @Override
    public List<Post> searchPosts(String query) {
        return postRepository.findByTitleContainingOrDescriptionContainingOrCropTypeContaining(query, query, query);
    }

    @Override
    public Post likePost(Long postId, String email) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (post.getLikes().contains(user)) {
            post.getLikes().remove(user);
        } else {
            post.getLikes().add(user);
        }

        return postRepository.save(post);
    }

    @Override
    public Post addComment(Long postId, String text, String email) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Comment comment = Comment.builder()
                .text(text)
                .author(user)
                .post(post)
                .build();

        commentRepository.save(comment);

        // Return updated post
        return postRepository.findById(postId).orElseThrow();
    }
}
