package com.jobportal.repository;

import com.jobportal.model.JobApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    Page<JobApplication> findByApplicantId(Long applicantId, Pageable pageable);

    Page<JobApplication> findByJobId(Long jobId, Pageable pageable);

    Optional<JobApplication> findByJobIdAndApplicantId(Long jobId, Long applicantId);

    boolean existsByJobIdAndApplicantId(Long jobId, Long applicantId);

    @Query("SELECT COUNT(a) FROM JobApplication a WHERE a.job.postedBy.id = :employerId")
    long countApplicationsForEmployer(@Param("employerId") Long employerId);

    long countByJobId(Long jobId);
}
