import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Users,
  UserRound,
  XCircle,
} from "lucide-react";
import { API_BASE_URL } from "../../api/axios";

const RecruiterDashboard = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    applications: 0,
    shortlisted: 0,
    pending: 0,
    hired: 0,
  });

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("access_token");

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const normalizeList = (data, keys = []) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    for (const key of keys) {
      if (Array.isArray(data?.[key])) {
        return data[key];
      }
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  const normalizeJob = (job, index) => {
    const statusValue =
      job?.status ||
      job?.job_status ||
      (job?.is_active === false ? "Closed" : "Active");

    return {
      id: job?.id || job?._id || job?.job_id || `job-${index}`,
      title:
        job?.title ||
        job?.job_title ||
        job?.name ||
        "Untitled Position",
      location:
        job?.location ||
        job?.city ||
        job?.job_location ||
        "Location not specified",
      type:
        job?.job_type ||
        job?.employment_type ||
        job?.type ||
        "Full Time",
      status:
        String(statusValue).charAt(0).toUpperCase() +
        String(statusValue).slice(1).toLowerCase(),
      applications:
        Number(
          job?.applications_count ??
            job?.application_count ??
            job?.total_applications ??
            job?.applicants_count ??
            0
        ) || 0,
      createdAt:
        job?.created_at ||
        job?.posted_at ||
        job?.date_posted ||
        job?.createdAt ||
        null,
      deadline:
        job?.deadline ||
        job?.application_deadline ||
        job?.closing_date ||
        null,
    };
  };

  const normalizeApplication = (application, index) => {
    const candidate =
      application?.candidate ||
      application?.job_seeker ||
      application?.user ||
      {};

    const job = application?.job || application?.job_details || {};

    return {
      id:
        application?.id ||
        application?._id ||
        application?.application_id ||
        `application-${index}`,

      candidateName:
        application?.candidate_name ||
        application?.applicant_name ||
        application?.name ||
        candidate?.name ||
        [candidate?.first_name, candidate?.last_name]
          .filter(Boolean)
          .join(" ") ||
        "Candidate",

      candidateEmail:
        application?.candidate_email ||
        application?.applicant_email ||
        application?.email ||
        candidate?.email ||
        "",

      jobTitle:
        application?.job_title ||
        job?.title ||
        job?.job_title ||
        "Job Position",

      status:
        application?.status ||
        application?.application_status ||
        "Pending",

      score:
        application?.match_score ??
        application?.ai_match_score ??
        application?.score ??
        null,

      date:
        application?.created_at ||
        application?.applied_at ||
        application?.application_date ||
        null,
    };
  };

  const fetchFirstSuccessful = async (endpoints, options = {}) => {
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE_URL.replace(/\/api$/, "")}${endpoint}`,
          {
          method: options.method || "GET",
          headers: getHeaders(),
          }
        );

        if (!response.ok) {
          lastError = new Error(`Request failed: ${response.status}`);
          continue;
        }

        const contentType = response.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
          return await response.json();
        }

        return null;
      } catch (err) {
        lastError = err;
      }
    }

    throw (
      lastError ||
      new Error("Unable to connect to the backend server.")
    );
  };

  const fetchDashboardData = async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [jobsResult, applicationsResult] = await Promise.allSettled([
        fetchFirstSuccessful([
          "/api/recruiters/jobs/",
          "/api/recruiter/jobs/",
          "/api/jobs/",
        ]),
        fetchFirstSuccessful([
          "/api/applications/recruiter/",
        ]),
      ]);

      let jobsData = [];
      let applicationsData = [];

      if (jobsResult.status === "fulfilled") {
        jobsData = normalizeList(jobsResult.value, [
          "jobs",
          "job_list",
        ]);
      }

      if (applicationsResult.status === "fulfilled") {
        applicationsData = normalizeList(applicationsResult.value, [
          "applications",
          "application_list",
        ]);
      }

      const normalizedJobs = jobsData
        .map(normalizeJob)
        .sort((a, b) => {
          const dateA = a.createdAt
            ? new Date(a.createdAt).getTime()
            : 0;

          const dateB = b.createdAt
            ? new Date(b.createdAt).getTime()
            : 0;

          return dateB - dateA;
        });

      const normalizedApplications = applicationsData
        .map(normalizeApplication)
        .sort((a, b) => {
          const dateA = a.date ? new Date(a.date).getTime() : 0;
          const dateB = b.date ? new Date(b.date).getTime() : 0;

          return dateB - dateA;
        });

      setJobs(normalizedJobs);
      setApplications(normalizedApplications);

      const activeJobs = normalizedJobs.filter(
        (job) => job.status.toLowerCase() === "active"
      ).length;

      const shortlisted = normalizedApplications.filter((application) =>
        ["shortlisted", "shortlist"].includes(
          String(application.status).toLowerCase()
        )
      ).length;

      const pending = normalizedApplications.filter((application) =>
        ["pending", "under review", "review"].includes(
          String(application.status).toLowerCase()
        )
      ).length;

      const hired = normalizedApplications.filter((application) =>
        ["hired", "selected"].includes(
          String(application.status).toLowerCase()
        )
      ).length;

      setStats({
        totalJobs: normalizedJobs.length,
        activeJobs,
        applications: normalizedApplications.length,
        shortlisted,
        pending,
        hired,
      });

      if (
        jobsResult.status === "rejected" &&
        applicationsResult.status === "rejected"
      ) {
        throw new Error(
          "Unable to load dashboard data from the backend."
        );
      }
    } catch (err) {
      setError(
        err?.message ||
          "Unable to load recruiter dashboard. Please check the backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const recentJobs = useMemo(() => jobs.slice(0, 5), [jobs]);

  const recentApplications = useMemo(
    () => applications.slice(0, 5),
    [applications]
  );

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Recently";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Recently";
    }

    const now = new Date();
    const difference = now.getTime() - date.getTime();

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (difference < minute) {
      return "Just now";
    }

    if (difference < hour) {
      const minutes = Math.floor(difference / minute);

      return `${minutes} min${minutes !== 1 ? "s" : ""} ago`;
    }

    if (difference < day) {
      const hours = Math.floor(difference / hour);

      return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
    }

    if (difference < 7 * day) {
      const days = Math.floor(difference / day);

      return `${days} day${days !== 1 ? "s" : ""} ago`;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDeadline = (dateValue) => {
    if (!dateValue) {
      return "No deadline";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "No deadline";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const value = String(status).toLowerCase();

    if (["active", "shortlisted", "hired", "selected"].includes(value)) {
      return "status-success";
    }

    if (["pending", "under review", "review"].includes(value)) {
      return "status-warning";
    }

    if (
      ["closed", "rejected", "cancelled", "canceled"].includes(value)
    ) {
      return "status-danger";
    }

    return "status-neutral";
  };

  const getApplicationInitials = (name) => {
    if (!name) return "C";

    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return (
      parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  };

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const recruiterName =
    user?.first_name ||
    user?.name ||
    user?.username ||
    "Recruiter";

  return (
    <div className="recruiter-dashboard">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .recruiter-dashboard {
          width: 100%;
          min-height: 100%;
          color: #111827;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .dashboard-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .welcome-title {
          margin: 0;
          font-size: 27px;
          line-height: 1.25;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .welcome-text {
          margin: 7px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .refresh-button,
        .post-job-button {
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 0 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .refresh-button {
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #374151;
        }

        .refresh-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .post-job-button {
          border: 1px solid #111827;
          background: #111827;
          color: #ffffff;
          text-decoration: none;
        }

        .post-job-button:hover {
          background: #000000;
        }

        .refresh-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .spin {
          animation: dashboard-spin 0.8s linear infinite;
        }

        @keyframes dashboard-spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        .error-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 13px 15px;
          margin-bottom: 18px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #991b1b;
          font-size: 13px;
        }

        .retry-button {
          height: 33px;
          padding: 0 11px;
          border: 1px solid #fecaca;
          border-radius: 6px;
          background: #ffffff;
          color: #991b1b;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .stat-card {
          position: relative;
          min-height: 122px;
          padding: 18px;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
        }

        .stat-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .stat-label {
          color: #6b7280;
          font-size: 12px;
          font-weight: 500;
        }

        .stat-value {
          margin-top: 9px;
          color: #111827;
          font-size: 28px;
          line-height: 1;
          font-weight: 700;
        }

        .stat-description {
          margin-top: 9px;
          color: #9ca3af;
          font-size: 10px;
        }

        .stat-icon {
          width: 39px;
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .secondary-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .mini-stat {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 15px 17px;
          border: 1px solid #e5e7eb;
          border-radius: 9px;
          background: #ffffff;
        }

        .mini-stat-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .mini-stat-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: #f3f4f6;
          color: #4b5563;
        }

        .mini-stat-label {
          color: #6b7280;
          font-size: 11px;
        }

        .mini-stat-value {
          margin-top: 2px;
          color: #111827;
          font-size: 16px;
          font-weight: 700;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(330px, 0.75fr);
          gap: 20px;
          align-items: start;
        }

        .content-card {
          overflow: hidden;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 59px;
          padding: 0 18px;
          border-bottom: 1px solid #e5e7eb;
        }

        .card-title-area {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .card-header-icon {
          color: #4b5563;
        }

        .card-title {
          margin: 0;
          color: #111827;
          font-size: 14px;
          font-weight: 700;
        }

        .view-all-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #4b5563;
          font-size: 11px;
          font-weight: 600;
          text-decoration: none;
        }

        .view-all-link:hover {
          color: #111827;
        }

        .job-row {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px 18px;
          border-bottom: 1px solid #f0f1f3;
          transition: background 0.2s ease;
        }

        .job-row:last-child {
          border-bottom: 0;
        }

        .job-row:hover {
          background: #fafafa;
        }

        .job-icon {
          width: 39px;
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .job-content {
          min-width: 0;
          flex: 1;
        }

        .job-title {
          margin: 0;
          overflow: hidden;
          color: #111827;
          font-size: 13px;
          font-weight: 650;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .job-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 5px;
          color: #9ca3af;
          font-size: 10px;
        }

        .job-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .job-right {
          display: flex;
          align-items: flex-end;
          flex-direction: column;
          gap: 6px;
          flex-shrink: 0;
        }

        .application-count {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #6b7280;
          font-size: 10px;
          font-weight: 600;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 7px;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.25px;
        }

        .status-success {
          background: #f0fdf4;
          color: #166534;
        }

        .status-warning {
          background: #fefce8;
          color: #854d0e;
        }

        .status-danger {
          background: #fef2f2;
          color: #991b1b;
        }

        .status-neutral {
          background: #f3f4f6;
          color: #4b5563;
        }

        .application-row {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 13px 18px;
          border-bottom: 1px solid #f0f1f3;
        }

        .application-row:last-child {
          border-bottom: 0;
        }

        .candidate-avatar {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #f3f4f6;
          color: #374151;
          font-size: 11px;
          font-weight: 700;
        }

        .application-content {
          flex: 1;
          min-width: 0;
        }

        .candidate-name {
          margin: 0;
          overflow: hidden;
          color: #111827;
          font-size: 12px;
          font-weight: 650;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .application-job {
          margin-top: 3px;
          overflow: hidden;
          color: #9ca3af;
          font-size: 10px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .application-right {
          display: flex;
          align-items: flex-end;
          flex-direction: column;
          gap: 5px;
          flex-shrink: 0;
        }

        .application-score {
          color: #374151;
          font-size: 10px;
          font-weight: 700;
        }

        .application-date {
          color: #9ca3af;
          font-size: 9px;
        }

        .empty-state {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          min-height: 210px;
          padding: 30px 20px;
          text-align: center;
        }

        .empty-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          border-radius: 50%;
          background: #f3f4f6;
          color: #6b7280;
        }

        .empty-title {
          margin: 0;
          color: #374151;
          font-size: 13px;
          font-weight: 700;
        }

        .empty-text {
          max-width: 340px;
          margin: 6px 0 0;
          color: #9ca3af;
          font-size: 11px;
          line-height: 1.6;
        }

        .quick-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          padding: 16px;
        }

        .quick-action {
          display: flex;
          align-items: center;
          gap: 9px;
          min-height: 52px;
          padding: 10px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #ffffff;
          color: #374151;
          text-decoration: none;
          transition: 0.2s ease;
        }

        .quick-action:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .quick-action-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 6px;
          background: #f3f4f6;
          color: #374151;
        }

        .quick-action-text {
          min-width: 0;
        }

        .quick-action-title {
          color: #374151;
          font-size: 11px;
          font-weight: 650;
        }

        .quick-action-description {
          margin-top: 2px;
          color: #9ca3af;
          font-size: 9px;
        }

        .activity-card {
          margin-top: 20px;
        }

        .activity-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0;
        }

        .activity-item {
          padding: 17px 18px;
          border-right: 1px solid #e5e7eb;
        }

        .activity-item:last-child {
          border-right: 0;
        }

        .activity-label {
          color: #9ca3af;
          font-size: 10px;
        }

        .activity-value {
          margin-top: 5px;
          color: #111827;
          font-size: 18px;
          font-weight: 700;
        }

        @media (max-width: 1100px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 800px) {
          .secondary-stats {
            grid-template-columns: 1fr;
          }

          .dashboard-header {
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .refresh-button,
          .post-job-button {
            flex: 1;
          }
        }

        @media (max-width: 560px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .welcome-title {
            font-size: 23px;
          }

          .header-actions {
            flex-direction: column;
          }

          .refresh-button,
          .post-job-button {
            width: 100%;
          }

          .job-row {
            align-items: flex-start;
          }

          .job-right {
            align-items: flex-end;
          }

          .application-row {
            align-items: flex-start;
          }

          .quick-actions {
            grid-template-columns: 1fr;
          }

          .activity-summary {
            grid-template-columns: 1fr;
          }

          .activity-item {
            border-right: 0;
            border-bottom: 1px solid #e5e7eb;
          }

          .activity-item:last-child {
            border-bottom: 0;
          }
        }
      `}</style>

      <div className="dashboard-header">
        <div>
          <h1 className="welcome-title">
            Welcome back, {recruiterName}
          </h1>

          <p className="welcome-text">
            Manage your job postings, review applications, and find the right
            candidates for your company.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="refresh-button"
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? "spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <Link to="/recruiter/post-job" className="post-job-button">
            <Plus size={16} />
            Post a Job
          </Link>
        </div>
      </div>

      {error && (
        <div className="error-box">
          <span>{error}</span>

          <button
            type="button"
            className="retry-button"
            onClick={() => fetchDashboardData()}
          >
            Retry
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <div>
              <div className="stat-label">Total Jobs</div>

              <div className="stat-value">
                {loading ? "—" : stats.totalJobs}
              </div>

              <div className="stat-description">
                All posted positions
              </div>
            </div>

            <div className="stat-icon">
              <BriefcaseBusiness size={19} />
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <div>
              <div className="stat-label">Active Jobs</div>

              <div className="stat-value">
                {loading ? "—" : stats.activeJobs}
              </div>

              <div className="stat-description">
                Currently accepting applications
              </div>
            </div>

            <div className="stat-icon">
              <CheckCircle2 size={19} />
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <div>
              <div className="stat-label">Applications</div>

              <div className="stat-value">
                {loading ? "—" : stats.applications}
              </div>

              <div className="stat-description">
                Candidates who applied
              </div>
            </div>

            <div className="stat-icon">
              <Users size={19} />
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <div>
              <div className="stat-label">Shortlisted</div>

              <div className="stat-value">
                {loading ? "—" : stats.shortlisted}
              </div>

              <div className="stat-description">
                Candidates selected for review
              </div>
            </div>

            <div className="stat-icon">
              <UserRound size={19} />
            </div>
          </div>
        </div>
      </div>

      <div className="secondary-stats">
        <div className="mini-stat">
          <div className="mini-stat-left">
            <div className="mini-stat-icon">
              <Clock3 size={16} />
            </div>

            <div>
              <div className="mini-stat-label">Pending Applications</div>
              <div className="mini-stat-value">{stats.pending}</div>
            </div>
          </div>
        </div>

        <div className="mini-stat">
          <div className="mini-stat-left">
            <div className="mini-stat-icon">
              <CheckCircle2 size={16} />
            </div>

            <div>
              <div className="mini-stat-label">Hired Candidates</div>
              <div className="mini-stat-value">{stats.hired}</div>
            </div>
          </div>
        </div>

        <div className="mini-stat">
          <div className="mini-stat-left">
            <div className="mini-stat-icon">
              <XCircle size={16} />
            </div>

            <div>
              <div className="mini-stat-label">Closed Jobs</div>
              <div className="mini-stat-value">
                {Math.max(stats.totalJobs - stats.activeJobs, 0)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="content-card">
          <div className="card-header">
            <div className="card-title-area">
              <BriefcaseBusiness
                size={17}
                className="card-header-icon"
              />

              <h2 className="card-title">Recent Job Postings</h2>
            </div>

            <Link
              to="/recruiter/jobs"
              className="view-all-link"
            >
              View all
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">
                <RefreshCw size={20} className="spin" />
              </div>

              <h3 className="empty-title">Loading jobs...</h3>

              <p className="empty-text">
                Getting your latest job postings.
              </p>
            </div>
          ) : recentJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <BriefcaseBusiness size={21} />
              </div>

              <h3 className="empty-title">
                No job postings yet
              </h3>

              <p className="empty-text">
                Create your first job posting to start receiving
                applications.
              </p>

              <Link
                to="/recruiter/post-job"
                className="post-job-button"
                style={{ marginTop: "14px" }}
              >
                <Plus size={14} />
                Post a Job
              </Link>
            </div>
          ) : (
            recentJobs.map((job) => (
              <div className="job-row" key={job.id}>
                <div className="job-icon">
                  <BriefcaseBusiness size={18} />
                </div>

                <div className="job-content">
                  <h3 className="job-title">
                    {job.title}
                  </h3>

                  <div className="job-meta">
                    <span className="job-meta-item">
                      <MapPin size={11} />
                      {job.location}
                    </span>

                    <span className="job-meta-item">
                      <FileText size={11} />
                      {job.type}
                    </span>

                    <span className="job-meta-item">
                      <CalendarDays size={11} />
                      {formatDate(job.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="job-right">
                  <span
                    className={`status-badge ${getStatusClass(
                      job.status
                    )}`}
                  >
                    {job.status}
                  </span>

                  <span className="application-count">
                    <Users size={11} />
                    {job.applications}
                  </span>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="content-card">
          <div className="card-header">
            <div className="card-title-area">
              <Users
                size={17}
                className="card-header-icon"
              />

              <h2 className="card-title">
                Recent Applications
              </h2>
            </div>

            <Link
              to="/recruiter/applications"
              className="view-all-link"
            >
              View all
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">
                <RefreshCw size={20} className="spin" />
              </div>

              <h3 className="empty-title">
                Loading applications...
              </h3>

              <p className="empty-text">
                Getting the latest candidate applications.
              </p>
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Users size={21} />
              </div>

              <h3 className="empty-title">
                No applications yet
              </h3>

              <p className="empty-text">
                Applications from candidates will appear here when
                they apply to your jobs.
              </p>
            </div>
          ) : (
            recentApplications.map((application) => (
              <div
                className="application-row"
                key={application.id}
              >
                <div className="candidate-avatar">
                  {getApplicationInitials(
                    application.candidateName
                  )}
                </div>

                <div className="application-content">
                  <h3 className="candidate-name">
                    {application.candidateName}
                  </h3>

                  <div className="application-job">
                    {application.jobTitle}
                  </div>
                </div>

                <div className="application-right">
                  <span
                    className={`status-badge ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {application.status}
                  </span>

                  {application.score !== null &&
                    application.score !== undefined && (
                      <span className="application-score">
                        {Number(application.score).toFixed(0)}% match
                      </span>
                    )}

                  <span className="application-date">
                    {formatDate(application.date)}
                  </span>
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <section className="content-card activity-card">
        <div className="card-header">
          <div className="card-title-area">
            <Search
              size={17}
              className="card-header-icon"
            />

            <h2 className="card-title">Quick Overview</h2>
          </div>
        </div>

        <div className="activity-summary">
          <div className="activity-item">
            <div className="activity-label">
              Applications per Active Job
            </div>

            <div className="activity-value">
              {stats.activeJobs > 0
                ? (stats.applications / stats.activeJobs).toFixed(1)
                : "0.0"}
            </div>
          </div>

          <div className="activity-item">
            <div className="activity-label">
              Shortlisted Applications
            </div>

            <div className="activity-value">
              {stats.shortlisted}
            </div>
          </div>

          <div className="activity-item">
            <div className="activity-label">
              Hiring Completed
            </div>

            <div className="activity-value">
              {stats.hired}
            </div>
          </div>
        </div>
      </section>

      <section
        className="content-card"
        style={{ marginTop: "20px" }}
      >
        <div className="card-header">
          <div className="card-title-area">
            <Plus
              size={17}
              className="card-header-icon"
            />

            <h2 className="card-title">Quick Actions</h2>
          </div>
        </div>

        <div className="quick-actions">
          <Link
            to="/recruiter/post-job"
            className="quick-action"
          >
            <div className="quick-action-icon">
              <Plus size={16} />
            </div>

            <div className="quick-action-text">
              <div className="quick-action-title">
                Post a Job
              </div>

              <div className="quick-action-description">
                Create a new vacancy
              </div>
            </div>
          </Link>

          <Link
            to="/recruiter/jobs"
            className="quick-action"
          >
            <div className="quick-action-icon">
              <BriefcaseBusiness size={16} />
            </div>

            <div className="quick-action-text">
              <div className="quick-action-title">
                Manage Jobs
              </div>

              <div className="quick-action-description">
                View and edit postings
              </div>
            </div>
          </Link>

          <Link
            to="/recruiter/applications"
            className="quick-action"
          >
            <div className="quick-action-icon">
              <Users size={16} />
            </div>

            <div className="quick-action-text">
              <div className="quick-action-title">
                Applications
              </div>

              <div className="quick-action-description">
                Review candidates
              </div>
            </div>
          </Link>

          <Link
            to="/recruiter/ai-shortlisting"
            className="quick-action"
          >
            <div className="quick-action-icon">
              <FileText size={16} />
            </div>

            <div className="quick-action-text">
              <div className="quick-action-title">
                Candidate Review
              </div>

              <div className="quick-action-description">
                Review shortlisted candidates
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default RecruiterDashboard;