import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  RefreshCw,
  TrendingUp,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);

  const token = localStorage.getItem("access_token");

  const getHeaders = useCallback(() => {
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }, [token]);

  const normalizeList = (data, keys = []) => {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    for (const key of keys) {
      if (Array.isArray(data?.[key])) {
        return data[key];
      }
    }

    return [];
  };

  const fetchFirstAvailable = async (endpoints) => {
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) {
          lastError = new Error(
            `${endpoint} returned ${response.status}`
          );
          continue;
        }

        const data = await response.json();
        return data;
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error("Unable to load data");
  };

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const results = await Promise.allSettled([
          fetchFirstAvailable([
            "/api/admin/users/",
            "/api/users/",
            "/api/auth/users/",
          ]),

          fetchFirstAvailable([
            "/api/admin/companies/",
            "/api/companies/",
          ]),

          fetchFirstAvailable([
            "/api/admin/jobs/",
            "/api/jobs/",
            "/api/recruiters/jobs/",
          ]),

          fetchFirstAvailable([
            "/api/admin/applications/",
            "/api/applications/",
          ]),

          fetchFirstAvailable([
            "/api/admin/resumes/",
            "/api/resumes/",
          ]),
        ]);

        const [
          usersResult,
          companiesResult,
          jobsResult,
          applicationsResult,
          resumesResult,
        ] = results;

        if (usersResult.status === "fulfilled") {
          setUsers(
            normalizeList(usersResult.value, [
              "users",
              "data",
              "results",
            ])
          );
        }

        if (companiesResult.status === "fulfilled") {
          setCompanies(
            normalizeList(companiesResult.value, [
              "companies",
              "data",
              "results",
            ])
          );
        }

        if (jobsResult.status === "fulfilled") {
          setJobs(
            normalizeList(jobsResult.value, [
              "jobs",
              "data",
              "results",
            ])
          );
        }

        if (applicationsResult.status === "fulfilled") {
          setApplications(
            normalizeList(applicationsResult.value, [
              "applications",
              "data",
              "results",
            ])
          );
        }

        if (resumesResult.status === "fulfilled") {
          setResumes(
            normalizeList(resumesResult.value, [
              "resumes",
              "data",
              "results",
            ])
          );
        }

        const failedRequests = results.filter(
          (result) => result.status === "rejected"
        );

        if (failedRequests.length === results.length) {
          setError(
            "Unable to connect with the admin APIs. Please make sure the Django server is running."
          );
        }
      } catch (err) {
        console.error("Admin dashboard error:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getHeaders]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const getId = (item) =>
    item?.id ||
    item?._id ||
    item?.user_id ||
    item?.application_id ||
    item?.job_id;

  const getName = (item) =>
    item?.name ||
    item?.full_name ||
    item?.username ||
    `${item?.first_name || ""} ${item?.last_name || ""}`.trim() ||
    "Unknown User";

  const getJobTitle = (job) =>
    job?.title ||
    job?.job_title ||
    job?.name ||
    "Untitled Job";

  const getCompanyName = (job) =>
    job?.company_name ||
    job?.company?.name ||
    job?.company?.company_name ||
    "Company";

  const getApplicationStatus = (application) => {
    const status =
      application?.status ||
      application?.application_status ||
      "pending";

    return String(status).toLowerCase();
  };

  const getJobStatus = (job) => {
    if (job?.is_active === false) {
      return "closed";
    }

    return String(
      job?.status ||
        job?.job_status ||
        "active"
    ).toLowerCase();
  };

  const stats = useMemo(() => {
    const activeJobs = jobs.filter((job) => {
      const status = getJobStatus(job);
      return (
        status === "active" ||
        status === "open" ||
        status === "published"
      );
    }).length;

    const pendingApplications = applications.filter((application) => {
      const status = getApplicationStatus(application);

      return (
        status === "pending" ||
        status === "applied" ||
        status === "under review" ||
        status === "under_review"
      );
    }).length;

    const shortlistedApplications = applications.filter((application) => {
      const status = getApplicationStatus(application);

      return (
        status === "shortlisted" ||
        status === "shortlist"
      );
    }).length;

    const hiredApplications = applications.filter((application) => {
      const status = getApplicationStatus(application);

      return (
        status === "hired" ||
        status === "selected"
      );
    }).length;

    return {
      totalUsers: users.length,
      totalCompanies: companies.length,
      totalJobs: jobs.length,
      activeJobs,
      totalApplications: applications.length,
      totalResumes: resumes.length,
      pendingApplications,
      shortlistedApplications,
      hiredApplications,
    };
  }, [users, companies, jobs, applications, resumes]);

  const recentUsers = useMemo(() => {
    return [...users]
      .sort((a, b) => {
        const dateA = new Date(
          a?.created_at || a?.date_joined || a?.createdAt || 0
        ).getTime();

        const dateB = new Date(
          b?.created_at || b?.date_joined || b?.createdAt || 0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [users]);

  const recentJobs = useMemo(() => {
    return [...jobs]
      .sort((a, b) => {
        const dateA = new Date(
          a?.created_at ||
            a?.posted_at ||
            a?.date_posted ||
            a?.createdAt ||
            0
        ).getTime();

        const dateB = new Date(
          b?.created_at ||
            b?.posted_at ||
            b?.date_posted ||
            b?.createdAt ||
            0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [jobs]);

  const recentApplications = useMemo(() => {
    return [...applications]
      .sort((a, b) => {
        const dateA = new Date(
          a?.created_at ||
            a?.applied_at ||
            a?.application_date ||
            a?.createdAt ||
            0
        ).getTime();

        const dateB = new Date(
          b?.created_at ||
            b?.applied_at ||
            b?.application_date ||
            b?.createdAt ||
            0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [applications]);

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    if (!status) return "Pending";

    return String(status)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const getStatusClass = (status) => {
    const normalized = String(status || "").toLowerCase();

    if (
      normalized === "active" ||
      normalized === "open" ||
      normalized === "published" ||
      normalized === "hired" ||
      normalized === "selected"
    ) {
      return "status-success";
    }

    if (
      normalized === "shortlisted" ||
      normalized === "shortlist"
    ) {
      return "status-info";
    }

    if (
      normalized === "rejected" ||
      normalized === "closed" ||
      normalized === "inactive"
    ) {
      return "status-danger";
    }

    return "status-warning";
  };

  const getInitials = (name) => {
    const words = String(name || "User")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  };

  return (
    <div className="admin-dashboard-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-dashboard-page {
          width: 100%;
          min-height: calc(100vh - 70px);
          background: #f6f7f9;
          color: #111827;
          padding: 30px;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .admin-dashboard-container {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        .dashboard-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 26px;
        }

        .dashboard-heading h1 {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .dashboard-heading p {
          margin: 8px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .refresh-button {
          height: 40px;
          padding: 0 14px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #111827;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s ease;
        }

        .refresh-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .refresh-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .refresh-icon {
          transition: transform 0.5s ease;
        }

        .refreshing .refresh-icon {
          transform: rotate(360deg);
        }

        .error-box {
          margin-bottom: 22px;
          padding: 13px 15px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #991b1b;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 19px;
          min-width: 0;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(17, 24, 39, 0.06);
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f3f4f6;
          color: #111827;
        }

        .stat-label {
          margin-top: 17px;
          color: #6b7280;
          font-size: 13px;
          font-weight: 500;
        }

        .stat-value {
          margin-top: 4px;
          font-size: 27px;
          line-height: 1.15;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .stat-note {
          margin-top: 9px;
          color: #9ca3af;
          font-size: 12px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.8fr);
          gap: 20px;
          margin-bottom: 20px;
        }

        .panel {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
        }

        .panel-header {
          min-height: 64px;
          padding: 16px 18px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .panel-title-wrap {
          min-width: 0;
        }

        .panel-title {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          color: #111827;
        }

        .panel-subtitle {
          margin: 4px 0 0;
          color: #9ca3af;
          font-size: 12px;
        }

        .view-link {
          color: #111827;
          text-decoration: none;
          font-size: 12px;
          font-weight: 650;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
        }

        .view-link:hover {
          text-decoration: underline;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 580px;
        }

        .data-table th {
          padding: 12px 18px;
          text-align: left;
          color: #6b7280;
          background: #fafafa;
          border-bottom: 1px solid #e5e7eb;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }

        .data-table td {
          padding: 14px 18px;
          border-bottom: 1px solid #f0f1f3;
          color: #374151;
          font-size: 13px;
          vertical-align: middle;
        }

        .data-table tr:last-child td {
          border-bottom: none;
        }

        .data-table tbody tr:hover {
          background: #fafafa;
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 170px;
        }

        .user-avatar {
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          border-radius: 50%;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .user-name {
          color: #111827;
          font-weight: 650;
        }

        .user-email {
          margin-top: 2px;
          color: #9ca3af;
          font-size: 11px;
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .job-title {
          color: #111827;
          font-weight: 650;
        }

        .secondary-text {
          margin-top: 3px;
          color: #9ca3af;
          font-size: 11px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          min-height: 25px;
          padding: 4px 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 650;
          white-space: nowrap;
        }

        .status-success {
          color: #166534;
          background: #f0fdf4;
        }

        .status-info {
          color: #374151;
          background: #f3f4f6;
        }

        .status-warning {
          color: #854d0e;
          background: #fefce8;
        }

        .status-danger {
          color: #991b1b;
          background: #fef2f2;
        }

        .empty-state {
          padding: 42px 20px;
          text-align: center;
          color: #9ca3af;
        }

        .empty-icon {
          width: 40px;
          height: 40px;
          margin: 0 auto 10px;
          border-radius: 9px;
          background: #f3f4f6;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .empty-state p {
          margin: 0;
          font-size: 13px;
        }

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          padding: 18px;
        }

        .overview-item {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 14px;
          background: #fafafa;
        }

        .overview-item-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .overview-icon {
          width: 31px;
          height: 31px;
          border-radius: 7px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #374151;
        }

        .overview-value {
          margin-top: 10px;
          font-size: 21px;
          font-weight: 750;
        }

        .overview-label {
          margin-top: 3px;
          color: #6b7280;
          font-size: 11px;
        }

        .quick-actions {
          padding: 18px;
          display: grid;
          gap: 9px;
        }

        .quick-action {
          text-decoration: none;
          color: #111827;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 12px 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          transition: 0.2s ease;
        }

        .quick-action:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .quick-action-left {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
        }

        .quick-action-icon {
          width: 34px;
          height: 34px;
          border-radius: 7px;
          background: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #111827;
          flex: 0 0 34px;
        }

        .quick-action-title {
          font-size: 13px;
          font-weight: 650;
        }

        .quick-action-text {
          margin-top: 2px;
          color: #9ca3af;
          font-size: 11px;
        }

        .bottom-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 20px;
        }

        .application-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .date-cell {
          white-space: nowrap;
          color: #6b7280;
          font-size: 12px;
        }

        .loading-row {
          padding: 34px 20px;
          text-align: center;
          color: #9ca3af;
          font-size: 13px;
        }

        .mini-progress {
          height: 5px;
          background: #f3f4f6;
          border-radius: 999px;
          overflow: hidden;
          margin-top: 10px;
        }

        .mini-progress span {
          display: block;
          height: 100%;
          width: 68%;
          background: #111827;
          border-radius: inherit;
        }

        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .content-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 900px) {
          .bottom-grid {
            grid-template-columns: 1fr;
          }

          .admin-dashboard-page {
            padding: 24px;
          }
        }

        @media (max-width: 650px) {
          .admin-dashboard-page {
            padding: 18px;
          }

          .dashboard-top {
            flex-direction: column;
            align-items: stretch;
          }

          .top-actions {
            width: 100%;
          }

          .refresh-button {
            width: 100%;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .overview-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-heading h1 {
            font-size: 23px;
          }
        }

        @media (max-width: 480px) {
          .panel-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .view-link {
            align-self: flex-start;
          }

          .stat-card {
            padding: 16px;
          }
        }
      `}</style>

      <div className="admin-dashboard-container">
        <div className="dashboard-top">
          <div className="dashboard-heading">
            <h1>Admin Dashboard</h1>
            <p>
              Monitor users, companies, jobs and applications from one
              place.
            </p>
          </div>

          <div className="top-actions">
            <button
              type="button"
              className={`refresh-button ${
                refreshing ? "refreshing" : ""
              }`}
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className="refresh-icon"
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {error && (
          <div className="error-box">
            <XCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <Users size={20} />
              </div>
              <TrendingUp size={16} color="#9ca3af" />
            </div>

            <div className="stat-label">Total Users</div>

            <div className="stat-value">
              {loading ? "—" : stats.totalUsers}
            </div>

            <div className="stat-note">
              Registered platform users
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <Building2 size={20} />
              </div>
              <Activity size={16} color="#9ca3af" />
            </div>

            <div className="stat-label">Companies</div>

            <div className="stat-value">
              {loading ? "—" : stats.totalCompanies}
            </div>

            <div className="stat-note">
              Companies registered
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <BriefcaseBusiness size={20} />
              </div>
              <CheckCircle2 size={16} color="#9ca3af" />
            </div>

            <div className="stat-label">Total Jobs</div>

            <div className="stat-value">
              {loading ? "—" : stats.totalJobs}
            </div>

            <div className="stat-note">
              {stats.activeJobs} currently active
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <FileText size={20} />
              </div>
              <Clock3 size={16} color="#9ca3af" />
            </div>

            <div className="stat-label">Applications</div>

            <div className="stat-value">
              {loading ? "—" : stats.totalApplications}
            </div>

            <div className="stat-note">
              {stats.pendingApplications} pending review
            </div>
          </div>
        </div>

        <div className="content-grid">
          <section className="panel">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <h2 className="panel-title">Recent Jobs</h2>
                <p className="panel-subtitle">
                  Latest jobs posted on the portal
                </p>
              </div>

              <Link
                to="/admin/jobs"
                className="view-link"
              >
                View all
                <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="loading-row">
                Loading jobs...
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <BriefcaseBusiness size={19} />
                </div>
                <p>No jobs available.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job</th>
                      <th>Company</th>
                      <th>Status</th>
                      <th>Posted</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentJobs.map((job, index) => {
                      const status = getJobStatus(job);

                      return (
                        <tr
                          key={getId(job) || `job-${index}`}
                        >
                          <td>
                            <div className="job-title">
                              {getJobTitle(job)}
                            </div>

                            <div className="secondary-text">
                              {job?.location ||
                                job?.city ||
                                "Location not specified"}
                            </div>
                          </td>

                          <td>
                            {getCompanyName(job)}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${getStatusClass(
                                status
                              )}`}
                            >
                              {formatStatus(status)}
                            </span>
                          </td>

                          <td className="date-cell">
                            {formatDate(
                              job?.created_at ||
                                job?.posted_at ||
                                job?.date_posted
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <h2 className="panel-title">
                  Platform Overview
                </h2>

                <p className="panel-subtitle">
                  Current portal statistics
                </p>
              </div>
            </div>

            <div className="overview-grid">
              <div className="overview-item">
                <div className="overview-item-top">
                  <div className="overview-icon">
                    <Users size={16} />
                  </div>
                </div>

                <div className="overview-value">
                  {loading ? "—" : stats.totalUsers}
                </div>

                <div className="overview-label">
                  Total Users
                </div>
              </div>

              <div className="overview-item">
                <div className="overview-item-top">
                  <div className="overview-icon">
                    <Building2 size={16} />
                  </div>
                </div>

                <div className="overview-value">
                  {loading ? "—" : stats.totalCompanies}
                </div>

                <div className="overview-label">
                  Companies
                </div>
              </div>

              <div className="overview-item">
                <div className="overview-item-top">
                  <div className="overview-icon">
                    <BriefcaseBusiness size={16} />
                  </div>
                </div>

                <div className="overview-value">
                  {loading ? "—" : stats.activeJobs}
                </div>

                <div className="overview-label">
                  Active Jobs
                </div>
              </div>

              <div className="overview-item">
                <div className="overview-item-top">
                  <div className="overview-icon">
                    <FileText size={16} />
                  </div>
                </div>

                <div className="overview-value">
                  {loading ? "—" : stats.totalResumes}
                </div>

                <div className="overview-label">
                  Resumes
                </div>
              </div>

              <div className="overview-item">
                <div className="overview-item-top">
                  <div className="overview-icon">
                    <Clock3 size={16} />
                  </div>
                </div>

                <div className="overview-value">
                  {loading
                    ? "—"
                    : stats.pendingApplications}
                </div>

                <div className="overview-label">
                  Pending Applications
                </div>
              </div>

              <div className="overview-item">
                <div className="overview-item-top">
                  <div className="overview-icon">
                    <CheckCircle2 size={16} />
                  </div>
                </div>

                <div className="overview-value">
                  {loading
                    ? "—"
                    : stats.shortlistedApplications}
                </div>

                <div className="overview-label">
                  Shortlisted
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="bottom-grid">
          <section className="panel">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <h2 className="panel-title">
                  Recent Users
                </h2>

                <p className="panel-subtitle">
                  Recently registered users
                </p>
              </div>

              <Link
                to="/admin/users"
                className="view-link"
              >
                View all
                <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="loading-row">
                Loading users...
              </div>
            ) : recentUsers.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <UserRound size={19} />
                </div>
                <p>No users available.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentUsers.map((user, index) => {
                      const name = getName(user);

                      return (
                        <tr
                          key={
                            getId(user) ||
                            `user-${index}`
                          }
                        >
                          <td>
                            <div className="user-cell">
                              <div className="user-avatar">
                                {getInitials(name)}
                              </div>

                              <div>
                                <div className="user-name">
                                  {name}
                                </div>

                                <div className="user-email">
                                  {user?.email ||
                                    "Email not available"}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="status-badge status-info">
                              {formatStatus(
                                user?.role ||
                                  user?.user_type ||
                                  user?.account_type ||
                                  "User"
                              )}
                            </span>
                          </td>

                          <td className="date-cell">
                            {formatDate(
                              user?.created_at ||
                                user?.date_joined ||
                                user?.createdAt
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <h2 className="panel-title">
                  Recent Applications
                </h2>

                <p className="panel-subtitle">
                  Latest candidate applications
                </p>
              </div>

              <Link
                to="/admin/applications"
                className="view-link"
              >
                View all
                <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="loading-row">
                Loading applications...
              </div>
            ) : recentApplications.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <FileText size={19} />
                </div>
                <p>No applications available.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentApplications.map(
                      (application, index) => {
                        const candidate =
                          application?.candidate_name ||
                          application?.applicant_name ||
                          application?.user?.name ||
                          application?.user?.username ||
                          getName(application);

                        const status =
                          getApplicationStatus(
                            application
                          );

                        return (
                          <tr
                            key={
                              getId(application) ||
                              `application-${index}`
                            }
                          >
                            <td>
                              <div className="user-cell">
                                <div className="user-avatar">
                                  {getInitials(candidate)}
                                </div>

                                <div>
                                  <div className="user-name">
                                    {candidate}
                                  </div>

                                  <div className="user-email">
                                    {application?.job_title ||
                                      application?.job?.title ||
                                      "Job application"}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  status
                                )}`}
                              >
                                <span className="application-status">
                                  {status === "hired" ||
                                  status === "selected" ? (
                                    <CheckCircle2 size={12} />
                                  ) : status ===
                                      "rejected" ? (
                                    <XCircle size={12} />
                                  ) : (
                                    <Clock3 size={12} />
                                  )}

                                  {formatStatus(status)}
                                </span>
                              </span>
                            </td>

                            <td className="date-cell">
                              {formatDate(
                                application?.created_at ||
                                  application?.applied_at ||
                                  application?.application_date
                              )}
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <section
          className="panel"
          style={{ marginTop: "20px" }}
        >
          <div className="panel-header">
            <div className="panel-title-wrap">
              <h2 className="panel-title">
                Quick Actions
              </h2>

              <p className="panel-subtitle">
                Manage important sections of the portal
              </p>
            </div>
          </div>

          <div className="quick-actions">
            <Link
              to="/admin/users"
              className="quick-action"
            >
              <div className="quick-action-left">
                <div className="quick-action-icon">
                  <Users size={17} />
                </div>

                <div>
                  <div className="quick-action-title">
                    Manage Users
                  </div>

                  <div className="quick-action-text">
                    View and manage registered users
                  </div>
                </div>
              </div>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/admin/companies"
              className="quick-action"
            >
              <div className="quick-action-left">
                <div className="quick-action-icon">
                  <Building2 size={17} />
                </div>

                <div>
                  <div className="quick-action-title">
                    Manage Companies
                  </div>

                  <div className="quick-action-text">
                    Review registered companies
                  </div>
                </div>
              </div>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/admin/jobs"
              className="quick-action"
            >
              <div className="quick-action-left">
                <div className="quick-action-icon">
                  <BriefcaseBusiness size={17} />
                </div>

                <div>
                  <div className="quick-action-title">
                    Manage Jobs
                  </div>

                  <div className="quick-action-text">
                    Review and manage job postings
                  </div>
                </div>
              </div>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/admin/applications"
              className="quick-action"
            >
              <div className="quick-action-left">
                <div className="quick-action-icon">
                  <FileText size={17} />
                </div>

                <div>
                  <div className="quick-action-title">
                    Manage Applications
                  </div>

                  <div className="quick-action-text">
                    Monitor candidate applications
                  </div>
                </div>
              </div>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/admin/reports"
              className="quick-action"
            >
              <div className="quick-action-left">
                <div className="quick-action-icon">
                  <CalendarDays size={17} />
                </div>

                <div>
                  <div className="quick-action-title">
                    View Reports
                  </div>

                  <div className="quick-action-text">
                    Check platform reports and statistics
                  </div>
                </div>
              </div>

              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;