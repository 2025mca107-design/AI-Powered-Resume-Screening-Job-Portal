
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  SlidersHorizontal,
  Sparkles,
  Building2,
  IndianRupee,
  RefreshCw,
  X,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Send,
  BrainCircuit,
  UserRound,
  FileText,
} from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
const SAVED_JOBS_KEY = "saved_jobs";

const LOCATION_OPTIONS = [
  "All Locations",
  "Surat",
  "Ahmedabad",
  "Vadodara",
  "Mumbai",
  "Remote",
];

const JOB_TYPE_OPTIONS = [
  "All Types",
  "Full Time",
  "Part Time",
  "Internship",
  "Contract",
];

const EXPERIENCE_OPTIONS = [
  "All Experience",
  "Fresher",
  "0-1 Years",
  "0-2 Years",
  "1-3 Years",
  "2-4 Years",
  "3-5 Years",
];

const SORT_OPTIONS = [
  { value: "match", label: "Best Match" },
  { value: "newest", label: "Newest" },
  { value: "salary-high", label: "Salary: High to Low" },
];

function readSavedJobs() {
  try {
    const value = JSON.parse(
      localStorage.getItem(SAVED_JOBS_KEY) || "[]"
    );

    return Array.isArray(value)
      ? [...new Set(value.filter(
          (id) =>
            typeof id === "string" ||
            typeof id === "number"
        ).map(String))]
      : [];
  } catch {
    return [];
  }
}

function normalizeJob(job, index = 0) {
  if (!job || typeof job !== "object" || Array.isArray(job)) {
    return null;
  }

  const rawId =
    job.id ??
    job._id ??
    job.job_id ??
    job.jobId;

  if (rawId === null || rawId === undefined || String(rawId).trim() === "") {
    return null;
  }

  let skills = [];

  if (Array.isArray(job.skills)) {
    skills = job.skills;
  } else if (Array.isArray(job.required_skills)) {
    skills = job.required_skills;
  } else if (Array.isArray(job.skills_required)) {
    skills = job.skills_required;
  } else if (typeof job.skills === "string") {
    skills = job.skills.split(",");
  }

  const matchValue = Number(
    job.match_score ??
    job.matchScore ??
    job.ai_match_score ??
    job.ai_score ??
    0
  );

  return {
    id: String(rawId),
    title: String(
      job.title || job.job_title || job.position || "Untitled Job"
    ),
    company: String(
      job.company || job.company_name || job.companyName || "Company not specified"
    ),
    location: String(
      job.location || job.city || "Location not specified"
    ),
    job_type: String(
      job.job_type || job.jobType || job.employment_type || "Not specified"
    ),
    experience: String(
      job.experience ||
      job.experience_required ||
      job.experience_level ||
      "Not specified"
    ),
    salary: String(
      job.salary || job.salary_range || job.ctc || "Salary not disclosed"
    ),
    skills: [...new Set(
      skills
        .filter((skill) => skill !== null && skill !== undefined)
        .map((skill) => String(skill).trim())
        .filter(Boolean)
    )],
    match_score: Number.isFinite(matchValue)
      ? Math.min(100, Math.max(0, matchValue))
      : 0,
    posted_date: String(
      job.posted_date ||
      job.posted_at ||
      job.created_at ||
      job.createdAt ||
      ""
    ),
    description: String(
      job.description ||
      job.job_description ||
      "No job description available."
    ),
    work_mode: String(
      job.work_mode || job.workMode || job.remote_type || "Not specified"
    ),
    application_url: String(
      job.application_url || job.apply_url || job.external_apply_url || ""
    ),
    is_applied: Boolean(
      job.is_applied ?? job.isApplied ?? false
    ),
  };
}

function extractJobs(data) {
  if (Array.isArray(data)) return data;

  if (!data || typeof data !== "object") return null;

  const possibleArrays = [
    data.results,
    data.jobs,
    data.recommended_jobs,
    data.data,
  ];

  return possibleArrays.find(Array.isArray) ?? null;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getSalaryNumber(salary) {
  const text = String(salary || "").replace(/,/g, "");
  const numbers = text.match(/\d+(?:\.\d+)?/g);

  if (!numbers) return 0;

  const values = numbers.map(Number).filter(Number.isFinite);

  // Salary sorting is approximate when salary formats differ.
  if (/lpa|lakh|lac/i.test(text)) {
    return Math.max(0, ...values) * 100000;
  }

  if (/month|monthly/i.test(text)) {
    return Math.max(0, ...values) * 12;
  }

  return Math.max(0, ...values);
}

function getErrorMessage(data, fallback) {
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.message === "string") return data.message;

  if (data?.errors && typeof data.errors === "object") {
    return Object.values(data.errors)
      .flat()
      .filter(Boolean)
      .join(" ");
  }

  return fallback;
}

export default function RecommendedJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState(readSavedJobs);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [jobType, setJobType] = useState("All Types");
  const [experience, setExperience] = useState("All Experience");
  const [sortBy, setSortBy] = useState("match");
  const [showFilters, setShowFilters] = useState(false);

  const loadJobs = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setSuccess("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const token = localStorage.getItem("access_token");

      const headers = {
        Accept: "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${API_BASE_URL}/job-seeker/recommended-jobs/`,
        {
          method: "GET",
          headers,
          signal: controller.signal,
        }
      );

      const contentType = response.headers.get("content-type") || "";
      let data = null;

      if (contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const responseText = await response.text();
        data = responseText ? { detail: responseText } : null;
      }

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Your session may have expired. Please log in again."
          );
        }

        throw new Error(
          getErrorMessage(
            data,
            `Unable to load jobs. Server returned ${response.status}.`
          )
        );
      }

      const rawJobs = extractJobs(data);

      if (!rawJobs) {
        throw new Error(
          "The jobs API returned an unexpected response format."
        );
      }

      const normalized = rawJobs
        .map((job, index) => normalizeJob(job, index))
        .filter(Boolean);

      setJobs(normalized);

      if (isRefresh) {
        setSuccess("Jobs refreshed successfully.");
      }
    } catch (err) {
      console.error("Recommended jobs error:", err);

      if (err.name === "AbortError") {
        setError("The request timed out. Check your backend and try again.");
      } else if (!navigator.onLine) {
        setError("You appear to be offline. Check your internet or backend connection.");
      } else {
        setError(
          err.message ||
          "Unable to load recommended jobs. Please try again."
        );
      }

      // Do not replace real API results with invented demo jobs.
      // Keep any previously loaded jobs visible if refresh fails.
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SAVED_JOBS_KEY,
        JSON.stringify(savedJobs)
      );
    } catch (err) {
      console.error("Unable to persist saved jobs:", err);
      setError(
        "Saved jobs could not be stored in this browser. Check your browser storage settings."
      );
    }
  }, [savedJobs]);

  useEffect(() => {
    if (!success) return undefined;

    const timer = setTimeout(() => setSuccess(""), 3500);
    return () => clearTimeout(timer);
  }, [success]);

  const handleSearchChange = (event) => {
    const value = event.target.value;

    if (value.length > 100) {
      setError("Search text cannot exceed 100 characters.");
      return;
    }

    setError("");
    setSearch(value);
  };

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        job.location,
        job.job_type,
        job.experience,
        job.work_mode,
        job.description,
        ...job.skills,
      ].join(" ").toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesLocation =
        location === "All Locations" ||
        job.location.toLowerCase().includes(location.toLowerCase());

      const matchesType =
        jobType === "All Types" ||
        job.job_type.toLowerCase().includes(jobType.toLowerCase());

      const matchesExperience =
        experience === "All Experience" ||
        job.experience.toLowerCase().includes(experience.toLowerCase());

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesExperience
      );
    });

    return result.sort((a, b) => {
      if (sortBy === "newest") {
        const dateA = Date.parse(a.posted_date) || 0;
        const dateB = Date.parse(b.posted_date) || 0;
        return dateB - dateA;
      }

      if (sortBy === "salary-high") {
        return getSalaryNumber(b.salary) - getSalaryNumber(a.salary);
      }

      return b.match_score - a.match_score;
    });
  }, [jobs, search, location, jobType, experience, sortBy]);

  const toggleSaveJob = (jobId) => {
    if (jobId === null || jobId === undefined || String(jobId).trim() === "") {
      setError("This job has an invalid ID and cannot be saved.");
      return;
    }

    const id = String(jobId);
    const exists = savedJobs.includes(id);

    setSavedJobs((previous) =>
      exists
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );

    setError("");
    setSuccess(
      exists
        ? "Job removed from your saved jobs."
        : "Job saved successfully."
    );
  };

  const handleApply = (job) => {
    setError("");
    setSuccess("");

    const token = localStorage.getItem("access_token");
    const userData = localStorage.getItem("user");

    if (!token) {
      navigate("/login", {
        state: { from: "/job-seeker/recommended-jobs" },
      });
      return;
    }

    if (!userData) {
      setError("Your user session is incomplete. Please log in again.");
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(userData);

      if (!user || typeof user !== "object") {
        throw new Error("Invalid user session.");
      }
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("access_token");
      setError("Your session is invalid. Please log in again.");
      navigate("/login");
      return;
    }

    if (!job?.id) {
      setError("This job has no valid ID.");
      return;
    }

    if (job.is_applied) {
      setError("You have already applied for this job.");
      return;
    }

    navigate(`/job-seeker/job-details/${encodeURIComponent(job.id)}`, {
      state: {
        job,
        autoApply: true,
      },
    });
  };

  const handleViewJob = (job) => {
    if (!job?.id) {
      setError("This job has invalid information.");
      return;
    }

    navigate(`/job-seeker/job-details/${encodeURIComponent(job.id)}`, {
      state: { job },
    });
  };

  const resetFilters = () => {
    setSearch("");
    setLocation("All Locations");
    setJobType("All Types");
    setExperience("All Experience");
    setSortBy("match");
    setError("");
  };

  const savedCount = savedJobs.length;

  return (
    <>
      <style>{styles}</style>

      <div className="recommended-page">
        <header className="page-header">
          <div className="header-copy">
            <div className="page-kicker">
              <Sparkles size={15} />
              AI JOB RECOMMENDATIONS
            </div>

            <h1>Recommended Jobs</h1>

            <p>
              Discover opportunities that match your skills,
              experience, and career goals.
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="saved-button"
              onClick={() => navigate("/job-seeker/saved-jobs")}
            >
              <Bookmark size={17} />
              Saved Jobs
              <span>{savedCount}</span>
            </button>

            <button
              type="button"
              className="refresh-button"
              onClick={() => loadJobs(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "refresh-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={19} />
            <div>
              <strong>Something needs attention</strong>
              <span>{error}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={19} />
            <div>
              <strong>Success</strong>
              <span>{success}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setSuccess("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section className="ai-banner">
          <div className="ai-banner-icon">
            <BrainCircuit size={27} />
          </div>

          <div className="ai-banner-content">
            <h2>Find your next opportunity</h2>
            <p>
              Keep your resume and profile up to date for more relevant
              recommendations. Match scores are shown when provided by your API.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/job-seeker/resume")}
          >
            Improve Resume
            <ArrowRight size={16} />
          </button>
        </section>

        <section className="search-card" aria-label="Search jobs">
          <div className="search-main">
            <Search size={19} />

            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search jobs, skills or companies..."
              maxLength={100}
              aria-label="Search jobs, skills or companies"
            />

            {search && (
              <button
                type="button"
                className="clear-search"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            className={`filter-button ${showFilters ? "active" : ""}`}
            onClick={() => setShowFilters((value) => !value)}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal size={17} />
            Filters
            <ChevronDown
              size={16}
              className={showFilters ? "rotate-arrow" : ""}
            />
          </button>
        </section>

        {showFilters && (
          <section className="filters-panel" aria-label="Job filters">
            <div className="filter-group">
              <label htmlFor="job-location">Location</label>
              <select
                id="job-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              >
                {LOCATION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="job-type">Job Type</label>
              <select
                id="job-type"
                value={jobType}
                onChange={(event) => setJobType(event.target.value)}
              >
                {JOB_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="job-experience">Experience</label>
              <select
                id="job-experience"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
              >
                {EXPERIENCE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="job-sort">Sort By</label>
              <select
                id="job-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="reset-filter"
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </section>
        )}

        <div className="result-bar">
          <div>
            <strong>{filteredJobs.length}</strong>{" "}
            {filteredJobs.length === 1 ? "job" : "jobs"} found
          </div>

          <div className="active-filter-text">
            {search && <span>Search: {search}</span>}
            {location !== "All Locations" && <span>{location}</span>}
            {jobType !== "All Types" && <span>{jobType}</span>}
            {experience !== "All Experience" && <span>{experience}</span>}
          </div>
        </div>

        <main className="job-list" aria-label="Recommended job listings">
          {loading ? (
            <div className="loading-state" role="status">
              <RefreshCw size={27} className="refresh-spin" />
              <h2>Loading recommended jobs...</h2>
              <p>Connecting to your job portal.</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={25} />
              </div>

              <h2>{error ? "Jobs are unavailable" : "No jobs found"}</h2>

              <p>
                {error
                  ? "Check that your Django backend is running and the recommended jobs API is available."
                  : "Try changing your search or filters to find other opportunities."}
              </p>

              {error ? (
                <button
                  type="button"
                  onClick={() => loadJobs(true)}
                  disabled={refreshing}
                >
                  {refreshing ? "Retrying..." : "Try Again"}
                </button>
              ) : (
                <button type="button" onClick={resetFilters}>
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            filteredJobs.map((job) => {
              const isSaved = savedJobs.includes(String(job.id));
              const score = Math.round(job.match_score);

              return (
                <article className="job-card" key={job.id}>
                  <div className="job-card-top">
                    <div className="company-logo" aria-hidden="true">
                      <Building2 size={23} />
                    </div>

                    <div className="job-main-info">
                      <div className="job-title-row">
                        <h2>{job.title}</h2>

                        {job.match_score > 0 && (
                          <span className="match-badge">
                            <Sparkles size={13} />
                            {score}% Match
                          </span>
                        )}
                      </div>

                      <div className="company-name">{job.company}</div>

                      <div className="job-meta">
                        <span>
                          <MapPin size={14} />
                          {job.location}
                        </span>
                        <span>
                          <BriefcaseBusiness size={14} />
                          {job.job_type}
                        </span>
                        <span>
                          <Clock3 size={14} />
                          {job.experience}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`save-job ${isSaved ? "saved" : ""}`}
                      onClick={() => toggleSaveJob(job.id)}
                      aria-label={
                        isSaved ? "Remove from saved jobs" : "Save job"
                      }
                      aria-pressed={isSaved}
                    >
                      {isSaved
                        ? <BookmarkCheck size={19} />
                        : <Bookmark size={19} />}
                    </button>
                  </div>

                  <div className="job-body">
                    <div className="job-details">
                      <div className="salary">
                        <IndianRupee size={16} />
                        <strong>{job.salary}</strong>
                      </div>

                      <span className="work-mode">{job.work_mode}</span>

                      <span className="posted-date">
                        Posted {formatDate(job.posted_date)}
                      </span>
                    </div>

                    <p className="job-description">{job.description}</p>

                    {job.skills.length > 0 && (
                      <div className="skills" aria-label="Required skills">
                        {job.skills.slice(0, 6).map((skill, index) => (
                          <span key={`${job.id}-${skill}-${index}`}>
                            {skill}
                          </span>
                        ))}

                        {job.skills.length > 6 && (
                          <span>+{job.skills.length - 6} more</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="job-card-footer">
                    <div className="match-info">
                      <div className="match-info-icon">
                        <BrainCircuit size={15} />
                      </div>

                      <div>
                        <strong>
                          {job.match_score > 0
                            ? "AI Match Score"
                            : "Job Opportunity"}
                        </strong>
                        <span>
                          {job.match_score > 0
                            ? "Based on the score returned by the API"
                            : "Match score not available"}
                        </span>
                      </div>
                    </div>

                    <div className="job-actions">
                      <button
                        type="button"
                        className="details-btn"
                        onClick={() => handleViewJob(job)}
                      >
                        View Details
                        <ArrowRight size={16} />
                      </button>

                      <button
                        type="button"
                        className="apply-btn"
                        onClick={() => handleApply(job)}
                        disabled={job.is_applied}
                      >
                        {job.is_applied ? (
                          <>
                            <CheckCircle2 size={16} />
                            Applied
                          </>
                        ) : (
                          <>
                            <Send size={16} />
                            Apply Now
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </main>

        <section className="profile-cta">
          <div className="profile-cta-icon">
            <UserRound size={22} />
          </div>

          <div className="profile-cta-copy">
            <h3>Want better job recommendations?</h3>
            <p>
              Keep your profile and resume updated to help recruiters
              understand your skills and experience.
            </p>
          </div>

          <div className="profile-cta-actions">
            <button
              type="button"
              onClick={() => navigate("/job-seeker/profile")}
            >
              Update Profile
            </button>

            <button
              type="button"
              onClick={() => navigate("/job-seeker/resume")}
            >
              <FileText size={16} />
              Manage Resume
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.recommended-page {
  min-height: 100vh;
  padding: 32px;
  background: #f6f6f6;
  color: #111;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.recommended-page button,
.recommended-page input,
.recommended-page select {
  font: inherit;
}

.recommended-page button {
  transition: background .18s ease, color .18s ease,
    border-color .18s ease, transform .18s ease;
}

.recommended-page button:focus-visible,
.recommended-page input:focus-visible,
.recommended-page select:focus-visible {
  outline: 2px solid #111;
  outline-offset: 3px;
}

.page-header,
.ai-banner,
.search-card,
.filters-panel,
.result-bar,
.job-list,
.profile-cta,
.alert {
  width: 100%;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  margin-bottom: 24px;
}

.page-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 10px;
  color: #666;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.4px;
}

.page-header h1 {
  margin: 0;
  font-size: clamp(28px, 3vw, 36px);
  line-height: 1.15;
  letter-spacing: -1.1px;
  font-weight: 800;
}

.page-header p {
  margin: 10px 0 0;
  color: #6c6c6c;
  font-size: 14px;
  line-height: 1.6;
}

.header-actions {
  display: flex;
  gap: 9px;
  flex-shrink: 0;
}

.saved-button,
.refresh-button {
  min-height: 42px;
  border: 1px solid #d8d8d8;
  border-radius: 7px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px !important;
  font-weight: 750;
  cursor: pointer;
}

.saved-button {
  background: #fff;
  color: #111;
}

.saved-button span {
  min-width: 21px;
  height: 21px;
  padding: 0 5px;
  border-radius: 20px;
  background: #111;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
}

.refresh-button {
  background: #111;
  color: #fff;
  border-color: #111;
}

.refresh-button:hover,
.reset-filter:hover,
.apply-btn:not(:disabled):hover {
  background: #333;
}

.refresh-button:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.refresh-spin {
  animation: refreshSpin 1s linear infinite;
}

@keyframes refreshSpin {
  to { transform: rotate(360deg); }
}

.alert {
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid #dedede;
  border-radius: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 11px;
}

.alert-error > svg {
  color: #333;
  flex-shrink: 0;
}

.alert-success > svg {
  color: #111;
  flex-shrink: 0;
}

.alert > div {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.alert strong {
  font-size: 12px;
}

.alert span {
  color: #666;
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.alert button {
  border: 0;
  background: transparent;
  color: #555;
  cursor: pointer;
}

.ai-banner {
  margin-bottom: 18px;
  padding: 20px;
  border-radius: 11px;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 15px;
}

.ai-banner-icon {
  width: 48px;
  height: 48px;
  border-radius: 9px;
  background: #fff;
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-banner-content {
  flex: 1;
  min-width: 0;
}

.ai-banner h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
}

.ai-banner p {
  margin: 6px 0 0;
  color: #c9c9c9;
  font-size: 12px;
  line-height: 1.6;
}

.ai-banner button {
  min-height: 39px;
  padding: 0 13px;
  border: 1px solid #fff;
  border-radius: 6px;
  background: #fff;
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 11px !important;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
}

.ai-banner button:hover {
  background: #e9e9e9;
}

.search-card {
  padding: 10px;
  border: 1px solid #e1e1e1;
  border-radius: 10px;
  background: #fff;
  display: flex;
  gap: 10px;
}

.search-main {
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 11px;
  border: 1px solid #e2e2e2;
  border-radius: 7px;
  color: #777;
}

.search-main:focus-within {
  border-color: #777;
}

.search-main input {
  width: 100%;
  min-width: 0;
  height: 42px;
  border: 0;
  outline: 0;
  background: transparent;
  color: #111;
  font-size: 13px !important;
}

.search-main input::placeholder {
  color: #999;
}

.clear-search {
  border: 0;
  background: transparent;
  color: #666;
  cursor: pointer;
}

.filter-button {
  min-width: 118px;
  min-height: 42px;
  border: 1px solid #ddd;
  border-radius: 7px;
  background: #fff;
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 12px !important;
  font-weight: 800;
  cursor: pointer;
}

.filter-button.active,
.filter-button:hover {
  border-color: #111;
  background: #111;
  color: #fff;
}

.rotate-arrow {
  transform: rotate(180deg);
}

.filters-panel {
  margin-top: 9px;
  padding: 15px;
  border: 1px solid #e1e1e1;
  border-radius: 9px;
  background: #fff;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr)) auto;
  gap: 12px;
  align-items: end;
}

.filter-group {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.filter-group label {
  color: #666;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .6px;
}

.filter-group select {
  width: 100%;
  min-height: 39px;
  padding: 0 9px;
  border: 1px solid #ddd;
  border-radius: 6px;
  outline: none;
  background: #fff;
  color: #111;
  font-size: 12px !important;
}

.filter-group select:focus {
  border-color: #111;
}

.reset-filter {
  min-height: 39px;
  padding: 0 13px;
  border: 1px solid #111;
  border-radius: 6px;
  background: #111;
  color: #fff;
  font-size: 11px !important;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
}

.result-bar {
  margin-top: 19px;
  margin-bottom: 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  color: #777;
  font-size: 12px;
}

.result-bar strong {
  color: #111;
}

.active-filter-text {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.active-filter-text span {
  max-width: 100%;
  padding: 5px 8px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background: #fff;
  color: #555;
  font-size: 10px;
  overflow-wrap: anywhere;
}

.job-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.job-card {
  overflow: hidden;
  border: 1px solid #e0e0e0;
  border-radius: 11px;
  background: #fff;
  transition: border-color .2s ease, box-shadow .2s ease;
}

.job-card:hover {
  border-color: #bcbcbc;
  box-shadow: 0 5px 18px rgba(0, 0, 0, .035);
}

.job-card-top {
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.company-logo {
  width: 49px;
  height: 49px;
  flex-shrink: 0;
  border-radius: 8px;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.job-main-info {
  flex: 1;
  min-width: 0;
}

.job-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
}

.job-title-row h2 {
  margin: 0;
  font-size: 17px;
  line-height: 1.4;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.match-badge {
  padding: 5px 8px;
  border: 1px solid #d5d5d5;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.company-name {
  margin-top: 5px;
  color: #555;
  font-size: 12px;
  font-weight: 650;
}

.job-meta {
  margin-top: 11px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 15px;
  color: #777;
  font-size: 11px;
}

.job-meta span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.save-job {
  width: 37px;
  height: 37px;
  flex-shrink: 0;
  border: 1px solid #ddd;
  border-radius: 7px;
  background: #fff;
  color: #555;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.save-job:hover,
.save-job.saved {
  border-color: #111;
  background: #111;
  color: #fff;
}

.job-body {
  padding: 0 20px 18px;
}

.job-details {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px 12px;
}

.salary {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.salary strong {
  overflow-wrap: anywhere;
}

.work-mode,
.posted-date {
  padding: 5px 8px;
  border-radius: 5px;
  background: #f3f3f3;
  color: #666;
  font-size: 10px;
}

.job-description {
  margin: 12px 0;
  color: #666;
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.skills span {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background: #fafafa;
  font-size: 10px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.job-card-footer {
  padding: 13px 20px;
  border-top: 1px solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.match-info {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.match-info-icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 6px;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.match-info > div:last-child {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.match-info strong {
  font-size: 10px;
}

.match-info span {
  color: #888;
  font-size: 10px;
  line-height: 1.4;
}

.job-actions {
  display: flex;
  gap: 8px;
}

.details-btn,
.apply-btn {
  min-height: 38px;
  padding: 0 12px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 11px !important;
  font-weight: 800;
  cursor: pointer;
}

.details-btn {
  border: 1px solid #ddd;
  background: #fff;
  color: #111;
}

.details-btn:hover {
  border-color: #111;
  background: #f5f5f5;
}

.apply-btn {
  border: 1px solid #111;
  background: #111;
  color: #fff;
}

.apply-btn:disabled {
  border-color: #e5e5e5;
  background: #eee;
  color: #777;
  cursor: not-allowed;
}

.empty-state,
.loading-state {
  padding: 65px 20px;
  border: 1px solid #e1e1e1;
  border-radius: 11px;
  background: #fff;
  text-align: center;
}

.empty-icon {
  width: 54px;
  height: 54px;
  margin: 0 auto;
  border-radius: 50%;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state h2,
.loading-state h2 {
  margin: 16px 0 6px;
  font-size: 18px;
}

.empty-state p,
.loading-state p {
  max-width: 480px;
  margin: 0 auto;
  color: #777;
  font-size: 12px;
  line-height: 1.7;
}

.empty-state button {
  min-height: 38px;
  margin-top: 15px;
  padding: 0 15px;
  border: 1px solid #111;
  border-radius: 6px;
  background: #111;
  color: #fff;
  font-size: 11px !important;
  font-weight: 800;
  cursor: pointer;
}

.loading-state > svg {
  color: #111;
}

.profile-cta {
  margin-top: 20px;
  padding: 18px 20px;
  border: 1px solid #e0e0e0;
  border-radius: 11px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 13px;
}

.profile-cta-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  border-radius: 8px;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-cta-copy {
  flex: 1;
  min-width: 0;
}

.profile-cta h3 {
  margin: 0;
  font-size: 14px;
}

.profile-cta p {
  margin: 5px 0 0;
  color: #777;
  font-size: 11px;
  line-height: 1.6;
}

.profile-cta-actions {
  display: flex;
  gap: 8px;
}

.profile-cta-actions button {
  min-height: 37px;
  padding: 0 11px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: #fff;
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 10px !important;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
}

.profile-cta-actions button:first-child {
  border-color: #111;
  background: #111;
  color: #fff;
}

.profile-cta-actions button:first-child:hover {
  background: #333;
}

.profile-cta-actions button:last-child:hover {
  border-color: #111;
  background: #f5f5f5;
}

@media (max-width: 1100px) {
  .filters-panel {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .reset-filter {
    width: 100%;
  }

  .profile-cta {
    flex-wrap: wrap;
  }

  .profile-cta-copy {
    flex-basis: calc(100% - 60px);
  }

  .profile-cta-actions {
    width: 100%;
    padding-left: 56px;
  }

  .profile-cta-actions button {
    flex: 1;
  }
}

@media (max-width: 800px) {
  .recommended-page {
    padding: 22px 14px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .saved-button,
  .refresh-button {
    flex: 1;
  }

  .ai-banner {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .ai-banner-content {
    flex-basis: calc(100% - 65px);
  }

  .ai-banner button {
    margin-left: 63px;
  }

  .job-card-footer {
    align-items: flex-start;
    flex-direction: column;
  }

  .job-actions {
    width: 100%;
  }

  .details-btn,
  .apply-btn {
    flex: 1;
  }

  .result-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 600px) {
  .page-header h1 {
    font-size: 28px;
  }

  .search-card {
    flex-direction: column;
  }

  .filter-button {
    width: 100%;
  }

  .filters-panel {
    grid-template-columns: 1fr;
  }

  .job-card-top {
    padding: 15px;
  }

  .job-body {
    padding: 0 15px 15px;
  }

  .job-card-footer {
    padding: 13px 15px;
  }

  .job-title-row h2 {
    font-size: 15px;
  }

  .job-meta {
    flex-direction: column;
    gap: 7px;
  }

  .ai-banner {
    padding: 15px;
  }

  .ai-banner button {
    margin-left: 0;
  }

  .profile-cta {
    align-items: flex-start;
  }

  .profile-cta-copy {
    flex-basis: calc(100% - 60px);
  }

  .profile-cta-actions {
    padding-left: 0;
    flex-direction: column;
  }
}

@media (max-width: 430px) {
  .header-actions {
    flex-direction: column;
  }

  .job-card-top {
    gap: 10px;
  }

  .company-logo {
    width: 42px;
    height: 42px;
  }

  .match-badge {
    font-size: 9px;
  }

  .job-actions {
    flex-direction: column;
  }

  .details-btn,
  .apply-btn {
    width: 100%;
  }

  .profile-cta-actions {
    width: 100%;
  }

  .empty-state,
  .loading-state {
    padding: 45px 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .recommended-page *,
  .recommended-page *::before,
  .recommended-page *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

