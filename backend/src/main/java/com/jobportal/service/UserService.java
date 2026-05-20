package com.jobportal.service;

import com.jobportal.dto.UserDTO;
import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public UserDTO.UserResponse getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return mapToResponse(user);
    }

    @Transactional
    public UserDTO.UserResponse updateProfile(UserDTO.UpdateProfileRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getSkills() != null) user.setSkills(request.getSkills());
        if (request.getLocation() != null) user.setLocation(request.getLocation());
        if (request.getBio() != null) user.setBio(request.getBio());

        return mapToResponse(userRepository.save(user));
    }

    @Transactional
    public String uploadResume(MultipartFile file) throws IOException {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        Path uploadPath = Paths.get("uploads/resumes/" + user.getId());
        Files.createDirectories(uploadPath);
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);

        String resumePath = "uploads/resumes/" + user.getId() + "/" + filename;
        user.setResumePath(resumePath);

        // Calculate resume score based on file size and name patterns
        int score = calculateResumeScore(file);
        user.setResumeScore(score);
        userRepository.save(user);

        return resumePath;
    }

    @Transactional
    public void changePassword(String currentPassword, String newPassword) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public Page<UserDTO.UserResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional
    public void toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setEnabled(!user.isEnabled());
        userRepository.save(user);
    }

    public UserDTO.UserStatsResponse getUserStats() {
        long total = userRepository.count();
        long active = userRepository.countActiveUsers();
        long employers = userRepository.countByRole(User.Role.ROLE_EMPLOYER);
        long jobSeekers = userRepository.countByRole(User.Role.ROLE_USER);

        return UserDTO.UserStatsResponse.builder()
                .totalUsers(total)
                .activeUsers(active)
                .employers(employers)
                .jobSeekers(jobSeekers)
                .build();
    }

    private int calculateResumeScore(MultipartFile file) {
        int score = 60;
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (filename.contains("resume") || filename.contains("cv")) score += 5;
        if (file.getSize() > 50000) score += 10;
        if (file.getSize() > 100000) score += 10;
        if (filename.endsWith(".pdf")) score += 10;
        return Math.min(score, 100);
    }

    public UserDTO.UserResponse mapToResponse(User user) {
        return UserDTO.UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .role(user.getRole())
                .profilePicture(user.getProfilePicture())
                .skills(user.getSkills())
                .location(user.getLocation())
                .bio(user.getBio())
                .resumeScore(user.getResumeScore())
                .emailVerified(user.isEmailVerified())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
