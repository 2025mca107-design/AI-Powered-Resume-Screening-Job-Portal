import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Filter,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Send,
  X,
  XCircle,
} from "lucide-react";

/*
 * MyApplications.jsx
 * Single-file React page: component logic + responsive black-and-white CSS.
 *
 * Expected API:
 *   GET http://127.0.0.1:8000/api/applications/my/
 * Header:
 *   Authorization: Bearer <access_token>
 *
 * The demo records below are used only when DEMO_FALLBACK_ON_API_ERROR is true.
 * For a production app, set it to false so failed API requests never look like
 * real application records.
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
const DEMO_FALLBACK_ON_API_ERROR = false;

const STATUS_OPTIONS = [
  "All",
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
];

const FALLBACK_APPLICATIONS = [
  {
    id: "DEMO-APP001",
    job_id: "DEMO-JOB001",
    job_title: "React Frontend Developer",
    company: "Tech Solutions Pvt. Ltd.",
    location: "Surat, Gujarat",
    job_type: "Full Time",
    applied_date: "2026-09-20",
    status: "Shortlisted",
    match_score: 94,
    salary: "â‚¹3.5 - â‚¹6 LPA",
    resume_name: "Resume.pdf",
  },
  {
    id: "DEMO-APP002",
    job_id: "DEMO-JOB002",
    job_title: "Python Django Developer",
    company: "Innovate Software",
    location: "Ahmedabad, Gujarat",
    job_type: "Full Time",
    applied_date: "2026-09-18",
    status: "Under Review",
    match_score: 91,
    salary: "â‚¹4 - â‚¹7 LPA",
    resume_name: "Resume.pdf",
  },
  {
    id: "DEMO-APP003",
    job_id: "DEMO-JOB003",
    job_title: "Full Stack Developer",
    company: "Digital Works",
    location: "Remote",
    job_type: "Full Time",
    applied_date: "2026-09-15",
    status: "Applied",
    match_score: 89,
    salary: "â‚¹5 - â‚¹9 LPA",
    resume_name: "Resume.pdf",
  },
];

const safeText = (value, fallback = "") =>
  value === null || value === undefined || value === ""
    ? fallback
    : String(value);

const normalizeStatus = (status) => {
  const value = safeText(status, "Applied")
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, " ");

  const map = {
    applied: "Applied",
    submitted: "Applied",
    pending: "Applied",
    review: "Under Review",
    reviewing: "Under Review",
    "under review": "Under Review",
    shortlisted: "Shortlisted",
    shortlist: "Shortlisted",
    interview: "Interview",
    interviewed: "Interview",
    hired: "Hired",
    selected: "Hired",
    rejected: "Rejected",
    declined: "Rejected",
  };

  return map[value] || "Applied";
};

const normalizeApplication = (item, index = 0) => {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;

  const job = item.job && typeof item.job === "object" ? item.job : {};
  const jobDetails =
    item.job_details && typeof item.job_details === "object"
      ? item.job_details
      : {};
  const resume =
    item.resume && typeof item.resume === "object" ? item.resume : {};

  const rawScore = Number(
    item.match_score ??
      item.matchScore ??
      item.ai_match_score ??
      item.aiMatchScore ??
      job.match_score ??
      0
  );

  return {
    id: safeText(
      item.id ?? item.application_id ?? item._id,
      `APP${String(index + 1).padStart(3, "0")}`
    ),
    job_id: safeText(
      item.job_id ?? item.jobId ?? job.id ?? job._id ?? jobDetails.id
    ),
    job_title: safeText(
      item.job_title ?? item.jobTitle ?? job.title ?? jobDetails.title,
      "Job Application"
    ),
    company: safeText(
      item.company ??
        item.company_name ??
        job.company ??
        job.company_name ??
        jobDetails.company,
      "Company"
    ),
    location: safeText(
      item.location ?? job.location ?? jobDetails.location,
      "Location not specified"
    ),
    job_type: safeText(
      item.job_type ?? item.jobType ?? job.job_type ?? job.jobType,
      "Not specified"
    ),
    applied_date: safeText(
      item.applied_date ??
        item.applied_at ??
        item.created_at ??
        item.createdAt
    ),
    status: normalizeStatus(item.status),
    match_score: Number.isFinite(rawScore)
      ? Math.min(100, Math.max(0, rawScore))
      : 0,
    salary: safeText(
      item.salary ?? job.salary ?? jobDetails.salary,
      "Not specified"
    ),
    resume_name: safeText(
      item.resume_name ?? item.resumeName ?? resume.name,
      "Resume submitted"
    ),
    cover_letter: safeText(item.cover_letter ?? item.coverLetter),
    interview_date: item.interview_date ?? item.interviewDate ?? item.interview?.date ?? null,
  };
};

const getStoredToken = () => {
  try {
    const token = window.localStorage.getItem("access_token");
    if (!token || token === "null" || token === "undefined") return "";
    return token.trim();
  } catch {
    return "";
  }
};

const formatDate = (value) => {
  if (!value) return "Date not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return safeText(value);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusClass = (status) => {
  const classes = {
    Applied: "status-applied",
    "Under Review": "status-review",
    Shortlisted: "status-shortlisted",
    Interview: "status-interview",
    Hired: "status-hired",
    Rejected: "status-rejected",
  };
  return classes[status] || "status-applied";
};

const getStatusIcon = (status) => {
  const props = { size: 14, "aria-hidden": true };
  switch (status) {
    case "Shortlisted":
    case "Hired":
      return <CheckCircle2 {...props} />;
    case "Interview":
      return <CalendarDays {...props} />;
    case "Rejected":
      return <XCircle {...props} />;
    case "Under Review":
      return <Clock3 {...props} />;
    default:
      return <Send {...props} />;
  }
};

const getInitials = (company) => {
  const words = safeText(company, "Company").trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "CO";
};

const readApplications = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.applications)) return data.applications;
  if (Array.isArray(data?.data)) return data.data;
  return null;
};

const extractErrorMessage = (data) =>
  safeText(data?.detail ?? data?.message ?? data?.error ?? data?.non_field_errors?.[0]);

export default function MyApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const fetchApplications = useCallback(async (showRefreshLoader = false) => {
    const token = getStoredToken();

    if (!token) {
      setApplications([]);
      setLoading(false);
      setRefreshing(false);
      setUsingFallback(false);
      setError("You are not logged in or your login session has expired. Please log in to view your applications.");
      return;
    }

    if (showRefreshLoader) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/applications/my/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        try {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
        } catch {
          // Storage can be unavailable in restricted browser contexts.
        }
        setApplications([]);
        setUsingFallback(false);
        setError("Your session has expired. Please log in again.");
        return;
      }

      if (response.status === 403) {
        setApplications([]);
        setUsingFallback(false);
        setError("You do not have permission to view these applications.");
        return;
      }

      const contentType = response.headers.get("content-type") || "";
      let payload = null;
      if (contentType.includes("application/json")) {
        payload = await response.json();
      } else if (response.ok) {
        throw new Error("The server returned an unexpected response. Check that the API URL points to the Django API.");
      }

      if (!response.ok) {
        throw new Error(
          extractErrorMessage(payload) ||
            `Unable to load applications (HTTP ${response.status}).`
        );
      }

      const raw = readApplications(payload);
      if (!raw) {
        throw new Error("The API response format was not recognized. Expected a list of applications or a results/applications/data array.");
      }

      const normalized = raw
        .map((item, index) => normalizeApplication(item, index))
        .filter(Boolean);

      setApplications(normalized);
      setUsingFallback(false);
      setError("");
    } catch (err) {
      console.error("My Applications API error:", err);
      if (DEMO_FALLBACK_ON_API_ERROR) {
        setApplications(FALLBACK_APPLICATIONS.map(normalizeApplication).filter(Boolean));
        setUsingFallback(true);
      } else {
        setApplications([]);
        setUsingFallback(false);
      }
      setError(
        err instanceof TypeError
          ? "Cannot connect to the backend. Make sure Django is running and the API URL is correct."
          : safeText(err?.message, "Something went wrong while loading applications.")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications(false);
  }, [fetchApplications]);

  useEffect(() => {
    if (!selectedApplication) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setSelectedApplication(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedApplication]);

  const filteredApplications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = applications.filter((application) => {
      const fields = [
        application.job_title,
        application.company,
        application.location,
        application.id,
      ];
      const matchesSearch =
        !query || fields.some((field) => safeText(field).toLowerCase().includes(query));
      const matchesStatus =
        statusFilter === "All" || application.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "match") return b.match_score - a.match_score;
      const dateA = a.applied_date ? new Date(a.applied_date).getTime() : 0;
      const dateB = b.applied_date ? new Date(b.applied_date).getTime() : 0;
      return sortBy === "oldest" ? dateA - dateB : dateB - dateA;
    });
  }, [applications, searchTerm, statusFilter, sortBy]);

  const statistics = useMemo(() => {
    const count = (status) => applications.filter((item) => item.status === status).length;
    return {
      total: applications.length,
      applied: count("Applied"),
      review: count("Under Review"),
      shortlisted: count("Shortlisted"),
      interview: count("Interview"),
      hired: count("Hired"),
      rejected: count("Rejected"),
    };
  }, [applications]);

  const handleLogin = () => {
    navigate("/login", { state: { from: "/job-seeker/applications" } });
  };

  const handleApplicationDetails = (application) => {
    if (!application?.id) {
      setSelectedApplication(application);
      return;
    }
    navigate(`/job-seeker/application/${encodeURIComponent(application.id)}`, {
      state: { application },
    });
  };

  const handleJobDetails = (application) => {
    if (!application?.job_id) {
      setSelectedApplication(application);
      return;
    }
    navigate(`/job-seeker/job-details/${encodeURIComponent(application.job_id)}`, {
      state: {
        job: {
          id: application.job_id,
          title: application.job_title,
          company: application.company,
          location: application.location,
          job_type: application.job_type,
          salary: application.salary,
          match_score: application.match_score,
        },
      },
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setSortBy("latest");
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" || statusFilter !== "All" || sortBy !== "latest";
  const isSessionError = !loading && !getStoredToken() && Boolean(error);

  return (
    <div className="my-applications-page">
      <style>{styles}</style>

      {isSessionError ? (
        <section className="session-error-card" role="alert">
          <div className="empty-icon"><AlertCircle size={30} /></div>
          <p className="eyebrow">ACCOUNT ACCESS</p>
          <h1>Sign in to view your applications</h1>
          <p className="empty-description">{error}</p>
          <button className="button button-primary" onClick={handleLogin}>Go to Login</button>
        </section>
      ) : (
        <>
          <header className="page-header">
            <div className="header-copy">
              <nav className="breadcrumb" aria-label="Breadcrumb">
                <Link to="/job-seeker/dashboard">Dashboard</Link>
                <ChevronRight size={14} aria-hidden="true" />
                <span aria-current="page">My Applications</span>
              </nav>
              <p className="eyebrow">JOB SEEKER WORKSPACE</p>
              <h1>My Applications</h1>
              <p className="page-subtitle">Track your applications, follow recruitment progress, and stay on top of every opportunity.</p>
            </div>
            <button className="button button-outline refresh-button" onClick={() => fetchApplications(true)} disabled={refreshing || loading}>
              <RefreshCw size={16} className={refreshing ? "spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </header>

          {error && (
            <div className="api-warning" role="alert">
              <div className="warning-content">
                <AlertCircle size={20} />
                <div>
                  <strong>{usingFallback ? "Demo data is being displayed" : "Applications could not be loaded"}</strong>
                  <span>{error}</span>
                  {usingFallback && <span className="demo-note">These sample records are for preview only and are not your real applications.</span>}
                </div>
              </div>
              <button className="button button-dark button-small" onClick={() => fetchApplications(true)} disabled={refreshing}>
                {refreshing ? "Retrying..." : "Try again"}
              </button>
            </div>
          )}

          <section className="stats-grid" aria-label="Application statistics">
            <StatCard label="Total applications" value={statistics.total} icon={<BriefcaseBusiness />} />
            <StatCard label="Applied" value={statistics.applied} icon={<Send />} />
            <StatCard label="Under review" value={statistics.review} icon={<Clock3 />} />
            <StatCard label="Shortlisted" value={statistics.shortlisted} icon={<CheckCircle2 />} />
            <StatCard label="Interviews" value={statistics.interview} icon={<CalendarDays />} />
            <StatCard label="Hired" value={statistics.hired} icon={<CheckCircle2 />} />
          </section>

          <section className="filter-panel" aria-label="Application filters">
            <div className="panel-heading">
              <div className="panel-heading-icon"><Filter size={17} /></div>
              <div>
                <h2>Find an application</h2>
                <p>Search, filter, or sort your application history.</p>
              </div>
            </div>
            <div className="filter-row">
              <label className="search-box">
                <Search size={18} aria-hidden="true" />
                <span className="sr-only">Search applications</span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value.slice(0, 100))}
                  placeholder="Search job, company, location or ID..."
                  maxLength={100}
                />
                {searchTerm && (
                  <button type="button" className="icon-button" onClick={() => setSearchTerm("")} aria-label="Clear search">
                    <X size={16} />
                  </button>
                )}
              </label>
              <label className="select-field">
                <span>Status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by application status">
                  {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status === "All" ? "All statuses" : status}</option>)}
                </select>
              </label>
              <label className="select-field">
                <span>Sort by</span>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort applications">
                  <option value="latest">Latest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="match">Highest AI match</option>
                </select>
              </label>
              {hasActiveFilters && <button className="clear-filters" onClick={clearFilters}>Clear filters</button>}
            </div>
          </section>

          <section className="history-section">
            <div className="history-heading">
              <div>
                <p className="eyebrow">YOUR ACTIVITY</p>
                <h2>Application history</h2>
              </div>
              {!loading && <span className="result-count">{filteredApplications.length} {filteredApplications.length === 1 ? "result" : "results"}</span>}
            </div>

            {loading ? (
              <div className="state-card" aria-live="polite">
                <Loader2 size={30} className="spin" />
                <h3>Loading applications</h3>
                <p>Connecting to your application history...</p>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="state-card">
                <div className="empty-icon"><FileText size={28} /></div>
                <h3>{applications.length === 0 ? "No applications to show" : "No matching applications"}</h3>
                <p className="empty-description">
                  {applications.length === 0
                    ? "When you apply for a job, your application status and details will appear here."
                    : "Try another search term or change the selected status filter."}
                </p>
                {applications.length === 0 ? (
                  <button className="button button-primary" onClick={() => navigate("/job-seeker/find-jobs")}>Explore jobs <ChevronRight size={16} /></button>
                ) : (
                  <button className="button button-outline" onClick={clearFilters}>Reset filters</button>
                )}
              </div>
            ) : (
              <div className="application-list">
                {filteredApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application}
                    onDetails={handleApplicationDetails}
                    onJobDetails={handleJobDetails}
                  />
                ))}
              </div>
            )}
          </section>
          <footer className="page-footer">Keep your profile and resume up to date to improve your job matches.</footer>
        </>
      )}

      {selectedApplication && (
        <div className="modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedApplication(null);
        }}>
          <section className="application-modal" role="dialog" aria-modal="true" aria-labelledby="application-modal-title">
            <header className="modal-header">
              <div>
                <p className="eyebrow">APPLICATION SUMMARY</p>
                <h2 id="application-modal-title">Application details</h2>
                <p className="modal-subtitle">ID: {selectedApplication.id}</p>
              </div>
              <button className="icon-button modal-close" onClick={() => setSelectedApplication(null)} aria-label="Close details"><X size={20} /></button>
            </header>
            <div className="modal-body">
              <div className="modal-job">
                <div className="company-avatar">{getInitials(selectedApplication.company)}</div>
                <div className="modal-job-copy">
                  <h3>{selectedApplication.job_title}</h3>
                  <p>{selectedApplication.company}</p>
                </div>
                <span className={`status-badge ${getStatusClass(selectedApplication.status)}`}>
                  {getStatusIcon(selectedApplication.status)} {selectedApplication.status}
                </span>
              </div>
              <div className="modal-grid">
                <DetailItem label="Location" value={selectedApplication.location} />
                <DetailItem label="Job type" value={selectedApplication.job_type} />
                <DetailItem label="Applied on" value={formatDate(selectedApplication.applied_date)} />
                <DetailItem label="AI match score" value={selectedApplication.match_score > 0 ? `${selectedApplication.match_score}%` : "Not available"} />
                <DetailItem label="Salary" value={selectedApplication.salary} />
                <DetailItem label="Resume" value={selectedApplication.resume_name} />
                {selectedApplication.interview_date && <DetailItem label="Interview date" value={formatDate(selectedApplication.interview_date)} />}
              </div>
              {selectedApplication.cover_letter && (
                <div className="cover-letter">
                  <h3>Cover letter</h3>
                  <p>{selectedApplication.cover_letter}</p>
                </div>
              )}
            </div>
            <footer className="modal-footer">
              <button className="button button-outline" onClick={() => setSelectedApplication(null)}>Close</button>
              <button className="button button-primary" onClick={() => {
                const application = selectedApplication;
                setSelectedApplication(null);
                handleJobDetails(application);
              }}>View job <ChevronRight size={16} /></button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <article className="stat-card">
      <div className="stat-icon" aria-hidden="true">{React.cloneElement(icon, { size: 19 })}</div>
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{safeText(value, "Not specified")}</strong></div>;
}

function ApplicationCard({ application, onDetails, onJobDetails }) {
  const score = Math.min(100, Math.max(0, Number(application.match_score) || 0));

  return (
    <article className="application-card">
      <div className="application-main">
        <div className="company-avatar" aria-hidden="true">{getInitials(application.company)}</div>
        <div className="application-info">
          <div className="application-top">
            <div className="job-heading">
              <h3>{application.job_title}</h3>
              <p className="company-name">{application.company}</p>
            </div>
            <span className={`status-badge ${getStatusClass(application.status)}`}>
              {getStatusIcon(application.status)} {application.status}
            </span>
          </div>
          <div className="application-meta">
            <span><MapPin size={15} aria-hidden="true" />{application.location}</span>
            <span><BriefcaseBusiness size={15} aria-hidden="true" />{application.job_type}</span>
            <span><CalendarDays size={15} aria-hidden="true" />Applied {formatDate(application.applied_date)}</span>
          </div>
          <div className="application-bottom">
            <div className="match-wrapper">
              <div className="match-header"><span>AI match score</span><strong>{score > 0 ? `${score}%` : "N/A"}</strong></div>
              {score > 0 && <div className="progress-track" role="progressbar" aria-label="AI match score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}><div className="progress-fill" style={{ width: `${score}%` }} /></div>}
            </div>
            <div className="salary-block"><span>Salary range</span><strong>{application.salary}</strong></div>
          </div>
        </div>
      </div>
      <div className="application-actions">
        <button className="button button-outline" onClick={() => onJobDetails(application)}>View job</button>
        <button className="button button-primary" onClick={() => onDetails(application)}>Application details <ChevronRight size={16} /></button>
      </div>
    </article>
  );
}

const styles = `
  .my-applications-page {
    --ink: #111111;
    --muted: #737373;
    --line: #e5e5e5;
    --surface: #ffffff;
    --page: #f7f7f7;
    min-height: 100vh;
    padding: 32px clamp(16px, 3vw, 42px);
    color: var(--ink);
    background: var(--page);
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }
  .my-applications-page *, .my-applications-page *::before, .my-applications-page *::after { box-sizing: border-box; }
  .my-applications-page button, .my-applications-page input, .my-applications-page select { font: inherit; }
  .my-applications-page button { -webkit-tap-highlight-color: transparent; }
  .page-header, .stats-grid, .filter-panel, .history-section, .api-warning, .page-footer { width: 100%; max-width: 1380px; margin-left: auto; margin-right: auto; }
  .page-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 27px; }
  .header-copy { min-width: 0; }
  .breadcrumb { display: flex; align-items: center; gap: 7px; margin-bottom: 17px; color: #858585; font-size: 12px; }
  .breadcrumb a { color: #525252; text-decoration: none; }
  .breadcrumb a:hover { color: #000; text-decoration: underline; }
  .eyebrow { margin: 0 0 7px; color: #737373; font-size: 10px; font-weight: 800; letter-spacing: 1.35px; }
  .page-header h1 { margin: 0; font-size: clamp(27px, 3vw, 35px); font-weight: 760; line-height: 1.18; letter-spacing: -1.15px; }
  .page-subtitle { max-width: 650px; margin: 9px 0 0; color: var(--muted); font-size: 13px; }
  .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 15px; border: 1px solid transparent; border-radius: 8px; font-size: 12px !important; font-weight: 700 !important; line-height: 1.2; text-decoration: none; cursor: pointer; transition: background .18s ease, border-color .18s ease, color .18s ease, transform .18s ease; white-space: nowrap; }
  .button:focus-visible, .icon-button:focus-visible, .clear-filters:focus-visible { outline: 3px solid #a3a3a3; outline-offset: 2px; }
  .button:disabled { cursor: not-allowed; opacity: .6; }
  .button-primary, .button-dark { background: #111; border-color: #111; color: #fff; }
  .button-primary:hover:not(:disabled), .button-dark:hover:not(:disabled) { background: #333; border-color: #333; }
  .button-outline { background: #fff; border-color: #d4d4d4; color: #171717; }
  .button-outline:hover:not(:disabled) { border-color: #111; background: #f5f5f5; }
  .button-small { min-height: 34px; padding: 0 12px; }
  .refresh-button { min-width: 112px; }
  .stats-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 13px; margin-bottom: 23px; }
  .stat-card { min-width: 0; min-height: 102px; display: flex; align-items: center; gap: 12px; padding: 17px 15px; background: var(--surface); border: 1px solid var(--line); border-radius: 11px; }
  .stat-icon { display: flex; flex: 0 0 40px; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 9px; background: #f0f0f0; color: #171717; }
  .stat-copy { min-width: 0; }
  .stat-copy span { display: block; margin-bottom: 4px; color: var(--muted); font-size: 10px; font-weight: 600; }
  .stat-copy strong { display: block; font-size: 24px; font-weight: 760; line-height: 1.1; letter-spacing: -.5px; }
  .api-warning { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px; padding: 14px 16px; background: #fff; border: 1px solid #d4d4d4; border-radius: 10px; }
  .warning-content { display: flex; align-items: flex-start; gap: 11px; min-width: 0; color: #404040; }
  .warning-content > svg { flex: 0 0 auto; margin-top: 2px; }
  .warning-content strong, .warning-content span { display: block; }
  .warning-content strong { margin-bottom: 3px; font-size: 12px; }
  .warning-content span { color: #737373; font-size: 12px; overflow-wrap: anywhere; }
  .warning-content .demo-note { margin-top: 4px; color: #404040; font-weight: 600; }
  .filter-panel { margin-bottom: 28px; padding: 20px; background: #fff; border: 1px solid var(--line); border-radius: 12px; }
  .panel-heading { display: flex; align-items: center; gap: 11px; margin-bottom: 17px; }
  .panel-heading-icon { display: grid; place-items: center; width: 35px; height: 35px; border-radius: 8px; background: #f1f1f1; }
  .panel-heading h2 { margin: 0; font-size: 14px; font-weight: 750; }
  .panel-heading p { margin: 3px 0 0; color: var(--muted); font-size: 11px; }
  .filter-row { display: grid; grid-template-columns: minmax(220px, 1fr) minmax(145px, 190px) minmax(145px, 190px) auto; align-items: end; gap: 11px; }
  .search-box { display: flex; align-items: center; gap: 9px; min-width: 0; height: 43px; padding: 0 11px; color: #737373; border: 1px solid #d4d4d4; border-radius: 8px; background: #fff; }
  .search-box:focus-within { border-color: #555; box-shadow: 0 0 0 3px #eeeeee; }
  .search-box input { width: 100%; min-width: 0; height: 100%; padding: 0; color: #111; background: transparent; border: 0; outline: 0; font-size: 12px; }
  .search-box input::placeholder { color: #a3a3a3; }
  .search-box input::-webkit-search-cancel-button { display: none; }
  .select-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .select-field > span { color: #737373; font-size: 10px; font-weight: 700; }
  .select-field select { width: 100%; height: 43px; padding: 0 10px; border: 1px solid #d4d4d4; border-radius: 8px; outline: 0; color: #262626; background: #fff; font-size: 12px; cursor: pointer; }
  .select-field select:focus { border-color: #555; box-shadow: 0 0 0 3px #eee; }
  .icon-button { display: inline-grid; place-items: center; flex: 0 0 auto; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 7px; color: #525252; background: transparent; cursor: pointer; }
  .icon-button:hover { background: #eee; color: #111; }
  .clear-filters { min-height: 40px; padding: 0 8px; border: 0; background: transparent; color: #525252; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap; }
  .clear-filters:hover { color: #111; text-decoration: underline; }
  .history-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 15px; margin-bottom: 15px; }
  .history-heading .eyebrow { margin-bottom: 4px; }
  .history-heading h2 { margin: 0; font-size: 20px; font-weight: 760; letter-spacing: -.4px; }
  .result-count { padding: 5px 10px; border: 1px solid #e2e2e2; border-radius: 999px; background: #fff; color: #525252; font-size: 11px; font-weight: 700; white-space: nowrap; }
  .application-list { display: flex; flex-direction: column; gap: 13px; }
  .application-card { padding: 20px; border: 1px solid var(--line); border-radius: 12px; background: #fff; transition: border-color .18s ease, box-shadow .18s ease; }
  .application-card:hover { border-color: #c8c8c8; box-shadow: 0 7px 24px rgba(0,0,0,.035); }
  .application-main { display: flex; align-items: flex-start; gap: 15px; }
  .company-avatar { display: grid; place-items: center; flex: 0 0 48px; width: 48px; height: 48px; border: 1px solid #dedede; border-radius: 10px; background: #f4f4f4; color: #262626; font-size: 13px; font-weight: 800; }
  .application-info { flex: 1; min-width: 0; }
  .application-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
  .job-heading { min-width: 0; }
  .job-heading h3 { margin: 0; color: #111; font-size: 16px; font-weight: 760; line-height: 1.35; overflow-wrap: anywhere; }
  .company-name { margin: 4px 0 0; color: #525252; font-size: 12px; font-weight: 550; }
  .status-badge { display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: 0 0 auto; min-height: 28px; padding: 4px 10px; border: 1px solid transparent; border-radius: 999px; font-size: 10px; font-weight: 750; white-space: nowrap; }
  .status-applied { background: #f2f2f2; color: #404040; }
  .status-review { background: #e9e9e9; color: #262626; }
  .status-shortlisted { background: #dedede; color: #111; }
  .status-interview { background: #d2d2d2; color: #111; }
  .status-hired { background: #111; color: #fff; }
  .status-rejected { background: #fff; border-color: #dedede; color: #737373; }
  .application-meta { display: flex; flex-wrap: wrap; gap: 10px 17px; margin-top: 14px; color: #737373; font-size: 11px; }
  .application-meta span { display: inline-flex; align-items: center; gap: 5px; min-width: 0; }
  .application-meta svg { flex: 0 0 auto; }
  .application-bottom { display: flex; align-items: flex-end; gap: 30px; margin-top: 19px; }
  .match-wrapper { width: min(390px, 58%); }
  .match-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 7px; }
  .match-header span, .salary-block span { color: #737373; font-size: 10px; }
  .match-header strong { color: #262626; font-size: 11px; font-weight: 800; }
  .progress-track { height: 6px; overflow: hidden; border-radius: 999px; background: #e7e7e7; }
  .progress-fill { height: 100%; border-radius: inherit; background: #111; transition: width .3s ease; }
  .salary-block { display: flex; flex-direction: column; gap: 3px; }
  .salary-block strong { color: #333; font-size: 11px; font-weight: 700; }
  .application-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; padding-top: 14px; border-top: 1px solid #eee; }
  .state-card, .session-error-card { padding: 55px 24px; border: 1px solid var(--line); border-radius: 12px; background: #fff; text-align: center; }
  .state-card > .spin { color: #333; }
  .state-card h3 { margin: 13px 0 5px; font-size: 16px; font-weight: 750; }
  .state-card > p, .empty-description { max-width: 500px; margin: 0 auto 19px; color: #737373; font-size: 12px; line-height: 1.7; }
  .empty-icon { display: grid; place-items: center; width: 58px; height: 58px; margin: 0 auto 15px; border-radius: 13px; background: #f0f0f0; color: #262626; }
  .session-error-card { max-width: 600px; margin: 65px auto; }
  .session-error-card h1 { margin: 0 0 9px; font-size: 24px; letter-spacing: -.5px; }
  .session-error-card .eyebrow { margin-bottom: 7px; }
  .page-footer { padding: 22px 0 4px; color: #8a8a8a; font-size: 11px; text-align: center; }
  .modal-overlay { position: fixed; z-index: 1000; inset: 0; display: flex; align-items: center; justify-content: center; padding: 18px; background: rgba(0,0,0,.5); }
  .application-modal { width: min(650px, 100%); max-height: min(88vh, 780px); overflow: auto; border: 1px solid #ddd; border-radius: 14px; background: #fff; box-shadow: 0 24px 80px rgba(0,0,0,.2); }
  .modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding: 20px 22px; border-bottom: 1px solid #eee; }
  .modal-header h2 { margin: 0; font-size: 19px; font-weight: 760; }
  .modal-subtitle { margin: 5px 0 0; color: #737373; font-size: 11px; }
  .modal-close { background: #f2f2f2; }
  .modal-body { padding: 21px 22px; }
  .modal-job { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
  .modal-job-copy { flex: 1; min-width: 0; }
  .modal-job h3 { margin: 0 0 4px; font-size: 15px; overflow-wrap: anywhere; }
  .modal-job p { margin: 0; color: #737373; font-size: 12px; }
  .modal-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); overflow: hidden; border: 1px solid #e5e5e5; border-radius: 9px; }
  .detail-item { min-width: 0; padding: 13px 14px; border-bottom: 1px solid #eee; }
  .detail-item:nth-child(odd) { border-right: 1px solid #eee; }
  .detail-item:nth-last-child(-n+2) { border-bottom: 0; }
  .detail-item span { display: block; margin-bottom: 4px; color: #737373; font-size: 10px; }
  .detail-item strong { display: block; color: #262626; font-size: 12px; font-weight: 650; overflow-wrap: anywhere; }
  .cover-letter { margin-top: 18px; padding: 14px; border-radius: 9px; background: #f7f7f7; }
  .cover-letter h3 { margin: 0 0 7px; font-size: 12px; }
  .cover-letter p { margin: 0; color: #525252; font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }
  .modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 15px 22px; border-top: 1px solid #eee; }
  .spin { animation: app-spin .9s linear infinite; }
  @keyframes app-spin { to { transform: rotate(360deg); } }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  @media (max-width: 1180px) {
    .stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .filter-row { grid-template-columns: minmax(200px, 1fr) minmax(140px, .7fr) minmax(140px, .7fr); }
    .search-box { grid-column: 1 / -1; }
    .clear-filters { justify-self: start; }
  }
  @media (max-width: 760px) {
    .my-applications-page { padding: 22px 16px; }
    .page-header { align-items: stretch; flex-direction: column; gap: 17px; }
    .refresh-button { align-self: flex-start; }
    .application-top { align-items: flex-start; flex-direction: column; gap: 10px; }
    .application-bottom { align-items: stretch; flex-direction: column; gap: 13px; }
    .match-wrapper { width: 100%; }
    .salary-block { gap: 2px; }
    .modal-job { flex-wrap: wrap; }
    .modal-job .status-badge { margin-left: 60px; }
  }
  @media (max-width: 520px) {
    .my-applications-page { padding: 18px 12px; }
    .breadcrumb { margin-bottom: 13px; }
    .page-header h1 { font-size: 27px; }
    .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
    .stat-card { min-height: 86px; gap: 9px; padding: 12px 10px; }
    .stat-icon { flex-basis: 34px; width: 34px; height: 34px; }
    .stat-copy span { font-size: 9px; }
    .stat-copy strong { font-size: 21px; }
    .filter-panel { padding: 15px 12px; }
    .filter-row { grid-template-columns: minmax(0, 1fr); }
    .search-box { grid-column: auto; }
    .clear-filters { justify-self: start; }
    .history-heading h2 { font-size: 18px; }
    .application-card { padding: 14px 12px; }
    .application-main { gap: 10px; }
    .company-avatar { flex-basis: 40px; width: 40px; height: 40px; border-radius: 8px; font-size: 11px; }
    .job-heading h3 { font-size: 14px; }
    .application-meta { flex-direction: column; gap: 8px; margin-top: 12px; }
    .application-actions { flex-direction: column; }
    .application-actions .button { width: 100%; }
    .api-warning { align-items: flex-start; flex-direction: column; }
    .api-warning > .button { align-self: flex-start; }
    .modal-overlay { align-items: flex-end; padding: 8px; }
    .application-modal { max-height: 92vh; border-radius: 14px 14px 10px 10px; }
    .modal-header, .modal-body { padding: 16px; }
    .modal-grid { grid-template-columns: minmax(0, 1fr); }
    .detail-item:nth-child(odd) { border-right: 0; }
    .detail-item:nth-last-child(-n+2) { border-bottom: 1px solid #eee; }
    .detail-item:last-child { border-bottom: 0; }
    .modal-job .status-badge { margin-left: 0; }
    .modal-footer { flex-direction: column-reverse; padding: 13px 16px; }
    .modal-footer .button { width: 100%; }
    .state-card { padding: 42px 17px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .my-applications-page *, .my-applications-page *::before, .my-applications-page *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; transition-duration: .01ms !important; }
  }
`;

