package com.jobportal.dto;

import com.jobportal.model.JobApplication;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class ApplicationDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplyRequest {
        private String coverLetter;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationResponse {
        private Long id;
        private Long jobId;
        private String jobTitle;
        private String company;
        private String location;
        private Long applicantId;
        private String applicantName;
        private String applicantEmail;
        private JobApplication.ApplicationStatus status;
        private String coverLetter;
        private String resumePath;
        private Integer aiMatchScore;
        private LocalDateTime appliedAt;
        private LocalDateTime updatedAt;
        private LocalDateTime interviewScheduledAt;
        private String interviewLink;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateStatusRequest {
        private JobApplication.ApplicationStatus status;
        private String notes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScheduleInterviewRequest {
        private LocalDateTime interviewDateTime;
        private String interviewLink;
        private String notes;
    }
}
