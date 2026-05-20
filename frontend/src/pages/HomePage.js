import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import JobCard from '../components/jobs/JobCard';
import './HomePage.css';

const HomePage = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [stats, setStats] = useState({ totalJobs: 0, activeJobs: 0, totalApplications: 0 });
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    jobsAPI.getJobs({ size: 6 }).then(res => setFeaturedJobs(res.data.content || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?keyword=${searchKeyword}&location=${searchLocation}`);
  };

  const categories = [
    { icon: '💻', name: 'Technology', count: '2.4k+ jobs' },
    { icon: '📊', name: 'Finance', count: '1.2k+ jobs' },
    { icon: '🏥', name: 'Healthcare', count: '980+ jobs' },
    { icon: '🎨', name: 'Design', count: '750+ jobs' },
    { icon: '📈', name: 'Marketing', count: '640+ jobs' },
    { icon: '⚖️', name: 'Legal', count: '320+ jobs' },
    { icon: '🎓', name: 'Education', count: '510+ jobs' },
    { icon: '🔧', name: 'Engineering', count: '1.8k+ jobs' },
  ];

  return (
    <div className="homepage">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob-1"></div>
          <div className="hero-blob-2"></div>
        </div>
        <div className="container hero-content">
          <div className="hero-badge">
            <span>🚀</span> #1 Job Portal for Freshers & Professionals
          </div>
          <h1 className="hero-title">
            Find Your Dream Job<br />
            <span className="gradient-text">Faster Than Ever</span>
          </h1>
          <p className="hero-subtitle">
            AI-powered matching connects you to the right opportunities.
            Join 50,000+ professionals who found their perfect role.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <div className="search-field">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Job title, company, or skill..."
                value={searchKeyword}
                onChange={e => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <span className="search-icon">📍</span>
              <input
                type="text"
                placeholder="Location or remote"
                value={searchLocation}
                onChange={e => setSearchLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn">
              Search Jobs
            </button>
          </form>

          <div className="hero-stats">
            <div className="stat-item">
              <strong>50K+</strong>
              <span>Active Jobs</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <strong>10K+</strong>
              <span>Companies</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <strong>200K+</strong>
              <span>Candidates</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Browse by Category</h2>
            <Link to="/jobs" className="see-all">See all jobs →</Link>
          </div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <Link
                key={i}
                to={`/jobs?category=${cat.name}`}
                className="category-card"
              >
                <span className="category-icon">{cat.icon}</span>
                <span className="category-name">{cat.name}</span>
                <span className="category-count">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      {featuredJobs.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <div className="section-header">
              <h2>Latest Opportunities</h2>
              <Link to="/jobs" className="see-all">View all →</Link>
            </div>
            <div className="jobs-grid">
              {featuredJobs.map(job => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="text-center">How It Works</h2>
          <div className="steps-grid">
            {[
              { num: '01', icon: '👤', title: 'Create Your Profile', desc: 'Set up your profile with skills, experience, and upload your resume.' },
              { num: '02', icon: '🤖', title: 'AI Matches You', desc: 'Our AI engine scores your resume and recommends the best-fit jobs.' },
              { num: '03', icon: '📨', title: 'Apply with One Click', desc: 'Apply to multiple jobs with your saved profile and track progress.' },
              { num: '04', icon: '🎉', title: 'Get Hired', desc: 'Schedule interviews directly through the platform and land your job.' },
            ].map((step, i) => (
              <div key={i} className="step-card">
                <span className="step-num">{step.num}</span>
                <span className="step-icon">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-blob"></div>
            <h2>Ready to Land Your Dream Job?</h2>
            <p>Join thousands of professionals who have already found their perfect role.</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
              <Link to="/jobs" className="btn btn-outline btn-lg">Browse Jobs</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
