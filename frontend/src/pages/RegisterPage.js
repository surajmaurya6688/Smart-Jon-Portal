import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './AuthPages.css';

const RegisterPage = () => {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', phone: '', role: 'ROLE_USER'
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome aboard 🎉');
      if (form.role === 'ROLE_EMPLOYER') navigate('/employer-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-brand">
            <span className="brand-icon">⚡</span>
            <span>JobPortal</span>
          </div>
          <h1>Start your career journey today</h1>
          <p>Create a free account and get matched with thousands of jobs using our AI engine.</p>
          <div className="auth-features">
            {['Free forever for job seekers', 'AI resume scoring', 'Smart job recommendations', 'One-click applications'].map((f, i) => (
              <div key={i} className="auth-feature">
                <span className="feature-check">✓</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Already have an account? <Link to="/login">Sign in</Link></p>

          {/* Role toggle */}
          <div className="role-toggle">
            <button
              type="button"
              className={`role-btn ${form.role === 'ROLE_USER' ? 'active' : ''}`}
              onClick={() => setForm({ ...form, role: 'ROLE_USER' })}
            >
              👤 Job Seeker
            </button>
            <button
              type="button"
              className={`role-btn ${form.role === 'ROLE_EMPLOYER' ? 'active' : ''}`}
              onClick={() => setForm({ ...form, role: 'ROLE_EMPLOYER' })}
            >
              🏢 Employer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input type="text" name="firstName" className="form-input"
                  placeholder="John" value={form.firstName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input type="text" name="lastName" className="form-input"
                  placeholder="Doe" value={form.lastName} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" name="email" className="form-input"
                placeholder="you@example.com" value={form.email} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="tel" name="phone" className="form-input"
                placeholder="+91 9876543210" value={form.phone} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" name="password" className="form-input"
                placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
            </div>

            <button type="submit" className="btn btn-primary btn-lg full-width" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Free Account'}
            </button>

            <p className="terms-text">
              By registering, you agree to our <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
