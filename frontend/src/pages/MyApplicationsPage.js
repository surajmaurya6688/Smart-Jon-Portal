import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI } from '../services/api';
import { toast } from 'react-toastify';
import './MyApplicationsPage.css';

const STATUS_CONFIG = {
  APPLIED: { label: 'Applied', color: 'badge-primary', icon: '📤' },
  UNDER_REVIEW: { label: 'Under Review', color: 'badge-warning', icon: '🔍' },
  SHORTLISTED: { label: 'Shortlisted', color: 'badge-accent', icon: '⭐' },
  INTERVIEW_SCHEDULED: { label: 'Interview', color: 'badge-primary', icon: '📅' },
  REJECTED: { label: 'Rejected', color: 'badge-error', icon: '❌' },
  OFFERED: { label: 'Offered! 🎉', color: 'badge-success', icon: '🎉' },
  ACCEPTED: { label: 'Accepted', color: 'badge-success', icon: '✅' },
  WITHDRAWN: { label: 'Withdrawn', color: 'badge-error', icon: '↩️' },
};

const MyApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    setLoading(true);
    applicationsAPI.getMyApplications({ page, size: 10 })
      .then(res => {
        setApplications(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await applicationsAPI.withdraw(appId);
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'WITHDRAWN' } : a));
      toast.success('Application withdrawn');
    } catch { toast.error('Failed to withdraw'); }
  };

  const filtered = filter === 'ALL' ? applications : applications.filter(a => a.status === filter);

  return (
    <div className="my-apps-page">
      <div className="container">
        <div className="my-apps-header">
          <h1>My Applications</h1>
          <p>Track and manage all your job applications</p>
        </div>

        {/* Filter tabs */}
        <div className="status-filters">
          {['ALL', 'APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED', 'REJECTED'].map(s => (
            <button
              key={s}
              className={`status-filter-btn ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s === 'ALL' ? '📋 All' : `${STATUS_CONFIG[s]?.icon} ${STATUS_CONFIG[s]?.label}`}
              <span className="filter-count">
                {s === 'ALL' ? applications.length : applications.filter(a => a.status === s).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="apps-empty">
            <span>📋</span>
            <h3>{filter === 'ALL' ? "No applications yet" : `No ${filter.replace('_', ' ')} applications`}</h3>
            <p>Start applying to jobs you love!</p>
            <Link to="/jobs" className="btn btn-primary">Find Jobs</Link>
          </div>
        ) : (
          <div className="apps-list">
            {filtered.map(app => {
              const cfg = STATUS_CONFIG[app.status] || { label: app.status, color: 'badge-primary', icon: '📋' };
              return (
                <div key={app.id} className="app-card card">
                  <div className="app-card-left">
                    <div className="app-company-logo">
                      {app.company?.[0]?.toUpperCase()}
                    </div>
                    <div className="app-details">
                      <Link to={`/jobs/${app.jobId}`} className="app-job-title">{app.jobTitle}</Link>
                      <span className="app-company-name">{app.company}</span>
                      <span className="app-location">📍 {app.location}</span>
                    </div>
                  </div>

                  <div className="app-card-middle">
                    {app.aiMatchScore && (
                      <div className="match-score">
                        <div className="match-bar" style={{ '--pct': `${app.aiMatchScore}%` }}>
                          <div className="match-fill" />
                        </div>
                        <span>🤖 {app.aiMatchScore}% match</span>
                      </div>
                    )}
                    {app.interviewScheduledAt && (
                      <div className="interview-info">
                        📅 Interview: {new Date(app.interviewScheduledAt).toLocaleString()}
                        {app.interviewLink && (
                          <a href={app.interviewLink} target="_blank" rel="noreferrer" className="interview-link">
                            Join →
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="app-card-right">
                    <span className={`badge ${cfg.color}`}>{cfg.icon} {cfg.label}</span>
                    <span className="app-date">Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                    {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && app.status !== 'OFFERED' && app.status !== 'ACCEPTED' && (
                      <button className="btn btn-outline btn-sm" onClick={() => handleWithdraw(app.id)}>
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>←</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} className={`page-btn ${page === i ? 'active' : ''}`} onClick={() => setPage(i)}>{i + 1}</button>
            ))}
            <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>→</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyApplicationsPage;
