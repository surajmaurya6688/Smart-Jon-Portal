import React from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import { toast } from 'react-toastify';
import './JobCard.css';

const JobCard = ({ job, onSaveToggle }) => {
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await jobsAPI.toggleSaveJob(job.id);
      toast.success(job.saved ? 'Job removed from saved' : 'Job saved!');
      if (onSaveToggle) onSaveToggle(job.id);
    } catch {
      toast.error('Please login to save jobs');
    }
  };

  const getStatusBadge = (jobType) => {
    const types = {
      FULL_TIME: { label: 'Full Time', class: 'badge-primary' },
      PART_TIME: { label: 'Part Time', class: 'badge-warning' },
      CONTRACT: { label: 'Contract', class: 'badge-accent' },
      INTERNSHIP: { label: 'Internship', class: 'badge-success' },
      FREELANCE: { label: 'Freelance', class: 'badge-error' },
    };
    return types[jobType] || { label: jobType, class: 'badge-primary' };
  };

  const getExpBadge = (level) => {
    const levels = {
      FRESHER: '🌱 Fresher',
      JUNIOR: '🔹 Junior',
      MID_LEVEL: '🔸 Mid Level',
      SENIOR: '⭐ Senior',
      LEAD: '🚀 Lead',
      MANAGER: '👑 Manager',
    };
    return levels[level] || level;
  };

  const daysAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Math.floor((new Date() - new Date(dateStr)) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return '1 day ago';
    return `${diff} days ago`;
  };

  const type = getStatusBadge(job.jobType);

  return (
    <Link to={`/jobs/${job.id}`} className="job-card">
      <div className="job-card-top">
        <div className="company-logo">
          {job.companyLogoUrl
            ? <img src={job.companyLogoUrl} alt={job.company} />
            : <span>{job.company?.[0]?.toUpperCase()}</span>
          }
        </div>
        <button className={`save-btn ${job.saved ? 'saved' : ''}`} onClick={handleSave}>
          {job.saved ? '🔖' : '🔖'}
        </button>
      </div>

      <div className="job-card-body">
        <h3 className="job-title">{job.title}</h3>
        <p className="job-company">{job.company}</p>

        <div className="job-meta">
          <span className="meta-item">📍 {job.location}</span>
          {job.remote && <span className="meta-item remote">🌐 Remote</span>}
        </div>

        <div className="job-tags">
          <span className={`badge ${type.class}`}>{type.label}</span>
          {job.experienceLevel && (
            <span className="badge badge-outline">{getExpBadge(job.experienceLevel)}</span>
          )}
          {job.aiMatchScore && (
            <span className="badge badge-success">🤖 {job.aiMatchScore}% Match</span>
          )}
        </div>

        {(job.salaryMin || job.salaryMax) && (
          <div className="job-salary">
            💰 {job.salaryCurrency || 'INR'} {job.salaryMin}
            {job.salaryMax && ` - ${job.salaryMax}`}
          </div>
        )}
      </div>

      <div className="job-card-footer">
        <span className="posted-time">{daysAgo(job.createdAt)}</span>
        <div className="footer-right">
          {job.applicationCount > 0 && (
            <span className="applicant-count">{job.applicationCount} applied</span>
          )}
          {job.applied && <span className="badge badge-success">✓ Applied</span>}
        </div>
      </div>
    </Link>
  );
};

export default JobCard;
