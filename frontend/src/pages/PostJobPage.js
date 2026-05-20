import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import { toast } from 'react-toastify';
import './PostJobPage.css';

const CATEGORIES = ['Technology', 'Finance', 'Healthcare', 'Design', 'Marketing', 'Legal', 'Education', 'Engineering', 'Sales', 'Operations', 'HR', 'Other'];

const PostJobPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '', description: '', company: '', location: '',
    jobType: 'FULL_TIME', experienceLevel: 'FRESHER',
    salaryMin: '', salaryMax: '', salaryCurrency: 'INR',
    skills: '', category: 'Technology', deadline: '',
    companyLogoUrl: '', remote: false,
  });

  useEffect(() => {
    if (editId) {
      jobsAPI.getJobById(editId).then(res => {
        const j = res.data;
        setForm({
          title: j.title || '', description: j.description || '',
          company: j.company || '', location: j.location || '',
          jobType: j.jobType || 'FULL_TIME', experienceLevel: j.experienceLevel || 'FRESHER',
          salaryMin: j.salaryMin || '', salaryMax: j.salaryMax || '',
          salaryCurrency: j.salaryCurrency || 'INR', skills: j.skills || '',
          category: j.category || 'Technology',
          deadline: j.deadline ? j.deadline.slice(0, 10) : '',
          companyLogoUrl: j.companyLogoUrl || '', remote: j.remote || false,
        });
      }).catch(() => toast.error('Failed to load job'));
    }
  }, [editId]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.deadline) delete payload.deadline;
      if (editId) {
        await jobsAPI.updateJob(editId, payload);
        toast.success('Job updated successfully!');
      } else {
        await jobsAPI.createJob(payload);
        toast.success('Job posted successfully! 🎉');
      }
      navigate('/employer-dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job-page">
      <div className="container">
        <div className="post-job-header">
          <h1>{editId ? 'Edit Job Posting' : 'Post a New Job'}</h1>
          <p>{editId ? 'Update your job details below.' : 'Fill in the details to attract the best candidates.'}</p>
        </div>

        <div className="post-job-layout">
          <form onSubmit={handleSubmit} className="post-job-form">
            {/* Basic Info */}
            <div className="form-section card">
              <h2>📋 Basic Information</h2>

              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input type="text" name="title" className="form-input"
                  placeholder="e.g. Senior React Developer" value={form.title}
                  onChange={handleChange} required />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input type="text" name="company" className="form-input"
                    placeholder="Your company name" value={form.company}
                    onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Logo URL</label>
                  <input type="url" name="companyLogoUrl" className="form-input"
                    placeholder="https://..." value={form.companyLogoUrl}
                    onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Job Description *</label>
                <textarea name="description" className="form-input"
                  rows="8" placeholder="Describe the role, responsibilities, and requirements..."
                  value={form.description} onChange={handleChange} required />
              </div>
            </div>

            {/* Job Details */}
            <div className="form-section card">
              <h2>⚙️ Job Details</h2>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Job Type *</label>
                  <select name="jobType" className="form-input" value={form.jobType} onChange={handleChange}>
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="FREELANCE">Freelance</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select name="experienceLevel" className="form-input" value={form.experienceLevel} onChange={handleChange}>
                    <option value="FRESHER">Fresher</option>
                    <option value="JUNIOR">Junior (1-2 years)</option>
                    <option value="MID_LEVEL">Mid Level (3-5 years)</option>
                    <option value="SENIOR">Senior (5+ years)</option>
                    <option value="LEAD">Lead</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input type="text" name="location" className="form-input"
                    placeholder="City, State or Country" value={form.location}
                    onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select name="category" className="form-input" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <label className="remote-checkbox">
                <input type="checkbox" name="remote" checked={form.remote} onChange={handleChange} />
                <span>🌐 This is a remote position</span>
              </label>
            </div>

            {/* Salary */}
            <div className="form-section card">
              <h2>💰 Salary & Deadline</h2>
              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select name="salaryCurrency" className="form-input" value={form.salaryCurrency} onChange={handleChange}>
                    <option value="INR">INR ₹</option>
                    <option value="USD">USD $</option>
                    <option value="EUR">EUR €</option>
                    <option value="GBP">GBP £</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Min Salary</label>
                  <input type="text" name="salaryMin" className="form-input"
                    placeholder="e.g. 500000" value={form.salaryMin} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Salary</label>
                  <input type="text" name="salaryMax" className="form-input"
                    placeholder="e.g. 1000000" value={form.salaryMax} onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Application Deadline</label>
                <input type="date" name="deadline" className="form-input"
                  value={form.deadline} onChange={handleChange}
                  min={new Date().toISOString().slice(0, 10)} />
              </div>
            </div>

            {/* Skills */}
            <div className="form-section card">
              <h2>🛠️ Required Skills</h2>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input type="text" name="skills" className="form-input"
                  placeholder="e.g. React, Node.js, PostgreSQL, Docker"
                  value={form.skills} onChange={handleChange} />
                <small className="form-hint">Enter skills separated by commas. Used for AI matching.</small>
              </div>
              {form.skills && (
                <div className="skills-preview">
                  {form.skills.split(',').filter(s => s.trim()).map((s, i) => (
                    <span key={i} className="skill-tag">{s.trim()}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline btn-lg"
                onClick={() => navigate('/employer-dashboard')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Saving...' : editId ? 'Update Job' : 'Post Job 🚀'}
              </button>
            </div>
          </form>

          {/* Preview */}
          <aside className="post-job-sidebar">
            <div className="card preview-card">
              <h3>📌 Tips for Better Applications</h3>
              <ul className="tips-list">
                <li>Be specific about required skills and experience</li>
                <li>Include salary range to attract serious candidates</li>
                <li>Add detailed job description for better AI matching</li>
                <li>Set a realistic application deadline</li>
                <li>Mention remote/hybrid options clearly</li>
              </ul>
            </div>
            {form.title && (
              <div className="card preview-card">
                <h3>👁️ Preview</h3>
                <div className="job-preview">
                  <strong>{form.title}</strong>
                  <span>{form.company || 'Your Company'} • {form.location || 'Location'}</span>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                    <span className="badge badge-primary">{form.jobType?.replace('_', ' ')}</span>
                    {form.remote && <span className="badge badge-success">Remote</span>}
                    {form.experienceLevel && <span className="badge badge-outline">{form.experienceLevel?.replace('_', ' ')}</span>}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PostJobPage;
