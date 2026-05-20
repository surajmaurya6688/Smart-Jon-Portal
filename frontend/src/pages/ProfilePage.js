import React, { useState } from 'react';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    skills: user?.skills || '',
    location: user?.location || '',
    bio: user?.bio || '',
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handlePwChange = e => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await usersAPI.updateProfile(form);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;
    setUploading(true);
    try {
      await usersAPI.uploadResume(resumeFile);
      const res = await usersAPI.getMe();
      updateUser(res.data);
      toast.success('Resume uploaded! Score updated 🎉');
      setResumeFile(null);
    } catch { toast.error('Failed to upload resume'); }
    finally { setUploading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await usersAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setLoading(false); }
  };

  const getRoleLabel = (role) => {
    if (role === 'ROLE_ADMIN') return 'Administrator';
    if (role === 'ROLE_EMPLOYER') return 'Employer';
    return 'Job Seeker';
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          {/* Sidebar */}
          <aside className="profile-sidebar card">
            <div className="profile-avatar-section">
              <div className="profile-avatar-lg">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <h2>{user?.firstName} {user?.lastName}</h2>
              <span className="badge badge-primary">{getRoleLabel(user?.role)}</span>
              <p className="profile-email">{user?.email}</p>
            </div>

            {user?.resumeScore !== null && user?.resumeScore !== undefined && (
              <div className="profile-score">
                <div className="score-bar-container">
                  <div className="score-bar-label">
                    <span>Resume Score</span>
                    <strong>{user.resumeScore}/100</strong>
                  </div>
                  <div className="score-bar-track">
                    <div
                      className="score-bar-fill"
                      style={{
                        width: `${user.resumeScore}%`,
                        background: user.resumeScore >= 80 ? 'var(--success)' : user.resumeScore >= 60 ? 'var(--warning)' : 'var(--accent)'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            <nav className="profile-nav">
              {['profile', 'resume', 'security'].map(t => (
                <button
                  key={t}
                  className={`profile-nav-btn ${tab === t ? 'active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t === 'profile' && '👤'} {t === 'resume' && '📄'} {t === 'security' && '🔒'}
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </nav>
          </aside>

          {/* Main content */}
          <div className="profile-main">
            {tab === 'profile' && (
              <div className="card profile-section">
                <h2>Edit Profile</h2>
                <form onSubmit={handleProfileSave}>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input type="text" name="firstName" className="form-input"
                        value={form.firstName} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input type="text" name="lastName" className="form-input"
                        value={form.lastName} onChange={handleChange} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input type="tel" name="phone" className="form-input"
                      placeholder="+91 9876543210" value={form.phone} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input type="text" name="location" className="form-input"
                      placeholder="City, Country" value={form.location} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Skills (comma-separated)</label>
                    <input type="text" name="skills" className="form-input"
                      placeholder="React, Node.js, Python..." value={form.skills} onChange={handleChange} />
                    <small className="form-hint">These are used for AI job matching</small>
                  </div>
                  {form.skills && (
                    <div className="skills-preview">
                      {form.skills.split(',').filter(s => s.trim()).map((s, i) => (
                        <span key={i} className="skill-tag-sm">{s.trim()}</span>
                      ))}
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">Bio</label>
                    <textarea name="bio" className="form-input" rows="4"
                      placeholder="Tell employers about yourself..." value={form.bio} onChange={handleChange} />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {tab === 'resume' && (
              <div className="card profile-section">
                <h2>Resume Management</h2>
                <div className="resume-upload-area">
                  <div className="upload-icon">📄</div>
                  <h3>Upload Your Resume</h3>
                  <p>PDF, DOC, or DOCX • Max 10MB</p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    id="resume-upload"
                    style={{ display: 'none' }}
                    onChange={e => setResumeFile(e.target.files[0])}
                  />
                  <label htmlFor="resume-upload" className="btn btn-outline">
                    Choose File
                  </label>
                  {resumeFile && (
                    <div className="resume-selected">
                      <span>📎 {resumeFile.name}</span>
                      <button className="btn btn-primary btn-sm" onClick={handleResumeUpload} disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Upload & Score'}
                      </button>
                    </div>
                  )}
                </div>
                {user?.resumePath && (
                  <div className="current-resume">
                    <h3>Current Resume</h3>
                    <div className="resume-file-item">
                      <span>📄 Resume on file</span>
                      <a href={`/${user.resumePath}`} target="_blank" rel="noreferrer"
                        className="btn btn-outline btn-sm">View</a>
                    </div>
                  </div>
                )}
                <div className="resume-tips">
                  <h3>💡 Tips to improve your score</h3>
                  <ul>
                    <li>Use a PDF format for better compatibility</li>
                    <li>Include all your skills clearly</li>
                    <li>Add quantifiable achievements</li>
                    <li>Keep it concise (1-2 pages)</li>
                    <li>Use standard section headings</li>
                  </ul>
                </div>
              </div>
            )}

            {tab === 'security' && (
              <div className="card profile-section">
                <h2>Change Password</h2>
                <form onSubmit={handlePasswordChange}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input type="password" name="currentPassword" className="form-input"
                      placeholder="••••••••" value={pwForm.currentPassword} onChange={handlePwChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input type="password" name="newPassword" className="form-input"
                      placeholder="Min 6 characters" value={pwForm.newPassword} onChange={handlePwChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input type="password" name="confirmPassword" className="form-input"
                      placeholder="Repeat new password" value={pwForm.confirmPassword} onChange={handlePwChange} required />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Updating...' : 'Change Password'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
