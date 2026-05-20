package com.jobportal.service;

import com.jobportal.dto.ApplicationDTO;
import com.jobportal.model.Job;
import com.jobportal.model.JobApplication;
import com.jobportal.model.Notification;
import com.jobportal.model.User;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.NotificationRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class ApplicationService {

    @Autowired
    private JobApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private EmailService emailService;

    private final String uploadDir = "uploads/resumes/";

    @Transactional
    public ApplicationDTO.ApplicationResponse applyForJob(Long jobId,
                                                           ApplicationDTO.ApplyRequest request,
                                                           MultipartFile resume) throws IOException {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User applicant = userRepository.findByEmail(email).orElseThrow();
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));

        if (job.getStatus() != Job.JobStatus.ACTIVE) {
            throw new RuntimeException("This job is no longer accepting applications");
        }
        if (applicationRepository.existsByJobIdAndApplicantId(jobId, applicant.getId())) {
            throw new RuntimeException("You have already applied for this job");
        }

        String resumePath = null;
        if (resume != null && !resume.isEmpty()) {
            resumePath = saveResume(resume, applicant.getId());
        } else if (applicant.getResumePath() != null) {
            resumePath = applicant.getResumePath();
        }

        // Calculate AI match score
        int matchScore = calculateMatchScore(applicant, job);

        JobApplication application = JobApplication.builder()
                .job(job)
                .applicant(applicant)
                .status(JobApplication.ApplicationStatus.APPLIED)
                .coverLetter(request.getCoverLetter())
                .resumePath(resumePath)
                .aiMatchScore(matchScore)
                .build();

        application = applicationRepository.save(application);

        // Notify employer
        createNotification(job.getPostedBy(),
                "New Application Received",
                applicant.getFullName() + " applied for " + job.getTitle(),
                Notification.NotificationType.APPLICATION_UPDATE);

        // Send email to applicant
        emailService.sendApplicationConfirmation(applicant.getEmail(), applicant.getFullName(), job.getTitle(), job.getCompany());

        return mapToResponse(application);
    }

    public Page<ApplicationDTO.ApplicationResponse> getMyApplications(Pageable pageable) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return applicationRepository.findByApplicantId(user.getId(), pageable)
                .map(this::mapToResponse);
    }

    public Page<ApplicationDTO.ApplicationResponse> getApplicationsForJob(Long jobId, Pageable pageable) {
        return applicationRepository.findByJobId(jobId, pageable).map(this::mapToResponse);
    }

    @Transactional
    public ApplicationDTO.ApplicationResponse updateApplicationStatus(Long applicationId,
                                                                       ApplicationDTO.UpdateStatusRequest request) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(email).orElseThrow();

        if (!application.getJob().getPostedBy().getId().equals(currentUser.getId())
                && currentUser.getRole() != User.Role.ROLE_ADMIN) {
            throw new RuntimeException("Not authorized");
        }

        application.setStatus(request.getStatus());
        if (request.getNotes() != null) application.setNotes(request.getNotes());

        application = applicationRepository.save(application);

        // Notify applicant
        createNotification(application.getApplicant(),
                "Application Status Updated",
                "Your application for " + application.getJob().getTitle() + " is now: " + request.getStatus(),
                Notification.NotificationType.APPLICATION_UPDATE);

        emailService.sendStatusUpdateEmail(
                application.getApplicant().getEmail(),
                application.getApplicant().getFullName(),
                application.getJob().getTitle(),
                request.getStatus().name());

        return mapToResponse(application);
    }

    @Transactional
    public ApplicationDTO.ApplicationResponse scheduleInterview(Long applicationId,
                                                                  ApplicationDTO.ScheduleInterviewRequest request) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(JobApplication.ApplicationStatus.INTERVIEW_SCHEDULED);
        application.setInterviewScheduledAt(request.getInterviewDateTime());
        application.setInterviewLink(request.getInterviewLink());
        if (request.getNotes() != null) application.setNotes(request.getNotes());

        application = applicationRepository.save(application);

        createNotification(application.getApplicant(),
                "Interview Scheduled!",
                "Interview for " + application.getJob().getTitle() + " scheduled at " + request.getInterviewDateTime(),
                Notification.NotificationType.INTERVIEW_SCHEDULED);

        emailService.sendInterviewScheduledEmail(
                application.getApplicant().getEmail(),
                application.getApplicant().getFullName(),
                application.getJob().getTitle(),
                request.getInterviewDateTime().toString(),
                request.getInterviewLink());

        return mapToResponse(application);
    }

    @Transactional
    public void withdrawApplication(Long applicationId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getApplicant().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized");
        }
        application.setStatus(JobApplication.ApplicationStatus.WITHDRAWN);
        applicationRepository.save(application);
    }

    private int calculateMatchScore(User user, Job job) {
        if (user.getSkills() == null || job.getSkills() == null) return 50;
        String[] userSkills = user.getSkills().toLowerCase().split(",");
        String[] jobSkills = job.getSkills().toLowerCase().split(",");
        int matches = 0;
        for (String us : userSkills) {
            for (String js : jobSkills) {
                if (us.trim().equals(js.trim())) matches++;
            }
        }
        return Math.min(100, 40 + (int) ((double) matches / jobSkills.length * 60));
    }

    private String saveResume(MultipartFile file, Long userId) throws IOException {
        Path uploadPath = Paths.get(uploadDir + userId);
        Files.createDirectories(uploadPath);
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);
        return uploadDir + userId + "/" + filename;
    }

    private void createNotification(User user, String title, String message, Notification.NotificationType type) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .build();
        notificationRepository.save(notification);
    }

    private ApplicationDTO.ApplicationResponse mapToResponse(JobApplication app) {
        return ApplicationDTO.ApplicationResponse.builder()
                .id(app.getId())
                .jobId(app.getJob().getId())
                .jobTitle(app.getJob().getTitle())
                .company(app.getJob().getCompany())
                .location(app.getJob().getLocation())
                .applicantId(app.getApplicant().getId())
                .applicantName(app.getApplicant().getFullName())
                .applicantEmail(app.getApplicant().getEmail())
                .status(app.getStatus())
                .coverLetter(app.getCoverLetter())
                .resumePath(app.getResumePath())
                .aiMatchScore(app.getAiMatchScore())
                .appliedAt(app.getAppliedAt())
                .updatedAt(app.getUpdatedAt())
                .interviewScheduledAt(app.getInterviewScheduledAt())
                .interviewLink(app.getInterviewLink())
                .build();
    }
}
