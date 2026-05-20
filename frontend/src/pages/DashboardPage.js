import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI, jobsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

const STATUS_CONFIG = {
  APPLIED: { label: 'Applied', color: 'badge-primary' },
  UNDER_REVIEW: { label: 'Under Review', color: 'badge-warning' },
  SHORTLISTED: { label: 'Shortlisted', color: 'badge-accent' },
  INTERVIEW_SCHEDULED: { label: 'Interview', color: 'badge-primary' },
  REJECTED: { label: 'Rejected', color: 'badge-error' },
  OFFERED: { label: 'Offered! 🎉', color: 'badge-success' },
  ACCEPTED: { label: 'Accepted', color: 'badge-success' },
  WITHDRAWN: { label: 'Withdrawn', color: 'badge-error' },
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      applicationsAPI.getMyApplications({ size: 5 }),
      jobsAPI.getRecommendedJobs(),
    ]).then(([appsRes, recRes]) => {
      setApplications(appsRes.data.content || []);
      setRecommended(recRes.data.slice(0, 4) || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: applications.length,
    underReview: applications.filter(a => a.status === 'UNDER_REVIEW').length,
    interviews: applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').length,
    offers: applications.filter(a => a.status === 'OFFERED' || a.status === 'ACCEPTED').length,
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Welcome */}
        <div className="dashboard-welcome">
          <div>
            <h1>Welcome back, {user?.firstName}! 👋</h1>
            <p>Track your applications and discover new opportunities.</p>
          </div>
          <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <strong>{stats.total}</strong>
              <span>Applications</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔍</div>
            <div className="stat-info">
              <strong>{stats.underReview}</strong>
              <span>Under Review</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <strong>{stats.interviews}</strong>
              <span>Interviews</span>
            </div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-icon">🎉</div>
            <div className="stat-info">
              <strong>{stats.offers}</strong>
              <span>Offers</span>
            </div>
          </div>
        </div>

        {/* Resume Score */}
        {user?.resumeScore !== null && user?.resumeScore !== undefined && (
          <div className="resume-score-card card">
            <div className="score-left">
              <h3>Your Resume Score</h3>
              <p>Upload a well-formatted PDF resume to improve your visibility to employers.</p>
              <Link to="/profile" className="btn btn-primary btn-sm">Update Resume</Link>
            </div>
            <div className="score-circle" style={{ '--score': user.resumeScore }}>
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border)" strokeWidth="8" />
                <circle cx="50" cy="50" r="40" fill="none"
                  stroke={user.resumeScore >= 80 ? 'var(--success)' : user.resumeScore >= 60 ? 'var(--warning)' : 'var(--accent)'}
                  strokeWidth="8"
                  strokeDasharray={`${user.resumeScore * 2.51} 251`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="score-text">
                <strong>{user.resumeScore}</strong>
                <span>/100</span>
              </div>
            </div>
          </div>
        )}

        <div className="dashboard-columns">
          {/* Applications */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Applications</h2>
              <Link to="/my-applications" className="see-all">View all →</Link>
            </div>
            {applications.length === 0 ? (
              <div className="empty-card card">
                <span>📋</span>
                <h3>No applications yet</h3>
                <p>Start applying to jobs you love!</p>
                <Link to="/jobs" className="btn btn-primary btn-sm">Find Jobs</Link>
              </div>
            ) : (
              <div className="applications-list">
                {applications.map(app => {
                  const cfg = STATUS_CONFIG[app.status] || { label: app.status, color: 'badge-primary' };
                  return (
                    <div key={app.id} className="application-item card">
                      <div className="app-info">
                        <Link to={`/jobs/${app.jobId}`} className="app-title">{app.jobTitle}</Link>
                        <span className="app-company">{app.company}</span>
                        <span className="app-date">{new Date(app.appliedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="app-right">
                        <span className={`badge ${cfg.color}`}>{cfg.label}</span>
                        {app.aiMatchScore && (
                          <span className="badge badge-outline">🤖 {app.aiMatchScore}%</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recommended */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recommended for You</h2>
              <Link to="/jobs" className="see-all">View all →</Link>
            </div>
            {recommended.length === 0 ? (
              <div className="empty-card card">
                <span>🤖</span>
                <h3>Add skills to get recommendations</h3>
                <Link to="/profile" className="btn btn-primary btn-sm">Update Profile</Link>
              </div>
            ) : (
              <div className="recommended-list">
                {recommended.map(job => (
                  <Link to={`/jobs/${job.id}`} key={job.id} className="rec-job-card card">
                    <div className="rec-logo">
                      {job.company?.[0]?.toUpperCase()}
                    </div>
                    <div className="rec-info">
                      <strong>{job.title}</strong>
                      <span>{job.company} • {job.location}</span>
                    </div>
                    <span className="badge badge-primary">{job.jobType?.replace('_', ' ')}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
