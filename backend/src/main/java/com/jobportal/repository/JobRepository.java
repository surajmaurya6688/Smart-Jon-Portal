package com.jobportal.repository;

import com.jobportal.model.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    Page<Job> findByStatus(Job.JobStatus status, Pageable pageable);

    Page<Job> findByPostedById(Long userId, Pageable pageable);

    @Query("SELECT j FROM Job j WHERE j.status = 'ACTIVE' AND " +
            "(:keyword IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(j.company) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
            "(:jobType IS NULL OR j.jobType = :jobType) AND " +
            "(:experienceLevel IS NULL OR j.experienceLevel = :experienceLevel) AND " +
            "(:category IS NULL OR LOWER(j.category) = LOWER(:category)) AND " +
            "(:remote IS NULL OR j.remote = :remote)")
    Page<Job> searchJobs(
            @Param("keyword") String keyword,
            @Param("location") String location,
            @Param("jobType") Job.JobType jobType,
            @Param("experienceLevel") Job.ExperienceLevel experienceLevel,
            @Param("category") String category,
            @Param("remote") Boolean remote,
            Pageable pageable);

    @Query("SELECT COUNT(j) FROM Job j WHERE j.status = 'ACTIVE'")
    long countActiveJobs();

    @Query("SELECT COUNT(j) FROM Job j WHERE j.createdAt >= :startOfMonth")
    long countJobsPostedThisMonth(@Param("startOfMonth") LocalDateTime startOfMonth);

    @Query("SELECT j FROM Job j WHERE j.status = 'ACTIVE' AND " +
            "(:skills IS NULL OR LOWER(j.skills) LIKE LOWER(CONCAT('%', :skills, '%')))")
    List<Job> findRecommendedJobs(@Param("skills") String skills, Pageable pageable);
}
