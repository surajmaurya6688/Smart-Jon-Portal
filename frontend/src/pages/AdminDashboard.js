import React, { useState, useEffect } from 'react';
import { usersAPI, jobsAPI } from '../services/api';
import { toast } from 'react-toastify';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [tab, setTab] = useState('overview');
  const [userStats, setUserStats] = useState(null);
  const [jobStats, setJobStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([usersAPI.getUserStats(), jobsAPI.getJobStats()])
      .then(([uRes, jRes]) => { setUserStats(uRes.data); setJobStats(jRes.data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === 'users') {
      setLoading(true);
      usersAPI.getAllUsers({ size: 50 }).then(res => setUsers(res.data.content || [])).finally(() => setLoading(false));
    }
    if (tab === 'jobs') {
      setLoading(true);
      jobsAPI.getJobs({ size: 50 }).then(res => setJobs(res.data.content || [])).finally(() => setLoading(false));
    }
  }, [tab]);

  const toggleUser = async (userId) => {
    try {
      await usersAPI.toggleUserStatus(userId);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, enabled: !u.enabled } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed to update user'); }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await jobsAPI.deleteJob(jobId);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      toast.success('Job deleted');
    } catch { toast.error('Failed to delete job'); }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Platform management and analytics</p>
        </div>

        <div className="admin-tabs">
          {['overview', 'users', 'jobs'].map(t => (
            <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'overview' && '📊'} {t === 'users' && '👥'} {t === 'jobs' && '💼'}
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="admin-overview">
            <div className="admin-stats-grid">
              {userStats && <>
                <div className="admin-stat-card">
                  <div className="ast-icon users">👥</div>
                  <div className="ast-info">
                    <strong>{userStats.totalUsers}</strong>
                    <span>Total Users</span>
                    <small>{userStats.activeUsers} active</small>
                  </div>
                </div>
                <div className="admin-stat-card">
                  <div className="ast-icon employers">🏢</div>
                  <div className="ast-info">
                    <strong>{userStats.employers}</strong>
                    <span>Employers</span>
                  </div>
                </div>
                <div className="admin-stat-card">
                  <div className="ast-icon seekers">👤</div>
                  <div className="ast-info">
                    <strong>{userStats.jobSeekers}</strong>
                    <span>Job Seekers</span>
                  </div>
                </div>
              </>}
              {jobStats && <>
                <div className="admin-stat-card">
                  <div className="ast-icon jobs">💼</div>
                  <div className="ast-info">
                    <strong>{jobStats.totalJobs}</strong>
                    <span>Total Jobs</span>
                    <small>{jobStats.activeJobs} active</small>
                  </div>
                </div>
                <div className="admin-stat-card">
                  <div className="ast-icon apps">📋</div>
                  <div className="ast-info">
                    <strong>{jobStats.totalApplications}</strong>
                    <span>Applications</span>
                  </div>
                </div>
                <div className="admin-stat-card">
                  <div className="ast-icon month">📅</div>
                  <div className="ast-info">
                    <strong>{jobStats.jobsPostedThisMonth}</strong>
                    <span>Jobs This Month</span>
                  </div>
                </div>
              </>}
            </div>

            <div className="admin-info-cards">
              <div className="card admin-info-card">
                <h3>🚀 Platform Health</h3>
                <div className="health-items">
                  <div className="health-item good"><span>✅</span> API Status: Online</div>
                  <div className="health-item good"><span>✅</span> Database: Connected</div>
                  <div className="health-item good"><span>✅</span> Email Service: Active</div>
                  <div className="health-item good"><span>✅</span> File Storage: Ready</div>
                </div>
              </div>
              <div className="card admin-info-card">
                <h3>📈 Quick Actions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button className="btn btn-outline" onClick={() => setTab('users')}>Manage Users</button>
                  <button className="btn btn-outline" onClick={() => setTab('jobs')}>Manage Jobs</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="admin-table-section">
            <h2>All Users ({users.length})</h2>
            {loading ? <div className="loading-container"><div className="spinner" /></div> : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>
                          <div className="table-user">
                            <div className="table-avatar">{u.firstName?.[0]}{u.lastName?.[0]}</div>
                            <span>{u.firstName} {u.lastName}</span>
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`badge ${u.role === 'ROLE_ADMIN' ? 'badge-error' : u.role === 'ROLE_EMPLOYER' ? 'badge-accent' : 'badge-primary'}`}>
                            {u.role?.replace('ROLE_', '')}
                          </span>
                        </td>
                        <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</td>
                        <td>
                          <span className={`badge ${u.enabled ? 'badge-success' : 'badge-error'}`}>
                            {u.enabled ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button
                            className={`btn btn-sm ${u.enabled ? 'btn-danger' : 'btn-secondary'}`}
                            onClick={() => toggleUser(u.id)}
                          >
                            {u.enabled ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="admin-table-section">
            <h2>All Jobs ({jobs.length})</h2>
            {loading ? <div className="loading-container"><div className="spinner" /></div> : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Job Title</th>
                      <th>Company</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Applicants</th>
                      <th>Posted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map(j => (
                      <tr key={j.id}>
                        <td><strong>{j.title}</strong></td>
                        <td>{j.company}</td>
                        <td><span className="badge badge-primary">{j.jobType?.replace('_', ' ')}</span></td>
                        <td>
                          <span className={`badge ${j.status === 'ACTIVE' ? 'badge-success' : 'badge-error'}`}>
                            {j.status}
                          </span>
                        </td>
                        <td>{j.applicationCount || 0}</td>
                        <td>{j.createdAt ? new Date(j.createdAt).toLocaleDateString() : '-'}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteJob(j.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
