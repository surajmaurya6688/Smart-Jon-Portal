import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import JobCard from '../components/jobs/JobCard';
import './JobsListPage.css';

const JOB_TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'];
const EXP_LEVELS = ['FRESHER', 'JUNIOR', 'MID_LEVEL', 'SENIOR', 'LEAD', 'MANAGER'];
const CATEGORIES = ['Technology', 'Finance', 'Healthcare', 'Design', 'Marketing', 'Legal', 'Education', 'Engineering'];

const JobsListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    category: searchParams.get('category') || '',
    remote: searchParams.get('remote') || '',
    sortBy: 'createdAt',
    sortDir: 'desc',
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = { page, size: 9, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await jobsAPI.getJobs(params);
      setJobs(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
      setTotalElements(res.data.totalElements || 0);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, [filters, page]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const clearFilters = () => {
    setFilters({ keyword: '', location: '', jobType: '', experienceLevel: '', category: '', remote: '', sortBy: 'createdAt', sortDir: 'desc' });
    setPage(0);
  };

  const handleSaveToggle = (jobId) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, saved: !j.saved } : j));
  };

  return (
    <div className="jobs-page">
      {/* Search header */}
      <div className="jobs-header">
        <div className="container">
          <form className="jobs-search-bar" onSubmit={handleSearch}>
            <div className="search-field-inline">
              <span>🔍</span>
              <input type="text" placeholder="Job title, skill, or company..."
                value={filters.keyword}
                onChange={e => handleFilterChange('keyword', e.target.value)} />
            </div>
            <div className="search-divider-v" />
            <div className="search-field-inline">
              <span>📍</span>
              <input type="text" placeholder="Location"
                value={filters.location}
                onChange={e => handleFilterChange('location', e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </div>

      <div className="container jobs-layout">
        {/* Sidebar filters */}
        <aside className="filters-sidebar">
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="clear-btn" onClick={clearFilters}>Clear all</button>
          </div>

          <div className="filter-section">
            <h4>Job Type</h4>
            {JOB_TYPES.map(type => (
              <label key={type} className="filter-checkbox">
                <input
                  type="radio"
                  name="jobType"
                  checked={filters.jobType === type}
                  onChange={() => handleFilterChange('jobType', filters.jobType === type ? '' : type)}
                />
                <span>{type.replace('_', ' ')}</span>
              </label>
            ))}
          </div>

          <div className="filter-section">
            <h4>Experience Level</h4>
            {EXP_LEVELS.map(level => (
              <label key={level} className="filter-checkbox">
                <input
                  type="radio"
                  name="experienceLevel"
                  checked={filters.experienceLevel === level}
                  onChange={() => handleFilterChange('experienceLevel', filters.experienceLevel === level ? '' : level)}
                />
                <span>{level.replace('_', ' ')}</span>
              </label>
            ))}
          </div>

          <div className="filter-section">
            <h4>Category</h4>
            {CATEGORIES.map(cat => (
              <label key={cat} className="filter-checkbox">
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === cat}
                  onChange={() => handleFilterChange('category', filters.category === cat ? '' : cat)}
                />
                <span>{cat}</span>
              </label>
            ))}
          </div>

          <div className="filter-section">
            <label className="filter-checkbox remote-toggle">
              <input
                type="checkbox"
                checked={filters.remote === 'true'}
                onChange={e => handleFilterChange('remote', e.target.checked ? 'true' : '')}
              />
              <span>🌐 Remote Only</span>
            </label>
          </div>
        </aside>

        {/* Jobs list */}
        <main className="jobs-main">
          <div className="jobs-toolbar">
            <p className="results-count">
              {loading ? 'Searching...' : `${totalElements.toLocaleString()} jobs found`}
            </p>
            <select
              className="form-input sort-select"
              value={`${filters.sortBy}-${filters.sortDir}`}
              onChange={e => {
                const [sortBy, sortDir] = e.target.value.split('-');
                setFilters(prev => ({ ...prev, sortBy, sortDir }));
              }}
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="title-asc">Title A-Z</option>
            </select>
          </div>

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔍</span>
              <h3>No jobs found</h3>
              <p>Try adjusting your search or filters.</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="jobs-list-grid">
                {jobs.map(job => (
                  <JobCard key={job.id} job={job} onSaveToggle={handleSaveToggle} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="pagination">
                  <button className="page-btn" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>←</button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const p = Math.max(0, Math.min(totalPages - 5, page - 2)) + i;
                    return (
                      <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>
                        {p + 1}
                      </button>
                    );
                  })}
                  <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>→</button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default JobsListPage;
