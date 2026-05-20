import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './EmployerDashboard.css';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);

  useEffect(() => {
    jobsAPI.getMyJobs({ size: 20 })
      .then(res => setJobs(res.data.content || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const loadApplications = async (job) => {
    setSelectedJob(job);
    setLoadingApps(true);
    try {
      const res = await applicationsAPI.getJobApplications(job.id, { size: 50 });
      setApplications(res.data.content || []);
    } catch { toast.error('Failed to load applications'); }
    finally { setLoadingApps(false); }
  };

  const updateStatus = async (appId, status) => {
    try {
      await applicationsAPI.updateStatus(appId, { status });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update status'); }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await jobsAPI.deleteJob(jobId);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      toast.success('Job deleted');
    } catch { toast.error('Failed to delete job'); }
  };

  const STATUS_OPTIONS = ['UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'REJECTED', 'OFFERED'];

  const STATUS_COLORS = {
    APPLIED: 'badge-primary',
    UNDER_REVIEW: 'badge-warning',
    SHORTLISTED: 'badge-accent',
    INTERVIEW_SCHEDULED: 'badge-primary',
    REJECTED: 'badge-error',
    OFFERED: 'badge-success',
    ACCEPTED: 'badge-success',
    WITHDRAWN: 'badge-error',
  };

  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0);
  const activeJobs = jobs.filter(j => j.status === 'ACTIVE').length;

  return (
    <div className="employer-dashboard">
      <div className="container">
        <div className="emp-header">
          <div>
            <h1>Employer Dashboard</h1>
            <p>Manage your job postings and review applicants</p>
          </div>
          <Link to="/post-job" className="btn btn-primary">+ Post New Job</Link>
        </div>

        {/* Stats */}
        <div className="emp-stats">
          <div className="emp-stat">
            <span className="emp-stat-icon">📋</span>
            <div>
              <strong>{jobs.length}</strong>
              <span>Total Jobs</span>
            </div>
          </div>
          <div className="emp-stat">
            <span className="emp-stat-icon">✅</span>
            <div>
              <strong>{activeJobs}</strong>
              <span>Active</span>
            </div>
          </div>
          <div className="emp-stat">
            <span className="emp-stat-icon">👥</span>
            <div>
              <strong>{totalApplicants}</strong>
              <span>Total Applicants</span>
            </div>
          </div>
        </div>

        <div className="emp-layout">
          {/* Jobs list */}
          <div className="emp-jobs-panel">
            <h2>Your Job Postings</h2>
            {loading ? (
              <div className="loading-container"><div className="spinner" /></div>
            ) : jobs.length === 0 ? (
              <div className="emp-empty">
                <span>📋</span>
                <p>No jobs posted yet.</p>
                <Link to="/post-job" className="btn btn-primary btn-sm">Post First Job</Link>
              </div>
            ) : (
              <div className="emp-jobs-list">
                {jobs.map(job => (
                  <div
                    key={job.id}
                    className={`emp-job-card ${selectedJob?.id === job.id ? 'selected' : ''}`}
                    onClick={() => loadApplications(job)}
                  >
                    <div className="emp-job-info">
                      <h3>{job.title}</h3>
                      <span>{job.company} • {job.location}</span>
                      <div className="emp-job-meta">
                        <span className={`badge ${job.status === 'ACTIVE' ? 'badge-success' : 'badge-error'}`}>
                          {job.status}
                        </span>
                        <span className="badge badge-primary">{job.applicationCount || 0} applicants</span>
                      </div>
                    </div>
                    <div className="emp-job-actions" onClick={e => e.stopPropagation()}>
                      <Link to={`/post-job?edit=${job.id}`} className="btn btn-outline btn-sm">Edit</Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteJob(job.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Applications panel */}
          <div className="emp-apps-panel">
            {!selectedJob ? (
              <div className="emp-apps-empty">
                <span>👈</span>
                <p>Select a job to view applicants</p>
              </div>
            ) : (
              <>
                <div className="emp-apps-header">
                  <h2>{selectedJob.title}</h2>
                  <span className="text-muted">{applications.length} applicants</span>
                </div>
                {loadingApps ? (
                  <div className="loading-container"><div className="spinner" /></div>
                ) : applications.length === 0 ? (
                  <div className="emp-apps-empty">
                    <span>📭</span>
                    <p>No applications yet for this job.</p>
                  </div>
                ) : (
                  <div className="applicants-list">
                    {applications.map(app => (
                      <div key={app.id} className="applicant-card">
                        <div className="applicant-avatar">
                          {app.applicantName?.[0]?.toUpperCase()}
                        </div>
                        <div className="applicant-info">
                          <strong>{app.applicantName}</strong>
                          <span>{app.applicantEmail}</span>
                          <div className="applicant-meta">
                            <span className={`badge ${STATUS_COLORS[app.status] || 'badge-primary'}`}>
                              {app.status?.replace('_', ' ')}
                            </span>
                            {app.aiMatchScore && (
                              <span className="badge badge-success">🤖 {app.aiMatchScore}% match</span>
                            )}
                            <span className="text-muted" style={{ fontSize: '12px' }}>
                              {new Date(app.appliedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="applicant-actions">
                          <select
                            className="status-select form-input"
                            value={app.status}
                            onChange={e => updateStatus(app.id, e.target.value)}
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s}>{s.replace('_', ' ')}</option>
                            ))}
                          </select>
                          {app.resumePath && (
                            <a href={`/${app.resumePath}`} target="_blank" rel="noreferrer"
                              className="btn btn-outline btn-sm">
                              📄 Resume
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
