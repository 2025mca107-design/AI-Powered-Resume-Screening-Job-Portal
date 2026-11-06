import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FileText,
  Filter,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  UserRound,
  Users,
  X,
  XCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobFilter, setJobFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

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

  const normalizeList = (data) => {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.applications)) {
      return data.applications;
    }

    return [];
  };

  const fetchApplications = useCallback(async () => {
    const endpoints = [
      "/api/admin/applications/",
      "/api/applications/",
    ];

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

        return normalizeList(data);
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error("Unable to load applications");
  }, [getHeaders]);

  const loadApplications = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await fetchApplications();

        setApplications(data);
        setCurrentPage(1);
      } catch (err) {
        console.error("Applications error:", err);

        setError(
          "Unable to load applications. Please make sure the Django server is running."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchApplications]
  );

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const getId = (application) =>
    application?.id ||
    application?._id ||
    application?.application_id;

  const getCandidateName = (application) => {
    const user = application?.user || application?.candidate || application?.applicant;

    return (
      application?.candidate_name ||
      application?.applicant_name ||
      application?.full_name ||
      user?.full_name ||
      user?.name ||
      user?.username ||
      `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
      "Unknown Candidate"
    );
  };

  const getCandidateEmail = (application) => {
    const user = application?.user || application?.candidate || application?.applicant;

    return (
      application?.candidate_email ||
      application?.applicant_email ||
      application?.email ||
      user?.email ||
      "Email not available"
    );
  };

  const getJobTitle = (application) =>
    application?.job_title ||
    application?.job?.title ||
    application?.job?.job_title ||
    application?.job?.name ||
    "Job Position";

  const getCompanyName = (application) =>
    application?.company_name ||
    application?.company?.name ||
    application?.company?.company_name ||
    application?.job?.company_name ||
    application?.job?.company?.name ||
    "Company";

  const getLocation = (application) =>
    application?.location ||
    application?.job?.location ||
    application?.job?.city ||
    "Location not specified";

  const getStatus = (application) =>
    String(
      application?.status ||
        application?.application_status ||
        "pending"
    ).toLowerCase();

  const getScore = (application) => {
    const value =
      application?.match_score ??
      application?.ai_match_score ??
      application?.screening_score ??
      application?.score;

    const numeric = Number(value);

    if (Number.isNaN(numeric)) {
      return null;
    }

    return Math.max(0, Math.min(100, Math.round(numeric)));
  };

  const getAppliedDate = (application) =>
    application?.applied_at ||
    application?.application_date ||
    application?.created_at ||
    application?.date_applied ||
    application?.createdAt;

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
    const value = String(status || "").toLowerCase();

    if (
      value === "hired" ||
      value === "selected" ||
      value === "accepted"
    ) {
      return "status-success";
    }

    if (
      value === "shortlisted" ||
      value === "shortlist"
    ) {
      return "status-info";
    }

    if (
      value === "rejected" ||
      value === "declined"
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

  const uniqueJobs = useMemo(() => {
    const values = applications
      .map((application) => getJobTitle(application))
      .filter(Boolean);

    return [...new Set(values)];
  }, [applications]);

  const statistics = useMemo(() => {
    const total = applications.length;

    const pending = applications.filter((application) => {
      const status = getStatus(application);

      return (
        status === "pending" ||
        status === "applied" ||
        status === "under review" ||
        status === "under_review"
      );
    }).length;

    const shortlisted = applications.filter((application) => {
      const status = getStatus(application);

      return (
        status === "shortlisted" ||
        status === "shortlist"
      );
    }).length;

    const hired = applications.filter((application) => {
      const status = getStatus(application);

      return (
        status === "hired" ||
        status === "selected" ||
        status === "accepted"
      );
    }).length;

    const rejected = applications.filter((application) => {
      const status = getStatus(application);

      return (
        status === "rejected" ||
        status === "declined"
      );
    }).length;

    const scoredApplications = applications.filter(
      (application) => getScore(application) !== null
    );

    const averageScore =
      scoredApplications.length > 0
        ? Math.round(
            scoredApplications.reduce(
              (totalScore, application) =>
                totalScore + getScore(application),
              0
            ) / scoredApplications.length
          )
        : 0;

    return {
      total,
      pending,
      shortlisted,
      hired,
      rejected,
      averageScore,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((application) => {
      const candidate = getCandidateName(application).toLowerCase();
      const email = getCandidateEmail(application).toLowerCase();
      const job = getJobTitle(application).toLowerCase();
      const company = getCompanyName(application).toLowerCase();

      const matchesSearch =
        !query ||
        candidate.includes(query) ||
        email.includes(query) ||
        job.includes(query) ||
        company.includes(query);

      const status = getStatus(application);

      let matchesStatus = true;

      if (statusFilter !== "all") {
        if (statusFilter === "pending") {
          matchesStatus =
            status === "pending" ||
            status === "applied" ||
            status === "under review" ||
            status === "under_review";
        } else if (statusFilter === "shortlisted") {
          matchesStatus =
            status === "shortlisted" ||
            status === "shortlist";
        } else if (statusFilter === "hired") {
          matchesStatus =
            status === "hired" ||
            status === "selected" ||
            status === "accepted";
        } else if (statusFilter === "rejected") {
          matchesStatus =
            status === "rejected" ||
            status === "declined";
        }
      }

      const matchesJob =
        jobFilter === "all" ||
        getJobTitle(application) === jobFilter;

      let matchesDate = true;

      if (dateFilter !== "all") {
        const rawDate = getAppliedDate(application);
        const applicationDate = rawDate
          ? new Date(rawDate)
          : null;

        if (
          !applicationDate ||
          Number.isNaN(applicationDate.getTime())
        ) {
          matchesDate = false;
        } else {
          const now = new Date();

          if (dateFilter === "today") {
            matchesDate =
              applicationDate.toDateString() ===
              now.toDateString();
          }

          if (dateFilter === "7days") {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(now.getDate() - 7);

            matchesDate = applicationDate >= sevenDaysAgo;
          }

          if (dateFilter === "30days") {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(now.getDate() - 30);

            matchesDate = applicationDate >= thirtyDaysAgo;
          }
        }
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesJob &&
        matchesDate
      );
    });
  }, [
    applications,
    search,
    statusFilter,
    jobFilter,
    dateFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredApplications.length / itemsPerPage
    )
  );

  const paginatedApplications = useMemo(() => {
    const start =
      (currentPage - 1) * itemsPerPage;

    return filteredApplications.slice(
      start,
      start + itemsPerPage
    );
  }, [
    filteredApplications,
    currentPage,
  ]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setJobFilter("all");
    setDateFilter("all");
    setCurrentPage(1);
  };

  const exportCSV = () => {
    if (!filteredApplications.length) {
      return;
    }

    const headers = [
      "Candidate",
      "Email",
      "Job",
      "Company",
      "Location",
      "Status",
      "Match Score",
      "Applied Date",
    ];

    const rows = filteredApplications.map(
      (application) => [
        getCandidateName(application),
        getCandidateEmail(application),
        getJobTitle(application),
        getCompanyName(application),
        getLocation(application),
        formatStatus(getStatus(application)),
        getScore(application) !== null
          ? `${getScore(application)}%`
          : "N/A",
        formatDate(getAppliedDate(application)),
      ]
    );

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) => {
            const safeValue = String(value ?? "");
            return `"${safeValue.replaceAll('"', '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "applications.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const updateApplicationStatus = async (
    application,
    newStatus
  ) => {
    const id = getId(application);

    if (!id) {
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API_BASE}/api/applications/${id}/`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Status update failed: ${response.status}`
        );
      }

      let updatedData = null;

      try {
        updatedData = await response.json();
      } catch {
        updatedData = null;
      }

      setApplications((previous) =>
        previous.map((item) => {
          if (getId(item) !== id) {
            return item;
          }

          return {
            ...item,
            ...(updatedData || {}),
            status: newStatus,
          };
        })
      );

      setSelectedApplication((previous) => {
        if (!previous || getId(previous) !== id) {
          return previous;
        }

        return {
          ...previous,
          ...(updatedData || {}),
          status: newStatus,
        };
      });
    } catch (err) {
      console.error("Status update error:", err);

      setError(
        "Unable to update application status. Please check the backend API."
      );
    }
  };

  return (
    <div className="applications-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .applications-page {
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

        .applications-container {
          max-width: 1500px;
          margin: 0 auto;
        }

        .page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .page-title h1 {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .page-title p {
          margin: 8px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .action-button {
          height: 40px;
          padding: 0 14px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #111827;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 650;
          transition: 0.2s ease;
        }

        .action-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .action-button.primary {
          background: #111827;
          color: #ffffff;
          border-color: #111827;
        }

        .action-button.primary:hover {
          background: #1f2937;
        }

        .action-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .stat-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 17px;
        }

        .stat-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .stat-icon {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #111827;
        }

        .stat-value {
          margin-top: 13px;
          font-size: 25px;
          line-height: 1;
          font-weight: 750;
        }

        .stat-label {
          margin-top: 7px;
          color: #6b7280;
          font-size: 12px;
        }

        .error-box {
          margin-bottom: 18px;
          padding: 13px 15px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          color: #991b1b;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .main-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
        }

        .toolbar {
          padding: 16px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .search-box {
          height: 40px;
          flex: 1;
          min-width: 230px;
          position: relative;
        }

        .search-box svg {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #9ca3af;
        }

        .search-input {
          width: 100%;
          height: 40px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 0 13px 0 38px;
          outline: none;
          background: #ffffff;
          color: #111827;
          font-size: 13px;
        }

        .search-input:focus {
          border-color: #6b7280;
          box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.06);
        }

        .select-control {
          height: 40px;
          min-width: 145px;
          padding: 0 34px 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
          color: #374151;
          font-size: 13px;
          outline: none;
          cursor: pointer;
        }

        .select-control:focus {
          border-color: #6b7280;
        }

        .filter-button {
          height: 40px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
          color: #374151;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .filter-button:hover {
          background: #f9fafb;
        }

        .clear-button {
          height: 40px;
          padding: 0 12px;
          border: none;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .clear-button:hover {
          color: #111827;
        }

        .mobile-filters {
          display: none;
          width: 100%;
          padding-top: 10px;
          gap: 8px;
          flex-wrap: wrap;
        }

        .results-bar {
          padding: 12px 17px;
          border-bottom: 1px solid #f0f1f3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .results-count {
          color: #6b7280;
          font-size: 12px;
        }

        .results-count strong {
          color: #111827;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .applications-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 980px;
        }

        .applications-table th {
          padding: 12px 17px;
          background: #fafafa;
          border-bottom: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 10px;
          font-weight: 750;
          text-transform: uppercase;
          letter-spacing: 0.55px;
          text-align: left;
          white-space: nowrap;
        }

        .applications-table td {
          padding: 14px 17px;
          border-bottom: 1px solid #f0f1f3;
          font-size: 13px;
          color: #374151;
          vertical-align: middle;
        }

        .applications-table tbody tr:hover {
          background: #fafafa;
        }

        .applications-table tbody tr:last-child td {
          border-bottom: none;
        }

        .candidate-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 210px;
        }

        .candidate-avatar {
          width: 36px;
          height: 36px;
          flex: 0 0 36px;
          border-radius: 50%;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .candidate-name {
          color: #111827;
          font-size: 13px;
          font-weight: 650;
        }

        .candidate-email {
          margin-top: 3px;
          color: #9ca3af;
          font-size: 11px;
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .job-cell {
          min-width: 180px;
        }

        .job-title {
          color: #111827;
          font-weight: 650;
        }

        .company-name {
          margin-top: 3px;
          color: #9ca3af;
          font-size: 11px;
        }

        .location-cell {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #6b7280;
          white-space: nowrap;
        }

        .score-cell {
          min-width: 105px;
        }

        .score-value {
          color: #111827;
          font-weight: 700;
          font-size: 12px;
        }

        .score-track {
          width: 75px;
          height: 5px;
          background: #f3f4f6;
          border-radius: 999px;
          overflow: hidden;
          margin-top: 6px;
        }

        .score-fill {
          height: 100%;
          background: #111827;
          border-radius: inherit;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 25px;
          padding: 4px 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 650;
          white-space: nowrap;
        }

        .status-success {
          background: #f0fdf4;
          color: #166534;
        }

        .status-info {
          background: #f3f4f6;
          color: #374151;
        }

        .status-warning {
          background: #fefce8;
          color: #854d0e;
        }

        .status-danger {
          background: #fef2f2;
          color: #991b1b;
        }

        .date-cell {
          color: #6b7280;
          font-size: 12px;
          white-space: nowrap;
        }

        .view-button {
          width: 33px;
          height: 33px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .view-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .empty-state {
          padding: 60px 20px;
          text-align: center;
          color: #9ca3af;
        }

        .empty-icon {
          width: 46px;
          height: 46px;
          margin: 0 auto 12px;
          border-radius: 9px;
          background: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6b7280;
        }

        .empty-state h3 {
          margin: 0;
          color: #374151;
          font-size: 14px;
          font-weight: 650;
        }

        .empty-state p {
          margin: 5px 0 0;
          font-size: 12px;
        }

        .pagination {
          min-height: 62px;
          padding: 12px 17px;
          border-top: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .page-info {
          color: #6b7280;
          font-size: 12px;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .page-button {
          min-width: 32px;
          height: 32px;
          padding: 0 7px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
        }

        .page-button:hover:not(:disabled) {
          background: #f3f4f6;
        }

        .page-button.active {
          background: #111827;
          border-color: #111827;
          color: #ffffff;
        }

        .page-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(17, 24, 39, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal {
          width: 100%;
          max-width: 680px;
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
        }

        .modal-header {
          padding: 18px 20px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .modal-heading {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .modal-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
        }

        .modal-heading h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 750;
        }

        .modal-heading p {
          margin: 4px 0 0;
          color: #6b7280;
          font-size: 12px;
        }

        .close-button {
          width: 34px;
          height: 34px;
          border: none;
          border-radius: 7px;
          background: #f3f4f6;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .close-button:hover {
          background: #e5e7eb;
          color: #111827;
        }

        .modal-body {
          padding: 20px;
        }

        .detail-section {
          margin-bottom: 22px;
        }

        .detail-section:last-child {
          margin-bottom: 0;
        }

        .detail-section-title {
          margin: 0 0 11px;
          font-size: 12px;
          font-weight: 750;
          color: #111827;
          text-transform: uppercase;
          letter-spacing: 0.45px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .detail-item {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 12px;
          background: #fafafa;
        }

        .detail-label {
          color: #9ca3af;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.35px;
          font-weight: 700;
        }

        .detail-value {
          margin-top: 5px;
          color: #374151;
          font-size: 13px;
          font-weight: 600;
          word-break: break-word;
        }

        .resume-box {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .resume-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .resume-icon {
          width: 36px;
          height: 36px;
          border-radius: 7px;
          background: #f3f4f6;
          color: #374151;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .resume-name {
          font-size: 12px;
          font-weight: 650;
          color: #111827;
        }

        .resume-text {
          margin-top: 3px;
          color: #9ca3af;
          font-size: 10px;
        }

        .modal-footer {
          padding: 14px 20px;
          border-top: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .status-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .small-action {
          height: 34px;
          padding: 0 11px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 650;
        }

        .small-action:hover {
          background: #f9fafb;
        }

        .small-action.success {
          color: #166534;
          border-color: #bbf7d0;
          background: #f0fdf4;
        }

        .small-action.danger {
          color: #991b1b;
          border-color: #fecaca;
          background: #fef2f2;
        }

        .loading-state {
          padding: 55px 20px;
          text-align: center;
          color: #9ca3af;
          font-size: 13px;
        }

        .loading-spinner {
          animation: adminApplicationsSpin 0.9s linear infinite;
        }

        @keyframes adminApplicationsSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1250px) {
          .stats-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 900px) {
          .applications-page {
            padding: 24px;
          }

          .page-header {
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions .action-button {
            flex: 1;
          }

          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .toolbar .select-control {
            display: none;
          }

          .mobile-filters {
            display: flex;
          }
        }

        @media (max-width: 600px) {
          .applications-page {
            padding: 18px;
          }

          .page-title h1 {
            font-size: 23px;
          }

          .header-actions {
            flex-direction: column;
          }

          .header-actions .action-button {
            width: 100%;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .search-box {
            min-width: 100%;
            flex-basis: 100%;
          }

          .toolbar {
            padding: 13px;
          }

          .mobile-filters {
            display: grid;
            grid-template-columns: 1fr;
          }

          .mobile-filters .select-control {
            display: block;
            width: 100%;
          }

          .results-bar {
            align-items: flex-start;
            flex-direction: column;
          }

          .pagination {
            align-items: flex-start;
            flex-direction: column;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .modal-overlay {
            padding: 10px;
          }

          .modal-footer {
            align-items: stretch;
            flex-direction: column;
          }

          .status-actions {
            width: 100%;
          }

          .small-action {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>

      <div className="applications-container">
        <div className="page-header">
          <div className="page-title">
            <h1>Applications</h1>
            <p>
              Review and manage candidate applications
              across the job portal.
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="action-button"
              onClick={() => loadApplications(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={
                  refreshing
                    ? "loading-spinner"
                    : ""
                }
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <button
              type="button"
              className="action-button primary"
              onClick={exportCSV}
              disabled={!filteredApplications.length}
            >
              <Download size={16} />
              Export CSV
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
            <div className="stat-card-top">
              <div className="stat-icon">
                <Users size={19} />
              </div>
            </div>

            <div className="stat-value">
              {loading ? "—" : statistics.total}
            </div>

            <div className="stat-label">
              Total Applications
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon">
                <Clock3 size={19} />
              </div>
            </div>

            <div className="stat-value">
              {loading ? "—" : statistics.pending}
            </div>

            <div className="stat-label">
              Pending Review
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon">
                <CheckCircle2 size={19} />
              </div>
            </div>

            <div className="stat-value">
              {loading ? "—" : statistics.shortlisted}
            </div>

            <div className="stat-label">
              Shortlisted
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon">
                <BriefcaseBusiness size={19} />
              </div>
            </div>

            <div className="stat-value">
              {loading ? "—" : statistics.hired}
            </div>

            <div className="stat-label">
              Hired / Selected
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon">
                <FileText size={19} />
              </div>
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : `${statistics.averageScore}%`}
            </div>

            <div className="stat-label">
              Average Match Score
            </div>
          </div>
        </div>

        <div className="main-card">
          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                className="search-input"
                placeholder="Search candidate, email, job or company..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              className="select-control"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">
                All Status
              </option>
              <option value="pending">
                Pending
              </option>
              <option value="shortlisted">
                Shortlisted
              </option>
              <option value="hired">
                Hired
              </option>
              <option value="rejected">
                Rejected
              </option>
            </select>

            <select
              className="select-control"
              value={jobFilter}
              onChange={(event) => {
                setJobFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">
                All Jobs
              </option>

              {uniqueJobs.map((job) => (
                <option key={job} value={job}>
                  {job}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="filter-button"
              onClick={() =>
                setShowFilters((value) => !value)
              }
            >
              <Filter size={15} />
              Filters
            </button>

            <button
              type="button"
              className="clear-button"
              onClick={clearFilters}
            >
              Clear
            </button>

            <div className="mobile-filters">
              <select
                className="select-control"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">
                  All Status
                </option>
                <option value="pending">
                  Pending
                </option>
                <option value="shortlisted">
                  Shortlisted
                </option>
                <option value="hired">
                  Hired
                </option>
                <option value="rejected">
                  Rejected
                </option>
              </select>

              <select
                className="select-control"
                value={jobFilter}
                onChange={(event) => {
                  setJobFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">
                  All Jobs
                </option>

                {uniqueJobs.map((job) => (
                  <option key={job} value={job}>
                    {job}
                  </option>
                ))}
              </select>

              <select
                className="select-control"
                value={dateFilter}
                onChange={(event) => {
                  setDateFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">
                  Any Date
                </option>
                <option value="today">
                  Today
                </option>
                <option value="7days">
                  Last 7 Days
                </option>
                <option value="30days">
                  Last 30 Days
                </option>
              </select>
            </div>

            {showFilters && (
              <div className="mobile-filters" style={{ display: "flex" }}>
                <select
                  className="select-control"
                  value={dateFilter}
                  onChange={(event) => {
                    setDateFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="all">
                    Any Date
                  </option>
                  <option value="today">
                    Today
                  </option>
                  <option value="7days">
                    Last 7 Days
                  </option>
                  <option value="30days">
                    Last 30 Days
                  </option>
                </select>
              </div>
            )}
          </div>

          <div className="results-bar">
            <div className="results-count">
              Showing{" "}
              <strong>
                {filteredApplications.length}
              </strong>{" "}
              application
              {filteredApplications.length !== 1
                ? "s"
                : ""}
            </div>

            <div className="results-count">
              {statistics.rejected} rejected
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              Loading applications...
            </div>
          ) : paginatedApplications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={21} />
              </div>

              <h3>No applications found</h3>

              <p>
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              <div className="table-wrapper">
                <table className="applications-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Job Position</th>
                      <th>Location</th>
                      <th>Match Score</th>
                      <th>Status</th>
                      <th>Applied</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedApplications.map(
                      (application, index) => {
                        const candidate =
                          getCandidateName(application);

                        const status =
                          getStatus(application);

                        const score =
                          getScore(application);

                        return (
                          <tr
                            key={
                              getId(application) ||
                              `application-${index}`
                            }
                          >
                            <td>
                              <div className="candidate-cell">
                                <div className="candidate-avatar">
                                  {getInitials(candidate)}
                                </div>

                                <div>
                                  <div className="candidate-name">
                                    {candidate}
                                  </div>

                                  <div className="candidate-email">
                                    {getCandidateEmail(
                                      application
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="job-cell">
                                <div className="job-title">
                                  {getJobTitle(
                                    application
                                  )}
                                </div>

                                <div className="company-name">
                                  {getCompanyName(
                                    application
                                  )}
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="location-cell">
                                <MapPin size={13} />
                                {getLocation(application)}
                              </div>
                            </td>

                            <td>
                              <div className="score-cell">
                                <div className="score-value">
                                  {score !== null
                                    ? `${score}%`
                                    : "N/A"}
                                </div>

                                {score !== null && (
                                  <div className="score-track">
                                    <div
                                      className="score-fill"
                                      style={{
                                        width: `${score}%`,
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            </td>

                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  status
                                )}`}
                              >
                                {status ===
                                  "hired" ||
                                status === "selected" ||
                                status === "accepted" ? (
                                  <CheckCircle2 size={12} />
                                ) : status ===
                                    "rejected" ||
                                  status === "declined" ? (
                                  <XCircle size={12} />
                                ) : (
                                  <Clock3 size={12} />
                                )}

                                {formatStatus(status)}
                              </span>
                            </td>

                            <td className="date-cell">
                              {formatDate(
                                getAppliedDate(
                                  application
                                )
                              )}
                            </td>

                            <td>
                              <button
                                type="button"
                                className="view-button"
                                title="View application"
                                onClick={() =>
                                  setSelectedApplication(
                                    application
                                  )
                                }
                              >
                                <Eye size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pagination">
                <div className="page-info">
                  Page {currentPage} of {totalPages}
                </div>

                <div className="pagination-controls">
                  <button
                    type="button"
                    className="page-button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage(
                        (page) => page - 1
                      )
                    }
                  >
                    <ChevronLeft size={15} />
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  )
                    .slice(
                      Math.max(0, currentPage - 3),
                      Math.min(
                        totalPages,
                        currentPage + 2
                      )
                    )
                    .map((page) => (
                      <button
                        key={page}
                        type="button"
                        className={`page-button ${
                          currentPage === page
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          setCurrentPage(page)
                        }
                      >
                        {page}
                      </button>
                    ))}

                  <button
                    type="button"
                    className="page-button"
                    disabled={
                      currentPage === totalPages
                    }
                    onClick={() =>
                      setCurrentPage(
                        (page) => page + 1
                      )
                    }
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {selectedApplication && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              setSelectedApplication(null);
            }
          }}
        >
          <div className="modal">
            <div className="modal-header">
              <div className="modal-heading">
                <div className="modal-avatar">
                  {getInitials(
                    getCandidateName(
                      selectedApplication
                    )
                  )}
                </div>

                <div>
                  <h2>
                    {getCandidateName(
                      selectedApplication
                    )}
                  </h2>

                  <p>
                    {getCandidateEmail(
                      selectedApplication
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() =>
                  setSelectedApplication(null)
                }
              >
                <X size={17} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h3 className="detail-section-title">
                  Application Details
                </h3>

                <div className="detail-grid">
                  <div className="detail-item">
                    <div className="detail-label">
                      Job Position
                    </div>

                    <div className="detail-value">
                      {getJobTitle(
                        selectedApplication
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Company
                    </div>

                    <div className="detail-value">
                      {getCompanyName(
                        selectedApplication
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Location
                    </div>

                    <div className="detail-value">
                      {getLocation(
                        selectedApplication
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Applied Date
                    </div>

                    <div className="detail-value">
                      {formatDate(
                        getAppliedDate(
                          selectedApplication
                        )
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Current Status
                    </div>

                    <div className="detail-value">
                      <span
                        className={`status-badge ${getStatusClass(
                          getStatus(
                            selectedApplication
                          )
                        )}`}
                      >
                        {formatStatus(
                          getStatus(
                            selectedApplication
                          )
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Match Score
                    </div>

                    <div className="detail-value">
                      {getScore(
                        selectedApplication
                      ) !== null
                        ? `${getScore(
                            selectedApplication
                          )}%`
                        : "Not available"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">
                  Candidate Contact
                </h3>

                <div className="detail-grid">
                  <div className="detail-item">
                    <div className="detail-label">
                      Email
                    </div>

                    <div className="detail-value">
                      {getCandidateEmail(
                        selectedApplication
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Phone
                    </div>

                    <div className="detail-value">
                      {selectedApplication?.phone ||
                        selectedApplication?.candidate_phone ||
                        selectedApplication?.user?.phone ||
                        "Not available"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">
                  Resume
                </h3>

                <div className="resume-box">
                  <div className="resume-left">
                    <div className="resume-icon">
                      <FileText size={18} />
                    </div>

                    <div>
                      <div className="resume-name">
                        {selectedApplication?.resume_name ||
                          selectedApplication?.resume?.name ||
                          selectedApplication?.resume?.filename ||
                          "Candidate Resume"}
                      </div>

                      <div className="resume-text">
                        Resume attached to application
                      </div>
                    </div>
                  </div>

                  {(
                    selectedApplication?.resume_url ||
                    selectedApplication?.resume?.url
                  ) && (
                    <a
                      href={
                        selectedApplication?.resume_url ||
                        selectedApplication?.resume?.url
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="small-action"
                    >
                      <Eye size={13} />
                      View
                    </a>
                  )}
                </div>
              </div>

              {selectedApplication?.cover_letter && (
                <div className="detail-section">
                  <h3 className="detail-section-title">
                    Cover Letter
                  </h3>

                  <div className="detail-item">
                    <div className="detail-value">
                      {selectedApplication.cover_letter}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <div className="status-actions">
                <button
                  type="button"
                  className="small-action"
                  onClick={() => {
                    const email =
                      getCandidateEmail(
                        selectedApplication
                      );

                    if (
                      email &&
                      email !==
                        "Email not available"
                    ) {
                      window.location.href = `mailto:${email}`;
                    }
                  }}
                >
                  <Mail size={13} />
                  Email
                </button>

                <button
                  type="button"
                  className="small-action success"
                  onClick={() =>
                    updateApplicationStatus(
                      selectedApplication,
                      "shortlisted"
                    )
                  }
                >
                  <CheckCircle2 size={13} />
                  Shortlist
                </button>

                <button
                  type="button"
                  className="small-action danger"
                  onClick={() =>
                    updateApplicationStatus(
                      selectedApplication,
                      "rejected"
                    )
                  }
                >
                  <XCircle size={13} />
                  Reject
                </button>
              </div>

              <button
                type="button"
                className="small-action"
                onClick={() =>
                  setSelectedApplication(null)
                }
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;