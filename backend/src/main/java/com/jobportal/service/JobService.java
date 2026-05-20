package com.jobportal.service;

import com.jobportal.dto.JobDTO;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobApplicationRepository applicationRepository;

    @Transactional
    public JobDTO.JobResponse createJob(JobDTO.CreateJobRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User poster = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .company(request.getCompany())
                .location(request.getLocation())
                .jobType(request.getJobType())
                .experienceLevel(request.getExperienceLevel())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .salaryCurrency(request.getSalaryCurrency() != null ? request.getSalaryCurrency() : "INR")
                .skills(request.getSkills())
                .category(request.getCategory())
                .deadline(request.getDeadline())
                .status(Job.JobStatus.ACTIVE)
                .companyLogoUrl(request.getCompanyLogoUrl())
                .remote(request.isRemote())
                .postedBy(poster)
                .viewCount(0)
                .build();

        return mapToJobResponse(jobRepository.save(job), poster);
    }

    public Page<JobDTO.JobResponse> searchJobs(String keyword, String location,
                                                Job.JobType jobType, Job.ExperienceLevel experienceLevel,
                                                String category, Boolean remote, Pageable pageable) {
        Page<Job> jobs = jobRepository.searchJobs(keyword, location, jobType, experienceLevel, category, remote, pageable);
        String currentUserEmail = getCurrentUserEmail();
        User currentUser = currentUserEmail != null ? userRepository.findByEmail(currentUserEmail).orElse(null) : null;

        return jobs.map(job -> mapToJobResponseWithUser(job, currentUser));
    }

    public JobDTO.JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setViewCount(job.getViewCount() + 1);
        jobRepository.save(job);

        String currentUserEmail = getCurrentUserEmail();
        User currentUser = currentUserEmail != null ? userRepository.findByEmail(currentUserEmail).orElse(null) : null;
        return mapToJobResponseWithUser(job, currentUser);
    }

    @Transactional
    public JobDTO.JobResponse updateJob(Long id, JobDTO.CreateJobRequest request) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        if (!job.getPostedBy().getEmail().equals(email)) {
            throw new RuntimeException("Not authorized to update this job");
        }

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setJobType(request.getJobType());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setSkills(request.getSkills());
        job.setCategory(request.getCategory());
        job.setDeadline(request.getDeadline());
        job.setRemote(request.isRemote());

        return mapToJobResponse(jobRepository.save(job), job.getPostedBy());
    }

    @Transactional
    public void deleteJob(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        if (!job.getPostedBy().getEmail().equals(email) && user.getRole() != User.Role.ROLE_ADMIN) {
            throw new RuntimeException("Not authorized to delete this job");
        }
        jobRepository.delete(job);
    }

    public Page<JobDTO.JobResponse> getMyPostedJobs(Pageable pageable) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        Page<Job> jobs = jobRepository.findByPostedById(user.getId(), pageable);
        return jobs.map(job -> mapToJobResponse(job, user));
    }

    @Transactional
    public void toggleSaveJob(Long jobId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));

        if (user.getSavedJobs().contains(job)) {
            user.getSavedJobs().remove(job);
        } else {
            user.getSavedJobs().add(job);
        }
        userRepository.save(user);
    }

    public Page<JobDTO.JobResponse> getSavedJobs(Pageable pageable) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        List<Job> savedJobs = user.getSavedJobs().stream().toList();
        List<JobDTO.JobResponse> responses = savedJobs.stream()
                .map(job -> mapToJobResponseWithUser(job, user))
                .collect(Collectors.toList());
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), responses.size());
        return new PageImpl<>(responses.subList(start, end), pageable, responses.size());
    }

    public List<JobDTO.JobResponse> getRecommendedJobs() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        List<Job> recommended = jobRepository.findRecommendedJobs(user.getSkills(),
                org.springframework.data.domain.PageRequest.of(0, 10));
        return recommended.stream().map(job -> mapToJobResponseWithUser(job, user)).collect(Collectors.toList());
    }

    public JobDTO.JobStatsResponse getJobStats() {
        long total = jobRepository.count();
        long active = jobRepository.countActiveJobs();
        long applications = applicationRepository.count();
        long thisMonth = jobRepository.countJobsPostedThisMonth(
                LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0));

        return JobDTO.JobStatsResponse.builder()
                .totalJobs(total)
                .activeJobs(active)
                .totalApplications(applications)
                .jobsPostedThisMonth(thisMonth)
                .build();
    }

    private String getCurrentUserEmail() {
        try {
            return SecurityContextHolder.getContext().getAuthentication().getName();
        } catch (Exception e) {
            return null;
        }
    }

    private JobDTO.JobResponse mapToJobResponse(Job job, User poster) {
        return JobDTO.JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .company(job.getCompany())
                .location(job.getLocation())
                .jobType(job.getJobType())
                .experienceLevel(job.getExperienceLevel())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .salaryCurrency(job.getSalaryCurrency())
                .skills(job.getSkills())
                .category(job.getCategory())
                .deadline(job.getDeadline())
                .status(job.getStatus())
                .companyLogoUrl(job.getCompanyLogoUrl())
                .remote(job.isRemote())
                .postedById(poster != null ? poster.getId() : null)
                .postedByName(poster != null ? poster.getFullName() : null)
                .applicationCount((int) applicationRepository.countByJobId(job.getId()))
                .viewCount(job.getViewCount())
                .createdAt(job.getCreatedAt())
                .build();
    }

    private JobDTO.JobResponse mapToJobResponseWithUser(Job job, User currentUser) {
        JobDTO.JobResponse response = mapToJobResponse(job, job.getPostedBy());
        if (currentUser != null) {
            response.setSaved(currentUser.getSavedJobs().contains(job));
            response.setApplied(applicationRepository.existsByJobIdAndApplicantId(job.getId(), currentUser.getId()));
        }
        return response;
    }
}
