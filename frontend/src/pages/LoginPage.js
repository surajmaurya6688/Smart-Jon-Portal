import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './AuthPages.css';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      toast.success(`Welcome back, ${data.user.firstName}!`);
      if (data.user.role === 'ROLE_ADMIN') navigate('/admin');
      else if (data.user.role === 'ROLE_EMPLOYER') navigate('/employer-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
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
          <h1>Welcome back to your career journey</h1>
          <p>Thousands of opportunities waiting for you. Sign in and pick up where you left off.</p>
          <div className="auth-features">
            {['AI-powered job matching', 'Real-time application tracking', 'Direct employer messaging', 'Interview scheduling'].map((f, i) => (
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
          <h2>Sign In</h2>
          <p className="auth-subtitle">Don't have an account? <Link to="/register">Create one free</Link></p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row-between">
              <label className="remember-me">
                <input type="checkbox" /> Remember me
              </label>
              <a href="#forgot" className="forgot-link">Forgot password?</a>
            </div>

            <button type="submit" className="btn btn-primary btn-lg full-width" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="demo-accounts">
            <p className="demo-title">Demo Accounts</p>
            <div className="demo-grid">
              <button className="demo-btn" onClick={() => setForm({ email: 'user@demo.com', password: 'demo123' })}>
                👤 Job Seeker
              </button>
              <button className="demo-btn" onClick={() => setForm({ email: 'employer@demo.com', password: 'demo123' })}>
                🏢 Employer
              </button>
              <button className="demo-btn" onClick={() => setForm({ email: 'admin@demo.com', password: 'demo123' })}>
                👑 Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
