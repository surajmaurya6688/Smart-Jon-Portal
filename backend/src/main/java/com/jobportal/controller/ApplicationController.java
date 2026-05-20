package com.jobportal.controller;

import com.jobportal.dto.ApplicationDTO;
import com.jobportal.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @PostMapping("/jobs/{jobId}/apply")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApplicationDTO.ApplicationResponse> applyForJob(
            @PathVariable Long jobId,
            @RequestPart("data") ApplicationDTO.ApplyRequest request,
            @RequestPart(value = "resume", required = false) MultipartFile resume) throws IOException {
        return ResponseEntity.ok(applicationService.applyForJob(jobId, request, resume));
    }

    @GetMapping("/my-applications")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Page<ApplicationDTO.ApplicationResponse>> getMyApplications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getMyApplications(PageRequest.of(page, size)));
    }

    @GetMapping("/jobs/{jobId}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<Page<ApplicationDTO.ApplicationResponse>> getJobApplications(
            @PathVariable Long jobId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getApplicationsForJob(jobId, PageRequest.of(page, size)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApplicationDTO.ApplicationResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody ApplicationDTO.UpdateStatusRequest request) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(id, request));
    }

    @PostMapping("/{id}/schedule-interview")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApplicationDTO.ApplicationResponse> scheduleInterview(
            @PathVariable Long id,
            @RequestBody ApplicationDTO.ScheduleInterviewRequest request) {
        return ResponseEntity.ok(applicationService.scheduleInterview(id, request));
    }

    @PatchMapping("/{id}/withdraw")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, String>> withdrawApplication(@PathVariable Long id) {
        applicationService.withdrawApplication(id);
        return ResponseEntity.ok(Map.of("message", "Application withdrawn"));
    }
}
