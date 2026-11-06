import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  BrainCircuit,
  CheckCircle2,
  FileText,
  MapPin,
  RefreshCw,
  Send,
  Sparkles,
  UserRound,
  AlertCircle,
  Building2,
  Loader2,
  Search,
  CircleUserRound,
  TrendingUp,
  RotateCcw,
  UserRoundCheck,
  Bell,
  Clock3,
  ShieldCheck,
} from "lucide-react";

/* =========================================================
   CONFIGURATION
========================================================= */

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

const ROUTES = {
  dashboard: "/job-seeker/dashboard",
  findJobs: "/job-seeker/find-jobs",
  applications: "/job-seeker/applications",
  resume: "/job-seeker/resume",
  recommendations: "/job-seeker/recommended-jobs",
  profile: "/job-seeker/profile",
  notifications: "/job-seeker/notifications",
};

const EMPTY_DASHBOARD = {
  user: {
    first_name: "",
    last_name: "",
    name: "",
    email: "",
  },
  stats: {
    recommended_jobs: 0,
    applications: 0,
    resume_score: 0,
    ai_match_score: 0,
  },
  profile_completion: 0,
  recent_applications: [],
  recommended_jobs: [],
};

/* =========================================================
   HELPERS AND VALIDATION
========================================================= */

function getToken() {
  try {
    return (
      localStorage.getItem("access_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("access") ||
      ""
    );
  } catch {
    return "";
  }
}

function getStoredUser() {
  try {
    const value =
      localStorage.getItem("user") ||
      localStorage.getItem("authUser");

    if (!value) return {};

    const user = JSON.parse(value);

    return user && typeof user === "object" && !Array.isArray(user)
      ? user
      : {};
  } catch {
    return {};
  }
}

function safeText(value, fallback = "") {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return fallback;
}

function safeNumber(value, fallback = 0) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}

function percentage(value) {
  return Math.min(100, Math.max(0, safeNumber(value)));
}

function getFirstDefined(...values) {
  return values.find(
    (value) => value !== undefined && value !== null && value !== ""
  );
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

function getApplicationId(application) {
  return getFirstDefined(
    application?.id,
    application?.application_id,
    application?._id,
    application?.application?.id
  );
}

function getJobId(job) {
  return getFirstDefined(
    job?.id,
    job?.job_id,
    job?._id,
    job?.job?.id
  );
}

function getJobTitle(item) {
  return safeText(
    item?.job_title ||
      item?.title ||
      item?.job?.title ||
      item?.job?.job_title ||
      item?.position,
    "Job Position"
  );
}

function getCompanyName(item) {
  const company = item?.company ?? item?.job?.company;

  return safeText(
    item?.company_name ||
      item?.job?.company_name ||
      item?.job?.company?.name ||
      (typeof company === "string" ? company : "") ||
      item?.employer_name,
    "Company not specified"
  );
}

function getLocation(item) {
  const location =
    item?.location ||
    item?.job?.location ||
    item?.city ||
    item?.job?.city;

  if (typeof location === "string" && location.trim()) {
    return location.trim();
  }

  if (location && typeof location === "object") {
    const result = [
      location.city,
      location.state,
      location.country,
    ]
      .filter(Boolean)
      .join(", ");

    return result || "Location not specified";
  }

  return "Location not specified";
}

function getMatchScore(job) {
  return percentage(
    getFirstDefined(
      job?.match_score,
      job?.ai_match_score,
      job?.ai_score,
      job?.score,
      0
    )
  );
}

function normalizeStatus(status) {
  const value = safeText(status, "under review")
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .trim();

  if (value.includes("shortlist") || value.includes("selected")) {
    return "Shortlisted";
  }

  if (value.includes("reject") || value.includes("declined")) {
    return "Rejected";
  }

  if (value.includes("interview")) {
    return "Interview";
  }

  if (value.includes("withdraw")) {
    return "Withdrawn";
  }

  if (value.includes("hire")) {
    return "Hired";
  }

  if (value.includes("pending")) {
    return "Pending";
  }

  if (
    value.includes("review") ||
    value.includes("submitted") ||
    value.includes("applied")
  ) {
    return "Under Review";
  }

  return "Under Review";
}

function normalizeDashboardResponse(responseData) {
  const root =
    responseData?.dashboard ??
    responseData?.data?.dashboard ??
    responseData?.data ??
    responseData;

  if (!root || typeof root !== "object" || Array.isArray(root)) {
    throw new Error("The server returned an invalid dashboard response.");
  }

  const rawUser = root.user ?? root.profile ?? {};
  const rawStats = root.stats ?? root.statistics ?? {};

  const applications = Array.isArray(root.recent_applications)
    ? root.recent_applications
    : Array.isArray(root.applications)
      ? root.applications
      : [];

  const jobs = Array.isArray(root.recommended_jobs)
    ? root.recommended_jobs
    : Array.isArray(root.jobs)
      ? root.jobs
      : [];

  return {
    user: {
      ...EMPTY_DASHBOARD.user,
      ...(rawUser && typeof rawUser === "object" ? rawUser : {}),
    },

    stats: {
      ...EMPTY_DASHBOARD.stats,
      ...(rawStats && typeof rawStats === "object" ? rawStats : {}),
    },

    profile_completion: safeNumber(
      root.profile_completion ??
        root.profileCompletion ??
        rawUser.profile_completion,
      0
    ),

    recent_applications: applications,
    recommended_jobs: jobs,
  };
}

async function parseErrorResponse(response) {
  let message = `Request failed with status ${response.status}.`;

  try {
    const data = await response.json();

    if (typeof data.detail === "string") {
      message = data.detail;
    } else if (typeof data.message === "string") {
      message = data.message;
    } else if (typeof data.error === "string") {
      message = data.error;
    } else if (data.errors && typeof data.errors === "object") {
      message = Object.values(data.errors)
        .flat()
        .filter((item) => typeof item === "string")
        .join(" ");
    }
  } catch {
    // Keep the default error if the response is not JSON.
  }

  if (response.status === 401) {
    return "Your session has expired. Please log in again.";
  }

  if (response.status === 403) {
    return "You do not have permission to access this dashboard.";
  }

  if (response.status === 404) {
    return "Dashboard API endpoint not found. Please check your backend URL.";
  }

  return message;
}

/* =========================================================
   MAIN DASHBOARD COMPONENT
========================================================= */

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadDashboard = useCallback(async (signal, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const token = getToken();

      const headers = {
        Accept: "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${API_BASE_URL}/job-seeker/dashboard/`,
        {
          method: "GET",
          headers,
          signal,
        }
      );

      if (!response.ok) {
        const message = await parseErrorResponse(response);

        if (response.status === 401) {
          throw Object.assign(new Error(message), {
            status: 401,
          });
        }

        throw new Error(message);
      }

      const data = await response.json();
      const normalized = normalizeDashboardResponse(data);

      if (signal?.aborted) return;

      setDashboard(normalized);
      setLastUpdated(new Date());
    } catch (err) {
      if (err?.name === "AbortError") return;

      console.error("Dashboard API error:", err);

      if (signal?.aborted) return;

      setError(
        err?.message ||
          "Unable to load dashboard. Please try again."
      );

      if (err?.status === 401) {
        // Do not automatically remove credentials here.
        // Your authentication system can handle logout.
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadDashboard(controller.signal);

    return () => controller.abort();
  }, [loadDashboard]);

  const handleRefresh = () => {
    if (refreshing) return;

    const controller = new AbortController();

    loadDashboard(controller.signal, true);
  };

  const navigateTo = (path) => {
    navigate(path);
  };

  const handleApplicationClick = (application) => {
    const id = getApplicationId(application);

    if (id === undefined || id === null || id === "") {
      setError("This application does not have a valid ID.");
      return;
    }

    navigate(
      `/job-seeker/application-details/${encodeURIComponent(id)}`
    );
  };

  const handleJobClick = (job) => {
    const id = getJobId(job);

    if (id === undefined || id === null || id === "") {
      navigateTo(ROUTES.findJobs);
      return;
    }

    navigate(
      `/job-seeker/job-details/${encodeURIComponent(id)}`
    );
  };

  const storedUser = getStoredUser();

  const user = {
    ...storedUser,
    ...dashboard.user,
  };

  const fullName = safeText(
    `${user.first_name || user.firstName || ""} ${
      user.last_name || user.lastName || ""
    }`.trim() ||
      user.name ||
      user.username,
    "Job Seeker"
  );

  const firstName = fullName.split(/\s+/)[0];

  const stats = dashboard.stats || {};

  const recommendedJobsCount = Math.max(
    0,
    safeNumber(
      getFirstDefined(
        stats.recommended_jobs,
        stats.recommendedJobs,
        stats.recommended_jobs_count
      ),
      dashboard.recommended_jobs.length
    )
  );

  const applicationsCount = Math.max(
    0,
    safeNumber(
      getFirstDefined(
        stats.applications,
        stats.total_applications,
        stats.totalApplications,
        stats.applications_count
      ),
      0
    )
  );

  const resumeScore = percentage(
    getFirstDefined(
      stats.resume_score,
      stats.resumeScore,
      stats.resume_strength_score,
      0
    )
  );

  const aiMatchScore = percentage(
    getFirstDefined(
      stats.ai_match_score,
      stats.aiMatchScore,
      stats.average_match_score,
      0
    )
  );

  const profileCompletion = percentage(
    dashboard.profile_completion
  );

  const applications = dashboard.recent_applications;
  const jobs = dashboard.recommended_jobs;

  if (loading) {
    return (
      <div className="jd-page">
        <style>{styles}</style>

        <div className="jd-loading" role="status" aria-live="polite">
          <div className="jd-loading-logo">
            <BriefcaseBusiness size={28} />
          </div>

          <Loader2 className="jd-spin" size={28} />

          <h2>Loading Dashboard</h2>

          <p>Please wait while we load your information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="jd-page">
      <style>{styles}</style>

      <div className="jd-container">
        {/* PAGE HEADER */}

        <header className="jd-header">
          <div className="jd-heading">
            <span className="jd-eyebrow">
              JOB SEEKER WORKSPACE
            </span>

            <h1>Welcome back, {firstName}</h1>

            <p>
              Manage your applications, improve your resume,
              and discover opportunities that match your skills.
            </p>

            {lastUpdated && (
              <span className="jd-updated">
                <Clock3 size={13} />
                Last updated: {lastUpdated.toLocaleTimeString("en-IN")}
              </span>
            )}
          </div>

          <div className="jd-header-actions">
            <button
              type="button"
              className="jd-button jd-button-light"
              onClick={() => navigateTo(ROUTES.notifications)}
              aria-label="Open notifications"
            >
              <Bell size={16} />
              Notifications
            </button>

            <button
              type="button"
              className="jd-button jd-button-dark"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? (
                <Loader2 className="jd-spin" size={16} />
              ) : (
                <RefreshCw size={16} />
              )}

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="jd-alert" role="alert">
            <AlertCircle size={19} />

            <span>{error}</span>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="jd-alert-retry"
            >
              <RotateCcw size={14} />
              Retry
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section className="jd-stats" aria-label="Dashboard statistics">
          <StatCard
            icon={<BriefcaseBusiness size={21} />}
            tag="OPPORTUNITIES"
            value={recommendedJobsCount}
            label="Recommended Jobs"
            action="Explore jobs"
            onClick={() => navigateTo(ROUTES.findJobs)}
          />

          <StatCard
            icon={<Send size={21} />}
            tag="APPLICATIONS"
            value={applicationsCount}
            label="Total Applications"
            action="Track applications"
            onClick={() => navigateTo(ROUTES.applications)}
          />

          <StatCard
            icon={<FileText size={21} />}
            tag="RESUME"
            value={`${resumeScore}%`}
            label="Resume Score"
            action="Improve resume"
            onClick={() => navigateTo(ROUTES.resume)}
          />

          <StatCard
            icon={<BrainCircuit size={21} />}
            tag="AI MATCH"
            value={`${aiMatchScore}%`}
            label="AI Match Score"
            action="View recommendations"
            onClick={() => navigateTo(ROUTES.recommendations)}
          />
        </section>

        {/* MAIN LAYOUT */}

        <div className="jd-layout">
          <main className="jd-main">
            {/* PROFILE COMPLETION */}

            <section className="jd-card">
              <div className="jd-card-heading">
                <div>
                  <h2>Profile Completion</h2>

                  <p>
                    Keep your profile up to date to improve your
                    job recommendations.
                  </p>
                </div>

                <span className="jd-completion-number">
                  {profileCompletion}%
                </span>
              </div>

              <div
                className="jd-progress"
                role="progressbar"
                aria-label="Profile completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={profileCompletion}
              >
                <div
                  className="jd-progress-fill"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>

              <div className="jd-completion-footer">
                <span>
                  {profileCompletion === 100
                    ? "Your profile is complete."
                    : profileCompletion >= 75
                      ? "Almost there! Complete the remaining details."
                      : "Add your skills, education and experience."}
                </span>

                <button
                  type="button"
                  className="jd-text-button"
                  onClick={() => navigateTo(ROUTES.profile)}
                >
                  Edit Profile <ArrowRight size={15} />
                </button>
              </div>
            </section>

            {/* QUICK ACTIONS */}

            <section className="jd-card">
              <CardHeading
                title="Quick Actions"
                description="Everything you need for your job search."
              />

              <div className="jd-quick-grid">
                <QuickAction
                  icon={<Search size={19} />}
                  title="Find Jobs"
                  description="Explore open positions"
                  onClick={() => navigateTo(ROUTES.findJobs)}
                />

                <QuickAction
                  icon={<FileText size={19} />}
                  title="My Resume"
                  description="Upload and update your resume"
                  onClick={() => navigateTo(ROUTES.resume)}
                />

                <QuickAction
                  icon={<Send size={19} />}
                  title="Applications"
                  description="Check application status"
                  onClick={() => navigateTo(ROUTES.applications)}
                />

                <QuickAction
                  icon={<Sparkles size={19} />}
                  title="AI Recommendations"
                  description="Discover relevant opportunities"
                  onClick={() => navigateTo(ROUTES.recommendations)}
                />

                <QuickAction
                  icon={<UserRoundCheck size={19} />}
                  title="My Profile"
                  description="Manage personal information"
                  onClick={() => navigateTo(ROUTES.profile)}
                />

                <QuickAction
                  icon={<Bell size={19} />}
                  title="Notifications"
                  description="Review recent updates"
                  onClick={() => navigateTo(ROUTES.notifications)}
                />
              </div>
            </section>

            {/* RECENT APPLICATIONS */}

            <section className="jd-card">
              <CardHeading
                title="Recent Applications"
                description="A summary of your latest applications."
                action={
                  <button
                    type="button"
                    className="jd-text-button"
                    onClick={() => navigateTo(ROUTES.applications)}
                  >
                    View All <ArrowRight size={14} />
                  </button>
                }
              />

              {applications.length === 0 ? (
                <EmptyState
                  icon={<Send size={28} />}
                  title="No applications yet"
                  description="Find a suitable position and submit your first application."
                  action="Find Jobs"
                  onClick={() => navigateTo(ROUTES.findJobs)}
                />
              ) : (
                <div className="jd-applications">
                  {applications.slice(0, 5).map((application, index) => {
                    const status = normalizeStatus(application.status);

                    return (
                      <button
                        type="button"
                        className="jd-application"
                        key={
                          getApplicationId(application) ??
                          `application-${index}`
                        }
                        onClick={() =>
                          handleApplicationClick(application)
                        }
                      >
                        <div className="jd-company-icon">
                          <Building2 size={19} />
                        </div>

                        <div className="jd-application-info">
                          <strong>{getJobTitle(application)}</strong>

                          <span>{getCompanyName(application)}</span>

                          <small>
                            <MapPin size={12} />
                            {getLocation(application)}
                          </small>
                        </div>

                        <div className="jd-application-meta">
                          <span
                            className={`jd-status jd-status-${status
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >
                            {status}
                          </span>

                          <small>
                            {formatDate(
                              application.applied_at ||
                                application.created_at ||
                                application.created
                            )}
                          </small>
                        </div>

                        <ArrowRight
                          size={16}
                          className="jd-row-arrow"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </main>

          {/* SIDEBAR */}

          <aside className="jd-sidebar">
            {/* PROFILE SUMMARY */}

            <section className="jd-card jd-profile">
              <div className="jd-avatar">
                <UserRound size={30} />
              </div>

              <span className="jd-profile-label">YOUR PROFILE</span>

              <h2>{fullName}</h2>

              <p>
                {safeText(user.email, "Add your email to your profile")}
              </p>

              <button
                type="button"
                className="jd-button jd-button-light jd-profile-button"
                onClick={() => navigateTo(ROUTES.profile)}
              >
                <UserRound size={15} />
                View Profile
                <ArrowRight size={14} />
              </button>

              <div className="jd-profile-divider" />

              <div className="jd-profile-detail">
                <ShieldCheck size={16} />
                <span>Profile completion</span>
                <strong>{profileCompletion}%</strong>
              </div>
            </section>

            {/* AI SCORE */}

            <section className="jd-ai-card">
              <div className="jd-ai-heading">
                <div className="jd-ai-icon">
                  <BrainCircuit size={21} />
                </div>

                <span>AI RESUME ANALYSIS</span>
              </div>

              <h2>{aiMatchScore}%</h2>

              <p>
                Your current AI match score, based on the data
                provided by your backend.
              </p>

              <div
                className="jd-ai-progress"
                role="progressbar"
                aria-label="AI match score"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={aiMatchScore}
              >
                <div style={{ width: `${aiMatchScore}%` }} />
              </div>

              <button
                type="button"
                onClick={() => navigateTo(ROUTES.recommendations)}
              >
                Explore AI Matches
                <ArrowRight size={15} />
              </button>
            </section>

            {/* RECOMMENDED JOBS */}

            <section className="jd-card">
              <CardHeading
                title="Recommended Jobs"
                description="Jobs matching your profile."
                action={
                  <button
                    type="button"
                    className="jd-icon-button"
                    aria-label="View all recommendations"
                    onClick={() =>
                      navigateTo(ROUTES.recommendations)
                    }
                  >
                    <ArrowRight size={16} />
                  </button>
                }
              />

              {jobs.length === 0 ? (
                <div className="jd-mini-empty">
                  <BriefcaseBusiness size={25} />

                  <p>No recommendations available yet.</p>

                  <button
                    type="button"
                    onClick={() => navigateTo(ROUTES.findJobs)}
                  >
                    Search Jobs
                  </button>
                </div>
              ) : (
                <div className="jd-jobs">
                  {jobs.slice(0, 4).map((job, index) => (
                    <button
                      type="button"
                      className="jd-job"
                      key={getJobId(job) ?? `job-${index}`}
                      onClick={() => handleJobClick(job)}
                    >
                      <div className="jd-job-icon">
                        <BriefcaseBusiness size={17} />
                      </div>

                      <div className="jd-job-info">
                        <strong>{getJobTitle(job)}</strong>

                        <span>{getCompanyName(job)}</span>

                        <small>
                          <MapPin size={11} />
                          {getLocation(job)}
                        </small>
                      </div>

                      <span className="jd-match">
                        <Sparkles size={12} />
                        {getMatchScore(job)}%
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="jd-full-link"
                onClick={() => navigateTo(ROUTES.recommendations)}
              >
                View All Recommendations
                <ArrowRight size={14} />
              </button>
            </section>

            {/* PROFILE TIP */}

            <section className="jd-card jd-tip">
              <div className="jd-tip-icon">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <h3>Improve Your Profile</h3>

                <p>
                  Keep your skills, education and experience updated
                  to help recruiters understand your qualifications.
                </p>

                <button
                  type="button"
                  onClick={() => navigateTo(ROUTES.profile)}
                >
                  Update Profile <ArrowRight size={13} />
                </button>
              </div>
            </section>
          </aside>
        </div>

        {/* FOOTER */}

        <footer className="jd-footer">
          <span>
            <CircleUserRound size={14} />
            AI-Powered Resume Screening &amp; Job Portal
          </span>

          <span>
            <TrendingUp size={14} />
            Your next opportunity starts here.
          </span>
        </footer>
      </div>
    </div>
  );
}

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

function StatCard({ icon, tag, value, label, action, onClick }) {
  return (
    <article className="jd-stat-card">
      <div className="jd-stat-top">
        <div className="jd-stat-icon">{icon}</div>

        <span className="jd-stat-tag">{tag}</span>
      </div>

      <strong className="jd-stat-value">{value}</strong>

      <span className="jd-stat-label">{label}</span>

      <button
        type="button"
        className="jd-stat-link"
        onClick={onClick}
      >
        {action}
        <ArrowRight size={14} />
      </button>
    </article>
  );
}

function CardHeading({ title, description, action }) {
  return (
    <div className="jd-card-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      {action || null}
    </div>
  );
}

function QuickAction({ icon, title, description, onClick }) {
  return (
    <button
      type="button"
      className="jd-quick-action"
      onClick={onClick}
    >
      <div className="jd-quick-icon">{icon}</div>

      <div className="jd-quick-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      <ArrowRight size={15} />
    </button>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
  onClick,
}) {
  return (
    <div className="jd-empty">
      <div className="jd-empty-icon">{icon}</div>

      <h3>{title}</h3>

      <p>{description}</p>

      <button
        type="button"
        className="jd-button jd-button-dark"
        onClick={onClick}
      >
        {action}
      </button>
    </div>
  );
}

/* =========================================================
   RESPONSIVE BLACK & WHITE DESIGN
========================================================= */

const styles = `
  .jd-page {
    min-height: 100vh;
    padding: 28px;
    background: #f7f7f7;
    color: #171717;
    font-family: Inter, -apple-system, BlinkMacSystemFont,
      "Segoe UI", Roboto, Arial, sans-serif;
  }

  .jd-page *,
  .jd-page *::before,
  .jd-page *::after {
    box-sizing: border-box;
  }

  .jd-page button {
    font-family: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .jd-page button:disabled {
    cursor: not-allowed;
    opacity: .6;
  }

  .jd-page button:focus-visible {
    outline: 2px solid #111;
    outline-offset: 3px;
  }

  .jd-container {
    width: 100%;
    max-width: 1320px;
    margin: 0 auto;
  }

  .jd-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 25px;
  }

  .jd-heading {
    min-width: 0;
  }

  .jd-eyebrow {
    display: block;
    margin-bottom: 9px;
    color: #777;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.5px;
  }

  .jd-heading h1 {
    margin: 0;
    font-size: clamp(25px, 3vw, 34px);
    line-height: 1.2;
    font-weight: 800;
    letter-spacing: -1px;
    overflow-wrap: anywhere;
  }

  .jd-heading > p {
    max-width: 650px;
    margin: 9px 0 0;
    color: #777;
    font-size: 13px;
    line-height: 1.7;
  }

  .jd-updated {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 10px;
    color: #858585;
    font-size: 10px;
  }

  .jd-header-actions {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 9px;
  }

  .jd-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 41px;
    padding: 10px 14px;
    border: 1px solid #ddd;
    border-radius: 9px;
    font-size: 12px;
    font-weight: 700;
    transition: background .2s, border-color .2s;
  }

  .jd-button-dark {
    border-color: #111;
    background: #111;
    color: #fff;
  }

  .jd-button-dark:hover:not(:disabled) {
    border-color: #333;
    background: #333;
  }

  .jd-button-light {
    background: #fff;
    color: #111;
  }

  .jd-button-light:hover:not(:disabled) {
    border-color: #aaa;
    background: #f4f4f4;
  }

  .jd-alert {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
    padding: 13px 15px;
    border: 1px solid #ddd;
    border-radius: 10px;
    background: #fff;
    color: #444;
    font-size: 12px;
    line-height: 1.6;
  }

  .jd-alert > svg {
    flex-shrink: 0;
  }

  .jd-alert > span {
    flex: 1;
    overflow-wrap: anywhere;
  }

  .jd-alert-retry {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 7px 9px;
    border: 1px solid #ddd;
    border-radius: 7px;
    background: #fff;
    color: #111;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }

  .jd-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 15px;
    margin-bottom: 20px;
  }

  .jd-stat-card {
    min-width: 0;
    padding: 20px;
    border: 1px solid #e3e3e3;
    border-radius: 13px;
    background: #fff;
    transition: transform .2s, border-color .2s;
  }

  .jd-stat-card:hover {
    transform: translateY(-2px);
    border-color: #bbb;
  }

  .jd-stat-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 17px;
  }

  .jd-stat-icon {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #f0f0f0;
  }

  .jd-stat-tag {
    padding: 5px 7px;
    border-radius: 20px;
    background: #f3f3f3;
    color: #666;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: .4px;
  }

  .jd-stat-value {
    display: block;
    margin-bottom: 7px;
    font-size: clamp(25px, 2.4vw, 32px);
    line-height: 1.2;
    font-weight: 800;
    letter-spacing: -.6px;
    overflow-wrap: anywhere;
  }

  .jd-stat-label {
    display: block;
    min-height: 18px;
    margin-bottom: 15px;
    color: #777;
    font-size: 12px;
  }

  .jd-stat-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #111;
    font-size: 11px;
    font-weight: 750;
    text-align: left;
  }

  .jd-stat-link:hover,
  .jd-text-button:hover {
    text-decoration: underline;
  }

  .jd-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(280px, .85fr);
    align-items: start;
    gap: 20px;
  }

  .jd-main,
  .jd-sidebar {
    min-width: 0;
  }

  .jd-card {
    min-width: 0;
    margin-bottom: 20px;
    padding: 21px;
    border: 1px solid #e3e3e3;
    border-radius: 13px;
    background: #fff;
  }

  .jd-card-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 19px;
  }

  .jd-card-heading h2 {
    margin: 0 0 6px;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -.2px;
  }

  .jd-card-heading p {
    margin: 0;
    color: #858585;
    font-size: 11px;
    line-height: 1.7;
  }

  .jd-completion-number {
    font-size: 24px;
    font-weight: 800;
    white-space: nowrap;
  }

  .jd-progress {
    height: 8px;
    overflow: hidden;
    border-radius: 20px;
    background: #eaeaea;
  }

  .jd-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: #111;
    transition: width .35s ease;
  }

  .jd-completion-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 13px;
  }

  .jd-completion-footer > span {
    color: #888;
    font-size: 10px;
    line-height: 1.7;
  }

  .jd-text-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 4px 0;
    border: 0;
    background: transparent;
    color: #111;
    font-size: 11px;
    font-weight: 750;
    white-space: nowrap;
  }

  .jd-quick-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .jd-quick-action {
    display: grid;
    grid-template-columns: 38px minmax(0, 1fr) 15px;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: 73px;
    padding: 11px;
    border: 1px solid #e9e9e9;
    border-radius: 10px;
    background: #fff;
    color: #111;
    text-align: left;
    transition: background .2s, border-color .2s;
  }

  .jd-quick-action:hover {
    border-color: #bbb;
    background: #fafafa;
  }

  .jd-quick-icon {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 9px;
    background: #f0f0f0;
  }

  .jd-quick-copy {
    min-width: 0;
  }

  .jd-quick-copy strong {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    line-height: 1.4;
  }

  .jd-quick-copy span {
    display: block;
    color: #888;
    font-size: 10px;
    line-height: 1.5;
  }

  .jd-applications,
  .jd-jobs {
    display: flex;
    flex-direction: column;
  }

  .jd-application {
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr) auto 16px;
    align-items: center;
    gap: 11px;
    width: 100%;
    padding: 13px 3px;
    border: 0;
    border-top: 1px solid #eee;
    background: transparent;
    color: #111;
    text-align: left;
  }

  .jd-application:first-child,
  .jd-job:first-child {
    border-top: 0;
  }

  .jd-application:hover,
  .jd-job:hover {
    background: #fafafa;
  }

  .jd-company-icon,
  .jd-job-icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 9px;
    background: #f0f0f0;
  }

  .jd-company-icon {
    width: 40px;
    height: 40px;
  }

  .jd-application-info,
  .jd-job-info {
    min-width: 0;
  }

  .jd-application-info strong,
  .jd-job-info strong {
    display: block;
    margin-bottom: 5px;
    overflow: hidden;
    font-size: 12px;
    font-weight: 750;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .jd-application-info > span,
  .jd-job-info > span {
    display: block;
    margin-bottom: 5px;
    overflow: hidden;
    color: #777;
    font-size: 10px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .jd-application-info small,
  .jd-job-info small {
    display: flex;
    align-items: center;
    gap: 4px;
    overflow: hidden;
    color: #929292;
    font-size: 9px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .jd-application-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 7px;
  }

  .jd-application-meta > small {
    color: #999;
    font-size: 9px;
    white-space: nowrap;
  }

  .jd-status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 8px;
    border-radius: 20px;
    background: #eee;
    color: #555;
    font-size: 9px;
    font-weight: 800;
    white-space: nowrap;
  }

  .jd-status-shortlisted,
  .jd-status-hired {
    background: #111;
    color: #fff;
  }

  .jd-status-interview {
    background: #dedede;
    color: #111;
  }

  .jd-status-rejected,
  .jd-status-withdrawn {
    background: #f1f1f1;
    color: #777;
  }

  .jd-row-arrow {
    color: #999;
  }

  .jd-empty {
    padding: 29px 15px;
    border: 1px dashed #ddd;
    border-radius: 10px;
    color: #888;
    text-align: center;
  }

  .jd-empty-icon {
    margin-bottom: 10px;
  }

  .jd-empty h3 {
    margin: 0 0 7px;
    color: #222;
    font-size: 14px;
  }

  .jd-empty p {
    margin: 0 0 16px;
    font-size: 11px;
    line-height: 1.7;
  }

  .jd-profile {
    text-align: center;
  }

  .jd-avatar {
    display: grid;
    place-items: center;
    width: 65px;
    height: 65px;
    margin: 2px auto 13px;
    border: 1px solid #e7e7e7;
    border-radius: 50%;
    background: #f0f0f0;
  }

  .jd-profile-label {
    color: #888;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .jd-profile h2 {
    margin: 8px 0 6px;
    font-size: 17px;
    font-weight: 800;
    overflow-wrap: anywhere;
  }

  .jd-profile > p {
    margin: 0 0 16px;
    color: #888;
    font-size: 11px;
    overflow-wrap: anywhere;
  }

  .jd-profile-button {
    width: 100%;
  }

  .jd-profile-divider {
    height: 1px;
    margin: 18px 0 14px;
    background: #eee;
  }

  .jd-profile-detail {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #777;
    font-size: 11px;
    text-align: left;
  }

  .jd-profile-detail span {
    flex: 1;
  }

  .jd-profile-detail strong {
    color: #111;
  }

  .jd-ai-card {
    margin-bottom: 20px;
    padding: 21px;
    border: 1px solid #111;
    border-radius: 13px;
    background: #111;
    color: #fff;
  }

  .jd-ai-heading {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 15px;
  }

  .jd-ai-icon {
    display: grid;
    place-items: center;
    width: 37px;
    height: 37px;
    border-radius: 9px;
    background: #fff;
    color: #111;
  }

  .jd-ai-heading > span {
    color: #bbb;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .jd-ai-card h2 {
    margin: 0 0 7px;
    font-size: 32px;
    font-weight: 800;
  }

  .jd-ai-card > p {
    margin: 0 0 16px;
    color: #bbb;
    font-size: 11px;
    line-height: 1.8;
  }

  .jd-ai-progress {
    height: 6px;
    margin-bottom: 16px;
    overflow: hidden;
    border-radius: 20px;
    background: #393939;
  }

  .jd-ai-progress > div {
    height: 100%;
    border-radius: inherit;
    background: #fff;
    transition: width .35s ease;
  }

  .jd-ai-card > button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    width: 100%;
    padding: 11px;
    border: 1px solid #fff;
    border-radius: 8px;
    background: #fff;
    color: #111;
    font-size: 11px;
    font-weight: 800;
  }

  .jd-ai-card > button:hover {
    background: #eaeaea;
  }

  .jd-icon-button {
    display: grid;
    place-items: center;
    width: 33px;
    height: 33px;
    border: 0;
    border-radius: 8px;
    background: #f0f0f0;
    color: #111;
  }

  .jd-icon-button:hover {
    background: #e5e5e5;
  }

  .jd-job {
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) auto;
    align-items: center;
    gap: 9px;
    width: 100%;
    padding: 12px 0;
    border: 0;
    border-top: 1px solid #eee;
    background: transparent;
    color: #111;
    text-align: left;
  }

  .jd-job-icon {
    width: 36px;
    height: 36px;
  }

  .jd-job-info strong {
    font-size: 11px;
  }

  .jd-job-info > span {
    font-size: 9px;
  }

  .jd-job-info small {
    font-size: 8px;
  }

  .jd-match {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 5px 6px;
    border-radius: 20px;
    background: #eee;
    color: #111;
    font-size: 9px;
    font-weight: 800;
    white-space: nowrap;
  }

  .jd-full-link {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    margin-top: 10px;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: #fff;
    color: #111;
    font-size: 10px;
    font-weight: 800;
  }

  .jd-full-link:hover {
    border-color: #111;
  }

  .jd-mini-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 21px 12px;
    border: 1px dashed #ddd;
    border-radius: 9px;
    color: #888;
    text-align: center;
  }

  .jd-mini-empty p {
    margin: 0;
    font-size: 11px;
    line-height: 1.6;
  }

  .jd-mini-empty button {
    padding: 8px 11px;
    border: 1px solid #ddd;
    border-radius: 7px;
    background: #fff;
    color: #111;
    font-size: 10px;
    font-weight: 750;
  }

  .jd-mini-empty button:hover {
    border-color: #111;
  }

  .jd-tip {
    display: flex;
    align-items: flex-start;
    gap: 11px;
  }

  .jd-tip-icon {
    display: grid;
    place-items: center;
    flex: 0 0 36px;
    width: 36px;
    height: 36px;
    border-radius: 9px;
    background: #eee;
  }

  .jd-tip h3 {
    margin: 0 0 7px;
    font-size: 12px;
    font-weight: 800;
  }

  .jd-tip p {
    margin: 0;
    color: #777;
    font-size: 10px;
    line-height: 1.8;
  }

  .jd-tip button {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 11px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #111;
    font-size: 10px;
    font-weight: 800;
  }

  .jd-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 3px 2px 0;
    color: #888;
    font-size: 10px;
  }

  .jd-footer span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .jd-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 70vh;
    padding: 24px;
    text-align: center;
  }

  .jd-loading-logo {
    display: grid;
    place-items: center;
    width: 55px;
    height: 55px;
    margin-bottom: 20px;
    border-radius: 14px;
    background: #111;
    color: #fff;
  }

  .jd-loading h2 {
    margin: 16px 0 7px;
    font-size: 18px;
  }

  .jd-loading p {
    margin: 0;
    color: #888;
    font-size: 12px;
    line-height: 1.7;
  }

  .jd-spin {
    animation: jd-spin 1s linear infinite;
  }

  @keyframes jd-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 1050px) {
    .jd-stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .jd-layout {
      grid-template-columns: minmax(0, 1fr);
    }

    .jd-sidebar {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
      gap: 0 15px;
    }

    .jd-sidebar .jd-tip {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 700px) {
    .jd-page {
      padding: 17px;
    }

    .jd-header {
      align-items: flex-start;
      flex-direction: column;
      gap: 17px;
    }

    .jd-header-actions {
      flex-wrap: wrap;
    }

    .jd-quick-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .jd-sidebar {
      grid-template-columns: minmax(0, 1fr);
    }

    .jd-sidebar .jd-tip {
      grid-column: auto;
    }

    .jd-footer {
      align-items: flex-start;
      flex-direction: column;
      padding-bottom: 10px;
    }
  }

  @media (max-width: 480px) {
    .jd-page {
      padding: 11px;
    }

    .jd-heading h1 {
      font-size: 25px;
    }

    .jd-stats {
      gap: 9px;
    }

    .jd-stat-card {
      padding: 14px;
    }

    .jd-stat-value {
      font-size: 24px;
    }

    .jd-stat-tag {
      font-size: 8px;
    }

    .jd-stat-label {
      min-height: 30px;
      line-height: 1.5;
    }

    .jd-card,
    .jd-ai-card {
      padding: 15px;
      border-radius: 11px;
    }

    .jd-application {
      grid-template-columns: 36px minmax(0, 1fr) 15px;
      gap: 9px;
    }

    .jd-company-icon {
      width: 36px;
      height: 36px;
    }

    .jd-application-meta {
      display: none;
    }

    .jd-completion-footer {
      align-items: flex-start;
      flex-direction: column;
    }

    .jd-card-heading h2 {
      font-size: 15px;
    }

    .jd-alert {
      align-items: flex-start;
      flex-wrap: wrap;
    }

    .jd-alert-retry {
      margin-left: 28px;
    }

    .jd-header-actions {
      width: 100%;
    }

    .jd-header-actions .jd-button {
      flex: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .jd-page *,
    .jd-page *::before,
    .jd-page *::after {
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: .01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
