package com.jobportal.dto;

import com.jobportal.model.Job;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class JobDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateJobRequest {
        @NotBlank(message = "Job title is required")
        private String title;

        @NotBlank(message = "Job description is required")
        private String description;

        @NotBlank(message = "Company name is required")
        private String company;

        @NotBlank(message = "Location is required")
        private String location;

        @NotNull(message = "Job type is required")
        private Job.JobType jobType;

        private Job.ExperienceLevel experienceLevel;

        private String salaryMin;
        private String salaryMax;
        private String salaryCurrency;

        private String skills;

        private String category;

        private LocalDate deadline;

        private String companyLogoUrl;

        private boolean remote;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JobResponse {
        private Long id;
        private String title;
        private String description;
        private String company;
        private String location;
        private Job.JobType jobType;
        private Job.ExperienceLevel experienceLevel;
        private String salaryMin;
        private String salaryMax;
        private String salaryCurrency;
        private String skills;
        private String category;
        private LocalDate deadline;
        private Job.JobStatus status;
        private String companyLogoUrl;
        private boolean remote;
        private Long postedById;
        private String postedByName;
        private int applicationCount;
        private Integer viewCount;
        private LocalDateTime createdAt;
        private boolean saved;
        private boolean applied;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JobStatsResponse {
        private long totalJobs;
        private long activeJobs;
        private long totalApplications;
        private long jobsPostedThisMonth;
    }
}
