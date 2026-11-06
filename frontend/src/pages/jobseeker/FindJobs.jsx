import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  SlidersHorizontal,
  X,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  RefreshCw,
  Building2,
  ChevronDown,
  Sparkles,
  WifiOff,
  RotateCcw,
} from "lucide-react";

/* =========================================================
   CONFIGURATION
========================================================= */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

const FALLBACK_JOBS = [
  {
    id: "JOB001",
    title: "React Frontend Developer",
    company: "Tech Solutions Pvt. Ltd.",
    location: "Surat, Gujarat",
    job_type: "Full Time",
    experience: "1-3 Years",
    salary: "â‚¹3.5 - â‚¹6 LPA",
    skills: ["React", "JavaScript", "HTML", "CSS"],
    description:
      "Build modern, responsive web applications using React and JavaScript.",
    posted_date: "2026-09-25",
    match_score: 94,
    is_saved: false,
  },
  {
    id: "JOB002",
    title: "Python Django Developer",
    company: "Digital Systems",
    location: "Ahmedabad, Gujarat",
    job_type: "Full Time",
    experience: "0-2 Years",
    salary: "â‚¹3 - â‚¹5.5 LPA",
    skills: ["Python", "Django", "REST API", "MongoDB"],
    description:
      "Develop scalable backend applications and REST APIs using Django.",
    posted_date: "2026-09-24",
    match_score: 91,
    is_saved: false,
  },
  {
    id: "JOB003",
    title: "Full Stack Developer",
    company: "Innovate IT",
    location: "Remote",
    job_type: "Full Time",
    experience: "1-4 Years",
    salary: "â‚¹4 - â‚¹8 LPA",
    skills: ["React", "Node.js", "MongoDB", "Express"],
    description:
      "Work on frontend and backend development for modern web products.",
    posted_date: "2026-09-23",
    match_score: 88,
    is_saved: false,
  },
  {
    id: "JOB004",
    title: "Junior Software Developer",
    company: "WebCraft Technologies",
    location: "Vadodara, Gujarat",
    job_type: "Full Time",
    experience: "0-1 Years",
    salary: "â‚¹2.5 - â‚¹4 LPA",
    skills: ["JavaScript", "React", "Git"],
    description:
      "Join our development team and work on real-world software projects.",
    posted_date: "2026-09-22",
    match_score: 84,
    is_saved: false,
  },
  {
    id: "JOB005",
    title: "MERN Stack Developer",
    company: "CloudTech Solutions",
    location: "Mumbai, Maharashtra",
    job_type: "Full Time",
    experience: "2-5 Years",
    salary: "â‚¹5 - â‚¹10 LPA",
    skills: ["MongoDB", "Express", "React", "Node.js"],
    description:
      "Develop complete web applications using the MERN stack.",
    posted_date: "2026-09-20",
    match_score: 82,
    is_saved: false,
  },
  {
    id: "JOB006",
    title: "Software Engineer Intern",
    company: "Startup Labs",
    location: "Remote",
    job_type: "Internship",
    experience: "Fresher",
    salary: "â‚¹10K - â‚¹20K / Month",
    skills: ["Python", "JavaScript", "Git"],
    description:
      "Learn and contribute to software development projects with our engineering team.",
    posted_date: "2026-09-19",
    match_score: 79,
    is_saved: false,
  },
];

/* =========================================================
   HELPERS
========================================================= */

const getToken = () => {
  try {
    return localStorage.getItem("access_token") || "";
  } catch {
    return "";
  }
};

const getSavedJobs = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("saved_jobs") || "[]");

    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
};

const persistSavedJobs = (jobIds) => {
  try {
    localStorage.setItem("saved_jobs", JSON.stringify(jobIds));
    return true;
  } catch (error) {
    console.error("Unable to save jobs locally:", error);
    return false;
  }
};

const safeText = (value, fallback = "") => {
  if (value === null || value === undefined) return fallback;

  const result = String(value).trim();

  return result || fallback;
};

const safeScore = (value) => {
  const score = Number(value);

  if (!Number.isFinite(score)) return 0;

  return Math.min(100, Math.max(0, Math.round(score)));
};

const formatDate = (date) => {
  if (!date) return "Recently";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const normalizeJob = (job, index = 0) => {
  const item = job && typeof job === "object" ? job : {};

  const rawSkills = item.skills ?? item.required_skills ?? [];

  let skills = [];

  if (Array.isArray(rawSkills)) {
    skills = rawSkills;
  } else if (typeof rawSkills === "string") {
    skills = rawSkills.split(",");
  }

  skills = skills
    .map((skill) => safeText(skill))
    .filter(Boolean);

  return {
    id: safeText(
      item.id ?? item._id ?? item.job_id,
      `JOB-${index + 1}`
    ),

    title: safeText(
      item.title ?? item.job_title ?? item.position,
      "Software Developer"
    ),

    company: safeText(
      item.company_name ??
        item.company ??
        item.recruiter_company,
      "Company"
    ),

    location: safeText(
      item.location ?? item.city ?? item.job_location,
      "Remote"
    ),

    job_type: safeText(
      item.job_type ?? item.employment_type ?? item.type,
      "Full Time"
    ),

    experience: safeText(
      item.experience ?? item.experience_level,
      "0-2 Years"
    ),

    salary: safeText(
      item.salary ?? item.salary_range,
      "Not disclosed"
    ),

    skills,

    description: safeText(
      item.description ?? item.job_description,
      "No job description available."
    ),

    posted_date: safeText(
      item.posted_date ?? item.created_at ?? item.createdAt,
      ""
    ),

    match_score: safeScore(
      item.match_score ??
        item.ai_match_score ??
        item.matchScore ??
        0
    ),

    is_saved: Boolean(item.is_saved ?? item.saved ?? false),
  };
};

const extractJobs = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.jobs)) return data.jobs;
  if (Array.isArray(data?.data)) return data.data;

  return null;
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function FindJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All");
  const [experience, setExperience] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  const [showFilters, setShowFilters] = useState(false);
  const [apiError, setApiError] = useState("");
  const [saveError, setSaveError] = useState("");

  const [savedJobs, setSavedJobs] = useState(getSavedJobs);

  /* =======================================================
     LOAD JOBS FROM BACKEND
  ======================================================= */

  const loadJobs = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setApiError("");

    try {
      const token = getToken();

      const headers = {
        Accept: "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      let response;

      try {
        response = await fetch(`${API_BASE_URL}/job-seeker/recommended-jobs/`, {
          method: "GET",
          headers,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }

      if (!response.ok) {
        throw new Error(`Unable to load jobs (HTTP ${response.status}).`);
      }

      const data = await response.json();
      const apiJobs = extractJobs(data);

      if (!apiJobs) {
        throw new Error("The server returned an unexpected jobs format.");
      }

      const currentSavedJobs = getSavedJobs();

      const normalizedJobs = apiJobs.map((job, index) => {
        const normalized = normalizeJob(job, index);
        const id = String(normalized.id);

        return {
          ...normalized,
          is_saved:
            normalized.is_saved || currentSavedJobs.includes(id),
        };
      });

      setJobs(normalizedJobs);
      setSavedJobs(currentSavedJobs);
      setSaveError("");
    } catch (error) {
      console.error("Find Jobs API Error:", error);

      setApiError(
        error.name === "AbortError"
          ? "The job server took too long to respond. Sample jobs are displayed."
          : "Unable to connect to the job server. Sample jobs are displayed."
      );

      const currentSavedJobs = getSavedJobs();

      setJobs(
        FALLBACK_JOBS.map((job) => ({
          ...job,
          is_saved: currentSavedJobs.includes(String(job.id)),
        }))
      );

      setSavedJobs(currentSavedJobs);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();

    // loadJobs is stable because it is wrapped in useCallback.
  }, [loadJobs]);

  /* =======================================================
     SEARCH, FILTER AND SORT
  ======================================================= */

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    const searchValue = search.trim().toLowerCase();
    const locationValue = location.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((job) => {
        const searchableText = [
          job.title,
          job.company,
          job.location,
          job.job_type,
          job.experience,
          job.description,
          ...(Array.isArray(job.skills) ? job.skills : []),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(searchValue);
      });
    }

    if (locationValue) {
      result = result.filter((job) =>
        job.location.toLowerCase().includes(locationValue)
      );
    }

    if (jobType !== "All") {
      result = result.filter((job) => {
        const type = job.job_type.toLowerCase();
        const selected = jobType.toLowerCase();

        if (selected === "remote") {
          return (
            type.includes("remote") ||
            job.location.toLowerCase().includes("remote")
          );
        }

        return type === selected;
      });
    }

    if (experience !== "All") {
      result = result.filter((job) => {
        const jobExperience = job.experience.toLowerCase();
        const selectedExperience = experience.toLowerCase();

        return (
          jobExperience.includes(selectedExperience) ||
          (selectedExperience === "fresher" &&
            jobExperience.includes("entry"))
        );
      });
    }

    if (sortBy === "Newest") {
      result.sort((a, b) => {
        const dateA = new Date(a.posted_date || 0).getTime() || 0;
        const dateB = new Date(b.posted_date || 0).getTime() || 0;

        return dateB - dateA;
      });
    } else if (sortBy === "AI Match") {
      result.sort((a, b) => b.match_score - a.match_score);
    } else if (sortBy === "Company") {
      result.sort((a, b) => a.company.localeCompare(b.company));
    }

    return result;
  }, [jobs, search, location, jobType, experience, sortBy]);

  /* =======================================================
     SAVE / UNSAVE JOB
  ======================================================= */

  const toggleSaveJob = (jobId) => {
    const id = String(jobId);

    const alreadySaved = savedJobs.includes(id);

    const updatedSavedJobs = alreadySaved
      ? savedJobs.filter((savedId) => savedId !== id)
      : [...savedJobs, id];

    setSavedJobs(updatedSavedJobs);
    setJobs((currentJobs) =>
      currentJobs.map((job) =>
        String(job.id) === id
          ? { ...job, is_saved: !alreadySaved }
          : job
      )
    );

    const persisted = persistSavedJobs(updatedSavedJobs);

    setSaveError(
      persisted
        ? ""
        : "Your browser could not save this change. Check browser storage settings."
    );
  };

  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setJobType("All");
    setExperience("All");
    setSortBy("Newest");
  };

  /* =======================================================
     OPEN JOB DETAILS
  ======================================================= */

  const openJob = (job) => {
    if (!job?.id) {
      setApiError("This job does not have a valid job ID.");
      return;
    }

    navigate(`/job-seeker/job-details/${encodeURIComponent(job.id)}`, {
      state: { job },
    });
  };

  /* =======================================================
     LOADING VIEW
  ======================================================= */

  if (loading) {
    return (
      <div className="find-jobs-page">
        <div className="find-jobs-loading" role="status" aria-live="polite">
          <div className="loading-spinner" aria-hidden="true" />
          <h3>Finding jobs...</h3>
          <p>Please wait while we load the latest opportunities.</p>
        </div>

        <style>{styles}</style>
      </div>
    );
  }

  /* =======================================================
     MAIN UI
  ======================================================= */

  return (
    <div className="find-jobs-page">
      <div className="find-jobs-container">
        <header className="find-jobs-header">
          <div>
            <div className="page-eyebrow">
              <Sparkles size={15} aria-hidden="true" />
              AI POWERED JOB SEARCH
            </div>

            <h1>Find Jobs</h1>

            <p>
              Discover jobs that match your skills, experience and career goals.
            </p>
          </div>

          <button
            type="button"
            className="refresh-button"
            onClick={() => loadJobs(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "spin" : ""}
              aria-hidden="true"
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {/* API WARNING */}

        {apiError && (
          <div className="api-warning" role="status">
            <WifiOff size={19} aria-hidden="true" />

            <div>
              <strong>Job server unavailable</strong>
              <span>{apiError}</span>
            </div>

            <button
              type="button"
              onClick={() => loadJobs()}
              disabled={loading}
            >
              Try Again
            </button>
          </div>
        )}

        {saveError && (
          <div className="save-warning" role="alert">
            {saveError}
          </div>
        )}

        {/* SEARCH PANEL */}

        <form
          className="search-panel"
          onSubmit={(event) => {
            event.preventDefault();

            document.querySelector(".jobs-results")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        >
          <label className="search-field search-main">
            <Search size={20} aria-hidden="true" />

            <input
              type="search"
              name="jobSearch"
              placeholder="Job title, skills or company"
              value={search}
              maxLength={100}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search by job title, skills or company"
            />

            {search && (
              <button
                type="button"
                className="input-clear"
                aria-label="Clear job search"
                onClick={() => setSearch("")}
              >
                <X size={15} />
              </button>
            )}
          </label>

          <label className="search-field">
            <MapPin size={19} aria-hidden="true" />

            <input
              type="search"
              name="jobLocation"
              placeholder="Location"
              value={location}
              maxLength={100}
              onChange={(event) => setLocation(event.target.value)}
              aria-label="Filter jobs by location"
            />

            {location && (
              <button
                type="button"
                className="input-clear"
                aria-label="Clear location"
                onClick={() => setLocation("")}
              >
                <X size={15} />
              </button>
            )}
          </label>

          <button type="submit" className="search-button">
            <Search size={18} aria-hidden="true" />
            Search Jobs
          </button>
        </form>

        {/* FILTER TOOLBAR */}

        <div className="filter-toolbar">
          <button
            type="button"
            className={`filter-toggle ${showFilters ? "active" : ""}`}
            onClick={() => setShowFilters((previous) => !previous)}
            aria-expanded={showFilters}
            aria-controls="advanced-job-filters"
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Filters
            <ChevronDown
              size={15}
              className={showFilters ? "rotate-icon" : ""}
              aria-hidden="true"
            />
          </button>

          <div className="result-count" aria-live="polite">
            <strong>{filteredJobs.length}</strong>{" "}
            {filteredJobs.length === 1 ? "job" : "jobs"} found
          </div>

          <label className="sort-wrapper">
            <span>Sort by</span>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort jobs"
            >
              <option value="Newest">Newest</option>
              <option value="AI Match">AI Match</option>
              <option value="Company">Company</option>
            </select>
          </label>
        </div>

        {/* ADVANCED FILTERS */}

        {showFilters && (
          <section
            className="advanced-filters"
            id="advanced-job-filters"
            aria-label="Advanced job filters"
          >
            <div className="filter-group">
              <label htmlFor="job-type-filter">Job Type</label>

              <select
                id="job-type-filter"
                value={jobType}
                onChange={(event) => setJobType(event.target.value)}
              >
                <option value="All">All Job Types</option>
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="experience-filter">Experience</label>

              <select
                id="experience-filter"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
              >
                <option value="All">All Experience</option>
                <option value="Fresher">Fresher</option>
                <option value="0-1 Years">0-1 Years</option>
                <option value="0-2 Years">0-2 Years</option>
                <option value="1-3 Years">1-3 Years</option>
                <option value="2-5 Years">2-5 Years</option>
              </select>
            </div>

            <button
              type="button"
              className="clear-filter-button"
              onClick={clearFilters}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Clear Filters
            </button>
          </section>
        )}

        {/* ACTIVE FILTER CHIPS */}

        {(search || location || jobType !== "All" || experience !== "All") && (
          <div className="active-filters" aria-label="Active filters">
            <span className="active-label">Active:</span>

            {search && (
              <button type="button" onClick={() => setSearch("")}>
                Search: {search}
                <X size={13} aria-hidden="true" />
              </button>
            )}

            {location && (
              <button type="button" onClick={() => setLocation("")}>
                Location: {location}
                <X size={13} aria-hidden="true" />
              </button>
            )}

            {jobType !== "All" && (
              <button type="button" onClick={() => setJobType("All")}>
                {jobType}
                <X size={13} aria-hidden="true" />
              </button>
            )}

            {experience !== "All" && (
              <button type="button" onClick={() => setExperience("All")}>
                {experience}
                <X size={13} aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              className="clear-all"
              onClick={clearFilters}
            >
              Clear all
            </button>
          </div>
        )}

        {/* JOB RESULTS */}

        <main className="jobs-results">
          <div className="jobs-section-title">
            <div>
              <h2>Available Opportunities</h2>
              <p>Explore roles based on your preferences.</p>
            </div>

            <span className="jobs-number" aria-label={`${filteredJobs.length} jobs`}>
              {filteredJobs.length}
            </span>
          </div>

          {filteredJobs.length === 0 ? (
            <section className="empty-jobs" aria-live="polite">
              <div className="empty-icon">
                <BriefcaseBusiness size={28} aria-hidden="true" />
              </div>

              <h3>No jobs found</h3>

              <p>
                Try changing your search keywords or filters to find more
                opportunities.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="empty-button"
              >
                Clear Filters
              </button>
            </section>
          ) : (
            <div className="jobs-grid">
              {filteredJobs.map((job) => (
                <article className="job-card" key={job.id}>
                  <div className="job-card-top">
                    <div className="company-logo" aria-hidden="true">
                      <Building2 size={23} />
                    </div>

                    <button
                      type="button"
                      className={`save-button ${job.is_saved ? "saved" : ""}`}
                      aria-label={
                        job.is_saved
                          ? `Remove ${job.title} from saved jobs`
                          : `Save ${job.title}`
                      }
                      aria-pressed={job.is_saved}
                      title={job.is_saved ? "Unsave job" : "Save job"}
                      onClick={() => toggleSaveJob(job.id)}
                    >
                      {job.is_saved ? (
                        <BookmarkCheck size={19} aria-hidden="true" />
                      ) : (
                        <Bookmark size={19} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="job-card-content">
                    <h3>{job.title}</h3>

                    <div className="company-name">
                      <Building2 size={15} aria-hidden="true" />
                      <span>{job.company}</span>
                    </div>

                    <div className="job-meta">
                      <span>
                        <MapPin size={15} aria-hidden="true" />
                        {job.location}
                      </span>

                      <span>
                        <BriefcaseBusiness size={15} aria-hidden="true" />
                        {job.job_type}
                      </span>

                      <span>
                        <Clock3 size={15} aria-hidden="true" />
                        {job.experience}
                      </span>
                    </div>

                    <div className="salary">{job.salary}</div>

                    {job.skills.length > 0 && (
                      <div className="skills-list" aria-label="Required skills">
                        {job.skills.slice(0, 5).map((skill, index) => (
                          <span key={`${skill}-${index}`}>{skill}</span>
                        ))}
                      </div>
                    )}

                    <p className="job-description">{job.description}</p>

                    <div className="job-card-bottom">
                      <div className="posted-date">
                        Posted {formatDate(job.posted_date)}
                      </div>

                      {job.match_score > 0 && (
                        <div className="match-score">
                          <Sparkles size={14} aria-hidden="true" />
                          {job.match_score}% Match
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="view-job-button"
                      onClick={() => openJob(job)}
                    >
                      View Job Details
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        <footer className="find-jobs-footer">
          <span>AI-Powered Resume Screening &amp; Job Portal</span>
          <span>{filteredJobs.length} opportunities displayed</span>
        </footer>
      </div>

      <style>{styles}</style>
    </div>
  );
}

/* =========================================================
   COMPLETE CSS â€” BLACK & WHITE RESPONSIVE DESIGN
========================================================= */

const styles = `
.find-jobs-page,
.find-jobs-page * {
  box-sizing: border-box;
}

.find-jobs-page {
  min-height: 100vh;
  width: 100%;
  padding: 32px;
  background: #f7f7f7;
  color: #111;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
}

.find-jobs-page button,
.find-jobs-page input,
.find-jobs-page select {
  font: inherit;
}

.find-jobs-page button:focus-visible,
.find-jobs-page input:focus-visible,
.find-jobs-page select:focus-visible {
  outline: 2px solid #111;
  outline-offset: 3px;
}

.find-jobs-container {
  width: 100%;
  max-width: 1450px;
  margin: 0 auto;
}

/* HEADER */

.find-jobs-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 27px;
}

.page-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 11px;
  color: #555;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.35px;
}

.find-jobs-header h1 {
  margin: 0;
  color: #111;
  font-size: clamp(28px, 3vw, 38px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -1.1px;
}

.find-jobs-header p {
  margin: 10px 0 0;
  color: #686868;
  font-size: 14px;
  line-height: 1.6;
}

.refresh-button {
  min-height: 43px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  border: 1px solid #d5d5d5;
  border-radius: 9px;
  background: #fff;
  color: #111;
  font-weight: 700;
  cursor: pointer;
  transition: background .2s, color .2s, border-color .2s;
}

.refresh-button:hover:not(:disabled) {
  border-color: #111;
  background: #111;
  color: #fff;
}

.refresh-button:disabled {
  opacity: .6;
  cursor: wait;
}

/* API AND STORAGE WARNINGS */

.api-warning {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 18px;
  padding: 14px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 10px;
  background: #eee;
}

.api-warning > svg {
  flex-shrink: 0;
}

.api-warning div {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.api-warning strong {
  font-size: 13px;
}

.api-warning span {
  color: #666;
  font-size: 12px;
  line-height: 1.5;
}

.api-warning button {
  min-height: 34px;
  flex-shrink: 0;
  padding: 0 12px;
  border: 1px solid #111;
  border-radius: 7px;
  background: #111;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.api-warning button:disabled {
  opacity: .6;
  cursor: wait;
}

.save-warning {
  margin-bottom: 14px;
  padding: 11px 13px;
  border: 1px solid #bbb;
  border-radius: 8px;
  background: #fff;
  color: #333;
  font-size: 12px;
}

/* SEARCH PANEL */

.search-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) auto;
  gap: 10px;
  padding: 11px;
  border: 1px solid #dedede;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 4px 18px rgb(0 0 0 / 3%);
}

.search-field {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  min-height: 49px;
  padding: 0 13px;
  border: 1px solid #e1e1e1;
  border-radius: 9px;
  background: #fafafa;
  color: #555;
}

.search-field > svg {
  flex-shrink: 0;
}

.search-field:focus-within {
  border-color: #777;
  background: #fff;
}

.search-field input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #111;
  font-size: 13px;
}

.search-field input::placeholder {
  color: #858585;
}

.search-field input:focus-visible {
  outline: 0;
}

.input-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 25px;
  height: 25px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: #555;
  cursor: pointer;
}

.input-clear:hover {
  background: #e8e8e8;
}

.search-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 49px;
  padding: 0 21px;
  border: 1px solid #111;
  border-radius: 9px;
  background: #111;
  color: #fff;
  font-size: 13px;
  font-weight: 750;
  white-space: nowrap;
  cursor: pointer;
  transition: background .2s, color .2s;
}

.search-button:hover {
  background: #fff;
  color: #111;
}

/* FILTER TOOLBAR */

.filter-toolbar {
  display: flex;
  align-items: center;
  gap: 15px;
  margin: 20px 0 13px;
}

.filter-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 39px;
  padding: 0 12px;
  border: 1px solid #d5d5d5;
  border-radius: 8px;
  background: #fff;
  color: #222;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
  transition: .2s;
}

.filter-toggle:hover,
.filter-toggle.active {
  border-color: #111;
  background: #111;
  color: #fff;
}

.rotate-icon {
  transform: rotate(180deg);
}

.result-count {
  color: #6c6c6c;
  font-size: 12px;
}

.result-count strong {
  color: #111;
}

.sort-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.sort-wrapper span {
  color: #777;
  font-size: 12px;
}

.sort-wrapper select {
  min-width: 125px;
  min-height: 39px;
  padding: 0 10px;
  border: 1px solid #d5d5d5;
  border-radius: 8px;
  background: #fff;
  color: #111;
  cursor: pointer;
}

/* ADVANCED FILTERS */

.advanced-filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 15px;
  padding: 17px;
  border: 1px solid #dedede;
  border-radius: 11px;
  background: #fff;
}

.filter-group {
  flex: 1 1 190px;
  min-width: 0;
  max-width: 320px;
}

.filter-group label {
  display: block;
  margin-bottom: 7px;
  color: #555;
  font-size: 12px;
  font-weight: 750;
}

.filter-group select {
  width: 100%;
  min-height: 40px;
  padding: 0 10px;
  border: 1px solid #d5d5d5;
  border-radius: 8px;
  background: #fff;
  color: #111;
  font-size: 12px;
}

.clear-filter-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 40px;
  padding: 0 13px;
  border: 1px solid #d5d5d5;
  border-radius: 8px;
  background: #f7f7f7;
  color: #333;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.clear-filter-button:hover {
  border-color: #111;
  background: #111;
  color: #fff;
}

/* ACTIVE FILTER CHIPS */

.active-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  margin: 14px 0;
}

.active-label {
  color: #777;
  font-size: 12px;
  font-weight: 750;
}

.active-filters button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 29px;
  max-width: 100%;
  padding: 4px 9px;
  border: 1px solid #d7d7d7;
  border-radius: 16px;
  background: #fff;
  color: #444;
  font-size: 11px;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.active-filters button:hover {
  border-color: #111;
  color: #111;
}

.active-filters .clear-all {
  border-color: transparent;
  background: transparent;
  color: #111;
  font-weight: 750;
  text-decoration: underline;
}

/* JOB RESULTS HEADING */

.jobs-results {
  margin-top: 27px;
  scroll-margin-top: 20px;
}

.jobs-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 17px;
}

.jobs-section-title h2 {
  margin: 0;
  color: #111;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -.35px;
}

.jobs-section-title p {
  margin: 6px 0 0;
  color: #777;
  font-size: 12px;
  line-height: 1.5;
}

.jobs-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  min-height: 32px;
  padding: 0 10px;
  border-radius: 18px;
  background: #111;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
}

/* JOB GRID AND CARDS */

.jobs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 17px;
}

.job-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #dedede;
  border-radius: 13px;
  background: #fff;
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}

.job-card:hover {
  transform: translateY(-3px);
  border-color: #bcbcbc;
  box-shadow: 0 12px 28px rgb(0 0 0 / 6%);
}

.job-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 17px 17px 0;
}

.company-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #111;
  color: #fff;
}

.save-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 37px;
  height: 37px;
  flex-shrink: 0;
  border: 1px solid #ddd;
  border-radius: 9px;
  background: #fff;
  color: #555;
  cursor: pointer;
  transition: background .2s, color .2s, border-color .2s;
}

.save-button:hover,
.save-button.saved {
  border-color: #111;
  background: #111;
  color: #fff;
}

.job-card-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: 14px 17px 17px;
}

.job-card-content h3 {
  margin: 0 0 8px;
  color: #111;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.company-name {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 15px;
  color: #555;
  font-size: 12px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.company-name svg {
  flex-shrink: 0;
}

.job-meta {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding-bottom: 13px;
  border-bottom: 1px solid #eee;
}

.job-meta span {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  color: #666;
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.job-meta svg {
  flex-shrink: 0;
  color: #555;
}

.salary {
  margin-top: 13px;
  color: #111;
  font-size: 13px;
  font-weight: 800;
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 13px;
}

.skills-list span {
  max-width: 100%;
  padding: 5px 8px;
  border-radius: 5px;
  background: #f0f0f0;
  color: #444;
  font-size: 10px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.job-description {
  display: -webkit-box;
  overflow: hidden;
  margin: 13px 0 0;
  color: #707070;
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.job-card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 16px;
}

.posted-date {
  color: #888;
  font-size: 10px;
}

.match-score {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 7px;
  border-radius: 5px;
  background: #eee;
  color: #222;
  font-size: 10px;
  font-weight: 800;
}

.view-job-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  min-height: 41px;
  margin-top: 15px;
  padding: 8px 12px;
  border: 1px solid #111;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
  transition: background .2s, color .2s;
}

.view-job-button:hover {
  background: #fff;
  color: #111;
}

/* EMPTY RESULTS */

.empty-jobs {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  min-height: 330px;
  padding: 36px 20px;
  border: 1px dashed #ccc;
  border-radius: 13px;
  background: #fff;
  text-align: center;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  margin-bottom: 15px;
  border-radius: 50%;
  background: #f0f0f0;
  color: #111;
}

.empty-jobs h3 {
  margin: 0;
  color: #111;
  font-size: 18px;
}

.empty-jobs p {
  max-width: 410px;
  margin: 9px 0 18px;
  color: #777;
  font-size: 13px;
  line-height: 1.6;
}

.empty-button {
  min-height: 39px;
  padding: 0 16px;
  border: 1px solid #111;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
  transition: background .2s, color .2s;
}

.empty-button:hover {
  background: #fff;
  color: #111;
}

/* LOADING */

.find-jobs-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  min-height: 70vh;
  padding: 25px;
  text-align: center;
}

.find-jobs-loading h3 {
  margin: 16px 0 5px;
  color: #111;
  font-size: 18px;
}

.find-jobs-loading p {
  margin: 0;
  color: #777;
  font-size: 13px;
  line-height: 1.6;
}

.loading-spinner {
  width: 37px;
  height: 37px;
  border: 3px solid #ddd;
  border-top-color: #111;
  border-radius: 50%;
  animation: find-jobs-spin .8s linear infinite;
}

/* FOOTER */

.find-jobs-footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 28px;
  padding: 16px 0 3px;
  border-top: 1px solid #dedede;
  color: #888;
  font-size: 11px;
}

/* ANIMATIONS */

.spin {
  animation: find-jobs-spin .8s linear infinite;
}

@keyframes find-jobs-spin {
  to {
    transform: rotate(360deg);
  }
}

/* RESPONSIVE TABLET */

@media (max-width: 1150px) {
  .jobs-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .search-panel {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .search-button {
    grid-column: 1 / -1;
  }
}

/* RESPONSIVE MOBILE */

@media (max-width: 800px) {
  .find-jobs-page {
    padding: 23px 16px;
  }

  .find-jobs-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 17px;
  }

  .refresh-button {
    width: 100%;
  }

  .search-panel {
    grid-template-columns: minmax(0, 1fr);
  }

  .search-button {
    grid-column: auto;
  }

  .advanced-filters {
    align-items: stretch;
    flex-direction: column;
  }

  .filter-group {
    width: 100%;
    max-width: none;
  }

  .clear-filter-button {
    width: 100%;
  }

  .jobs-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 550px) {
  .find-jobs-page {
    padding: 17px 12px;
  }

  .find-jobs-header h1 {
    font-size: 28px;
  }

  .filter-toolbar {
    flex-wrap: wrap;
    gap: 10px;
  }

  .sort-wrapper {
    width: 100%;
    margin-left: 0;
  }

  .sort-wrapper select {
    flex: 1;
  }

  .api-warning {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .api-warning div {
    flex-basis: calc(100% - 40px);
  }

  .api-warning button {
    margin-left: 31px;
  }

  .jobs-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .jobs-section-title h2 {
    font-size: 18px;
  }

  .find-jobs-footer {
    flex-direction: column;
  }
}

/* REDUCED MOTION ACCESSIBILITY */

@media (prefers-reduced-motion: reduce) {
  .find-jobs-page *,
  .find-jobs-page *::before,
  .find-jobs-page *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;
