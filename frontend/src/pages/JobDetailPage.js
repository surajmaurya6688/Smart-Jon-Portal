import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './JobDetailPage.css';

const JobDetailPage = () => {
  const { id } = useParams();
  const { user, isJobSeeker } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    jobsAPI.getJobById(id)
      .then(res => setJob(res.data))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!user) { navigate('/login'); return; }
    setApplying(true);
    try {
      await applicationsAPI.applyForJob(id, { coverLetter }, resumeFile);
      toast.success('Application submitted successfully! 🎉');
      setShowApplyModal(false);
      setJob(prev => ({ ...prev, applied: true }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      await jobsAPI.toggleSaveJob(id);
      setJob(prev => ({ ...prev, saved: !prev.saved }));
      toast.success(job.saved ? 'Removed from saved' : 'Job saved!');
    } catch { toast.error('Failed to save job'); }
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  if (!job) return null;

  const skills = job.skills ? job.skills.split(',').map(s => s.trim()) : [];

  return (
    <div className="job-detail-page">
      <div className="container job-detail-layout">
        <main className="job-detail-main">
          {/* Header */}
          <div className="job-detail-header card">
            <div className="job-header-top">
              <div className="company-logo-lg">
                {job.companyLogoUrl
                  ? <img src={job.companyLogoUrl} alt={job.company} />
                  : <span>{job.company?.[0]?.toUpperCase()}</span>
                }
              </div>
              <div className="job-header-actions">
                <button className={`btn btn-outline ${job.saved ? 'saved' : ''}`} onClick={handleSave}>
                  {job.saved ? '🔖 Saved' : '🔖 Save'}
                </button>
                {isJobSeeker() && !job.applied && (
                  <button className="btn btn-primary" onClick={() => setShowApplyModal(true)}>
                    Apply Now →
                  </button>
                )}
                {job.applied && (
                  <span className="badge badge-success" style={{ padding: '12px 20px', fontSize: '14px' }}>
                    ✓ Applied
                  </span>
                )}
              </div>
            </div>

            <h1 className="job-detail-title">{job.title}</h1>
            <p className="job-detail-company">{job.company}</p>

            <div className="job-detail-meta">
              <span>📍 {job.location}</span>
              {job.remote && <span className="remote-badge">🌐 Remote</span>}
              <span>⏰ {job.jobType?.replace('_', ' ')}</span>
              {job.experienceLevel && <span>👤 {job.experienceLevel?.replace('_', ' ')}</span>}
              {(job.salaryMin || job.salaryMax) && (
                <span>💰 {job.salaryCurrency} {job.salaryMin}{job.salaryMax ? ` - ${job.salaryMax}` : ''}</span>
              )}
            </div>

            <div className="job-detail-stats">
              <div className="stat">
                <strong>{job.applicationCount || 0}</strong>
                <span>Applicants</span>
              </div>
              <div className="stat">
                <strong>{job.viewCount || 0}</strong>
                <span>Views</span>
              </div>
              {job.deadline && (
                <div className="stat">
                  <strong>{new Date(job.deadline).toLocaleDateString()}</strong>
                  <span>Deadline</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="card job-section">
            <h2>Job Description</h2>
            <div className="job-description"
              dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br/>') }} />
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="card job-section">
              <h2>Required Skills</h2>
              <div className="skills-list">
                {skills.map((skill, i) => (
                  <span key={i} className="skill-tag">{skill}</span>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Sidebar */}
        <aside className="job-detail-sidebar">
          <div className="card sidebar-card">
            <h3>Job Overview</h3>
            <div className="overview-list">
              <div className="overview-item">
                <span className="ov-icon">🏢</span>
                <div><small>Company</small><strong>{job.company}</strong></div>
              </div>
              <div className="overview-item">
                <span className="ov-icon">📍</span>
                <div><small>Location</small><strong>{job.location}</strong></div>
              </div>
              <div className="overview-item">
                <span className="ov-icon">⏰</span>
                <div><small>Job Type</small><strong>{job.jobType?.replace('_', ' ')}</strong></div>
              </div>
              {job.experienceLevel && (
                <div className="overview-item">
                  <span className="ov-icon">📊</span>
                  <div><small>Experience</small><strong>{job.experienceLevel?.replace('_', ' ')}</strong></div>
                </div>
              )}
              {job.category && (
                <div className="overview-item">
                  <span className="ov-icon">🏷️</span>
                  <div><small>Category</small><strong>{job.category}</strong></div>
                </div>
              )}
              <div className="overview-item">
                <span className="ov-icon">📅</span>
                <div><small>Posted On</small><strong>{new Date(job.createdAt).toLocaleDateString()}</strong></div>
              </div>
            </div>
          </div>

          {isJobSeeker() && !job.applied && (
            <button className="btn btn-primary btn-lg full-apply-btn" onClick={() => setShowApplyModal(true)}>
              Apply for this Job →
            </button>
          )}
        </aside>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply for {job.title}</h2>
              <button className="modal-close" onClick={() => setShowApplyModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Cover Letter (Optional)</label>
                <textarea
                  className="form-input"
                  rows="5"
                  placeholder="Tell the employer why you're a great fit..."
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Resume (Optional - uses profile resume if not uploaded)</label>
                <input
                  type="file"
                  className="form-input"
                  accept=".pdf,.doc,.docx"
                  onChange={e => setResumeFile(e.target.files[0])}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowApplyModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleApply} disabled={applying}>
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailPage;
