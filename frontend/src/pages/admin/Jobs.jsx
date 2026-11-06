import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  Eye,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

const Jobs = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");

  const [selectedJob, setSelectedJob] = useState(null);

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

    if (Array.isArray(data?.jobs)) {
      return data.jobs;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  const getId = (job) =>
    job?.id ||
    job?._id ||
    job?.job_id;

  const getTitle = (job) =>
    job?.title ||
    job?.job_title ||
    job?.name ||
    "Untitled Job";

  const getCompany = (job) => {
    if (typeof job?.company === "string") {
      return job.company;
    }

    return (
      job?.company?.name ||
      job?.company?.company_name ||
      job?.company_name ||
      "Company not specified"
    );
  };

  const getLocation = (job) =>
    job?.location ||
    job?.city ||
    job?.job_location ||
    "Location not specified";

  const getJobType = (job) =>
    job?.job_type ||
    job?.employment_type ||
    job?.type ||
    "Not specified";

  const getExperience = (job) =>
    job?.experience ||
    job?.experience_level ||
    job?.required_experience ||
    "Not specified";

  const getSalary = (job) =>
    job?.salary ||
    job?.salary_range ||
    job?.package ||
    job?.ctc ||
    "Not specified";

  const getDescription = (job) =>
    job?.description ||
    job?.job_description ||
    "No job description available.";

  const getSkills = (job) => {
    const skills =
      job?.skills ||
      job?.required_skills ||
      job?.technical_skills ||
      [];

    if (Array.isArray(skills)) {
      return skills;
    }

    if (typeof skills === "string") {
      return skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }

    return [];
  };

  const getApplications = (job) =>
    Number(
      job?.applications_count ??
        job?.application_count ??
        job?.total_applications ??
        job?.applicants_count ??
        0
    ) || 0;

  const getCreatedDate = (job) =>
    job?.created_at ||
    job?.posted_at ||
    job?.date_posted ||
    job?.createdAt;

  const getDeadline = (job) =>
    job?.deadline ||
    job?.application_deadline ||
    job?.closing_date;

  const getStatus = (job) => {
    if (job?.is_active === false) {
      return "closed";
    }

    return String(
      job?.status ||
        job?.job_status ||
        "active"
    ).toLowerCase();
  };

  const getStatusLabel = (status) => {
    const value = String(status || "").replaceAll("_", " ");

    return value.replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
  };

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (
      value === "active" ||
      value === "open" ||
      value === "published"
    ) {
      return "status-success";
    }

    if (
      value === "pending" ||
      value === "draft" ||
      value === "under review" ||
      value === "under_review"
    ) {
      return "status-warning";
    }

    if (
      value === "closed" ||
      value === "inactive" ||
      value === "expired" ||
      value === "rejected"
    ) {
      return "status-danger";
    }

    return "status-info";
  };

  const getInitials = (value) => {
    const words = String(value || "Company")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  };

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

  const fetchJobs = useCallback(async () => {
    const endpoints = [
      "/api/admin/jobs/",
      "/api/jobs/",
      "/api/recruiters/jobs/",
    ];

    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "GET",
            headers: getHeaders(),
          }
        );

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

    throw (
      lastError ||
      new Error("Unable to load jobs")
    );
  }, [getHeaders]);

  const loadJobs = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await fetchJobs();

        setJobs(data);
        setCurrentPage(1);
      } catch (err) {
        console.error("Jobs error:", err);

        setError(
          "Unable to load jobs. Please make sure the Django server is running."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchJobs]
  );

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const statistics = useMemo(() => {
    const total = jobs.length;

    const active = jobs.filter((job) => {
      const status = getStatus(job);

      return (
        status === "active" ||
        status === "open" ||
        status === "published"
      );
    }).length;

    const pending = jobs.filter((job) => {
      const status = getStatus(job);

      return (
        status === "pending" ||
        status === "draft" ||
        status === "under review" ||
        status === "under_review"
      );
    }).length;

    const closed = jobs.filter((job) => {
      const status = getStatus(job);

      return (
        status === "closed" ||
        status === "inactive" ||
        status === "expired" ||
        status === "rejected"
      );
    }).length;

    const applications = jobs.reduce(
      (totalApplications, job) =>
        totalApplications +
        getApplications(job),
      0
    );

    return {
      total,
      active,
      pending,
      closed,
      applications,
    };
  }, [jobs]);

  const jobTypes = useMemo(() => {
    return [
      ...new Set(
        jobs
          .map((job) => getJobType(job))
          .filter(
            (value) =>
              value &&
              value !== "Not specified"
          )
      ),
    ].sort();
  }, [jobs]);

  const experienceLevels = useMemo(() => {
    return [
      ...new Set(
        jobs
          .map((job) => getExperience(job))
          .filter(
            (value) =>
              value &&
              value !== "Not specified"
          )
      ),
    ].sort();
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const title =
        getTitle(job).toLowerCase();

      const company =
        getCompany(job).toLowerCase();

      const location =
        getLocation(job).toLowerCase();

      const matchesSearch =
        !query ||
        title.includes(query) ||
        company.includes(query) ||
        location.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (() => {
          const status = getStatus(job);

          if (statusFilter === "active") {
            return (
              status === "active" ||
              status === "open" ||
              status === "published"
            );
          }

          if (statusFilter === "pending") {
            return (
              status === "pending" ||
              status === "draft" ||
              status === "under review" ||
              status === "under_review"
            );
          }

          if (statusFilter === "closed") {
            return (
              status === "closed" ||
              status === "inactive" ||
              status === "expired" ||
              status === "rejected"
            );
          }

          return true;
        })();

      const matchesType =
        jobTypeFilter === "all" ||
        getJobType(job) === jobTypeFilter;

      const matchesExperience =
        experienceFilter === "all" ||
        getExperience(job) ===
          experienceFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesExperience
      );
    });
  }, [
    jobs,
    search,
    statusFilter,
    jobTypeFilter,
    experienceFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredJobs.length /
        itemsPerPage
    )
  );

  const paginatedJobs = useMemo(() => {
    const start =
      (currentPage - 1) *
      itemsPerPage;

    return filteredJobs.slice(
      start,
      start + itemsPerPage
    );
  }, [
    filteredJobs,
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
    setJobTypeFilter("all");
    setExperienceFilter("all");
    setCurrentPage(1);
  };

  const deleteJob = async (job) => {
    const id = getId(job);

    if (!id) {
      setError("Job ID is not available.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${getTitle(
        job
      )}"?`
    );

    if (!confirmed) return;

    try {
      setError("");

      const endpoints = [
        `/api/admin/jobs/${id}/`,
        `/api/jobs/${id}/`,
      ];

      let success = false;
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "DELETE",
              headers: getHeaders(),
            }
          );

          if (!response.ok) {
            lastError = new Error(
              `${endpoint} returned ${response.status}`
            );
            continue;
          }

          success = true;
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!success) {
        throw (
          lastError ||
          new Error("Unable to delete job")
        );
      }

      setJobs((previous) =>
        previous.filter(
          (item) => getId(item) !== id
        )
      );

      setSelectedJob(null);
    } catch (err) {
      console.error(
        "Delete job error:",
        err
      );

      setError(
        "Unable to delete job. Please check the Django API."
      );
    }
  };

  const updateJobStatus = async (
    job,
    newStatus
  ) => {
    const id = getId(job);

    if (!id) {
      setError("Job ID is not available.");
      return;
    }

    try {
      setError("");

      const endpoints = [
        `/api/admin/jobs/${id}/`,
        `/api/jobs/${id}/`,
      ];

      let success = false;
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "PATCH",
              headers: getHeaders(),
              body: JSON.stringify({
                status: newStatus,
                is_active:
                  newStatus === "active",
              }),
            }
          );

          if (!response.ok) {
            lastError = new Error(
              `${endpoint} returned ${response.status}`
            );
            continue;
          }

          success = true;
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!success) {
        throw (
          lastError ||
          new Error(
            "Unable to update job status"
          )
        );
      }

      setJobs((previous) =>
        previous.map((item) => {
          if (getId(item) !== id) {
            return item;
          }

          return {
            ...item,
            status: newStatus,
            is_active:
              newStatus === "active",
          };
        })
      );

      setSelectedJob((previous) => {
        if (
          !previous ||
          getId(previous) !== id
        ) {
          return previous;
        }

        return {
          ...previous,
          status: newStatus,
          is_active:
            newStatus === "active",
        };
      });
    } catch (err) {
      console.error(
        "Update job status error:",
        err
      );

      setError(
        "Unable to update job status."
      );
    }
  };

  return (
    <div className="admin-jobs-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-jobs-page {
          min-height: calc(100vh - 70px);
          padding: 30px;
          background: #f6f7f9;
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

        .jobs-container {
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

        .page-heading h1 {
          margin: 0;
          color: #111827;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .page-heading p {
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
          border: 1px solid #d1d5db;
          border-radius: 8px;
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
          border-color: #111827;
          color: #ffffff;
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
          padding: 17px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
        }

        .stat-icon {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: #f3f4f6;
          color: #111827;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-value {
          margin-top: 13px;
          color: #111827;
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
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        .main-card {
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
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
          position: relative;
          flex: 1;
          min-width: 250px;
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
          padding: 0 13px 0 38px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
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
          min-width: 140px;
          height: 40px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          outline: none;
          background: #ffffff;
          color: #374151;
          cursor: pointer;
          font-size: 13px;
        }

        .select-control:focus {
          border-color: #6b7280;
        }

        .clear-button {
          height: 40px;
          padding: 0 11px;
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

        .results-bar {
          min-height: 48px;
          padding: 11px 17px;
          border-bottom: 1px solid #f0f1f3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .results-text {
          color: #6b7280;
          font-size: 12px;
        }

        .results-text strong {
          color: #111827;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .jobs-table {
          width: 100%;
          min-width: 1100px;
          border-collapse: collapse;
        }

        .jobs-table th {
          padding: 12px 17px;
          background: #fafafa;
          border-bottom: 1px solid #e5e7eb;
          color: #6b7280;
          text-align: left;
          white-space: nowrap;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 0.55px;
          text-transform: uppercase;
        }

        .jobs-table td {
          padding: 14px 17px;
          border-bottom: 1px solid #f0f1f3;
          color: #374151;
          vertical-align: middle;
          font-size: 13px;
        }

        .jobs-table tbody tr:hover {
          background: #fafafa;
        }

        .jobs-table tbody tr:last-child td {
          border-bottom: none;
        }

        .job-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 245px;
        }

        .job-icon {
          width: 39px;
          height: 39px;
          flex: 0 0 39px;
          border-radius: 8px;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .job-title {
          max-width: 220px;
          overflow: hidden;
          color: #111827;
          font-weight: 650;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .job-company {
          max-width: 220px;
          margin-top: 3px;
          overflow: hidden;
          color: #9ca3af;
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .location-cell {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #6b7280;
          white-space: nowrap;
        }

        .job-type {
          color: #374151;
          font-weight: 550;
          white-space: nowrap;
        }

        .experience {
          color: #6b7280;
          white-space: nowrap;
        }

        .applications {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #374151;
          font-weight: 650;
        }

        .date-cell {
          color: #6b7280;
          white-space: nowrap;
          font-size: 12px;
        }

        .status-badge {
          min-height: 25px;
          padding: 4px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          font-size: 11px;
          font-weight: 650;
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

        .status-info {
          background: #f3f4f6;
          color: #374151;
        }

        .action-cell {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .icon-button {
          width: 32px;
          height: 32px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: #ffffff;
          color: #4b5563;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .icon-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .icon-button.danger:hover {
          background: #fef2f2;
          border-color: #fecaca;
          color: #991b1b;
        }

        .loading-state {
          padding: 55px 20px;
          color: #9ca3af;
          text-align: center;
          font-size: 13px;
        }

        .empty-state {
          padding: 60px 20px;
          color: #9ca3af;
          text-align: center;
        }

        .empty-icon {
          width: 46px;
          height: 46px;
          margin: 0 auto 12px;
          border-radius: 9px;
          background: #f3f4f6;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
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
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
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
          padding: 20px;
          background: rgba(17, 24, 39, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal {
          width: 100%;
          max-width: 720px;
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

        .modal-job {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .modal-icon {
          width: 46px;
          height: 46px;
          border-radius: 9px;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-heading h2 {
          margin: 0;
          color: #111827;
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
          color: #111827;
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 0.45px;
          text-transform: uppercase;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .detail-item {
          padding: 12px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fafafa;
        }

        .detail-label {
          color: #9ca3af;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.35px;
          text-transform: uppercase;
        }

        .detail-value {
          margin-top: 5px;
          color: #374151;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.5;
          word-break: break-word;
        }

        .description-box {
          padding: 13px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fafafa;
          color: #4b5563;
          font-size: 13px;
          line-height: 1.7;
        }

        .skills-list {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .skill {
          padding: 5px 9px;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #f9fafb;
          color: #4b5563;
          font-size: 11px;
          font-weight: 600;
        }

        .modal-footer {
          padding: 14px 20px;
          border-top: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .footer-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .small-button {
          height: 34px;
          padding: 0 11px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 650;
        }

        .small-button:hover {
          background: #f9fafb;
        }

        .small-button.success {
          background: #f0fdf4;
          border-color: #bbf7d0;
          color: #166534;
        }

        .small-button.danger {
          background: #fef2f2;
          border-color: #fecaca;
          color: #991b1b;
        }

        .spinner {
          animation: adminJobsSpin 0.9s linear infinite;
        }

        @keyframes adminJobsSpin {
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
          .admin-jobs-page {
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
        }

        @media (max-width: 650px) {
          .admin-jobs-page {
            padding: 18px;
          }

          .page-heading h1 {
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

          .select-control {
            display: block !important;
            width: 100%;
          }

          .toolbar {
            padding: 13px;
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

          .footer-actions {
            width: 100%;
          }

          .small-button {
            flex: 1;
          }
        }
      `}</style>

      <div className="jobs-container">
        <div className="page-header">
          <div className="page-heading">
            <h1>Jobs</h1>
            <p>
              Manage job postings, review activity,
              and control job status.
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="action-button"
              onClick={() => loadJobs(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={
                  refreshing ? "spinner" : ""
                }
              />
              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>

            <button
              type="button"
              className="action-button primary"
              onClick={() =>
                navigate("/admin/jobs/create")
              }
            >
              <Plus size={16} />
              Add Job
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
            <div className="stat-icon">
              <BriefcaseBusiness size={19} />
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : statistics.total}
            </div>

            <div className="stat-label">
              Total Jobs
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <CheckCircle2 size={19} />
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : statistics.active}
            </div>

            <div className="stat-label">
              Active Jobs
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Clock3 size={19} />
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : statistics.pending}
            </div>

            <div className="stat-label">
              Pending Jobs
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <XCircle size={19} />
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : statistics.closed}
            </div>

            <div className="stat-label">
              Closed Jobs
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Users size={19} />
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : statistics.applications}
            </div>

            <div className="stat-label">
              Applications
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
                placeholder="Search job title, company or location..."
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
              <option value="active">
                Active
              </option>
              <option value="pending">
                Pending
              </option>
              <option value="closed">
                Closed
              </option>
            </select>

            <select
              className="select-control"
              value={jobTypeFilter}
              onChange={(event) => {
                setJobTypeFilter(
                  event.target.value
                );
                setCurrentPage(1);
              }}
            >
              <option value="all">
                All Job Types
              </option>

              {jobTypes.map((type) => (
                <option
                  key={type}
                  value={type}
                >
                  {type}
                </option>
              ))}
            </select>

            <select
              className="select-control"
              value={experienceFilter}
              onChange={(event) => {
                setExperienceFilter(
                  event.target.value
                );
                setCurrentPage(1);
              }}
            >
              <option value="all">
                All Experience
              </option>

              {experienceLevels.map(
                (level) => (
                  <option
                    key={level}
                    value={level}
                  >
                    {level}
                  </option>
                )
              )}
            </select>

            <button
              type="button"
              className="clear-button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

          <div className="results-bar">
            <div className="results-text">
              Showing{" "}
              <strong>
                {filteredJobs.length}
              </strong>{" "}
              job
              {filteredJobs.length === 1
                ? ""
                : "s"}
            </div>

            <div className="results-text">
              {statistics.active} active
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              Loading jobs...
            </div>
          ) : paginatedJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <BriefcaseBusiness size={21} />
              </div>

              <h3>
                No jobs found
              </h3>

              <p>
                Try changing your search or
                filters.
              </p>
            </div>
          ) : (
            <>
              <div className="table-wrapper">
                <table className="jobs-table">
                  <thead>
                    <tr>
                      <th>Job</th>
                      <th>Location</th>
                      <th>Job Type</th>
                      <th>Experience</th>
                      <th>Applications</th>
                      <th>Status</th>
                      <th>Posted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedJobs.map(
                      (job, index) => {
                        const status =
                          getStatus(job);

                        const title =
                          getTitle(job);

                        return (
                          <tr
                            key={
                              getId(job) ||
                              `job-${index}`
                            }
                          >
                            <td>
                              <div className="job-cell">
                                <div className="job-icon">
                                  <BriefcaseBusiness
                                    size={18}
                                  />
                                </div>

                                <div>
                                  <div className="job-title">
                                    {title}
                                  </div>

                                  <div className="job-company">
                                    {getCompany(
                                      job
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="location-cell">
                                <MapPin
                                  size={13}
                                />
                                {getLocation(
                                  job
                                )}
                              </div>
                            </td>

                            <td>
                              <div className="job-type">
                                {getJobType(
                                  job
                                )}
                              </div>
                            </td>

                            <td>
                              <div className="experience">
                                {getExperience(
                                  job
                                )}
                              </div>
                            </td>

                            <td>
                              <div className="applications">
                                <Users
                                  size={13}
                                />
                                {getApplications(
                                  job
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
                                  "active" ||
                                status === "open" ||
                                status ===
                                  "published" ? (
                                  <CheckCircle2
                                    size={12}
                                  />
                                ) : status ===
                                    "closed" ||
                                  status ===
                                    "inactive" ||
                                  status ===
                                    "expired" ? (
                                  <XCircle
                                    size={12}
                                  />
                                ) : (
                                  <Clock3
                                    size={12}
                                  />
                                )}

                                {getStatusLabel(
                                  status
                                )}
                              </span>
                            </td>

                            <td className="date-cell">
                              {formatDate(
                                getCreatedDate(
                                  job
                                )
                              )}
                            </td>

                            <td>
                              <div className="action-cell">
                                <button
                                  type="button"
                                  className="icon-button"
                                  title="View job"
                                  onClick={() =>
                                    setSelectedJob(
                                      job
                                    )
                                  }
                                >
                                  <Eye
                                    size={15}
                                  />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button"
                                  title="Edit job"
                                  onClick={() =>
                                    navigate(
                                      `/admin/jobs/${getId(
                                        job
                                      )}/edit`
                                    )
                                  }
                                >
                                  <Edit3
                                    size={15}
                                  />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button danger"
                                  title="Delete job"
                                  onClick={() =>
                                    deleteJob(
                                      job
                                    )
                                  }
                                >
                                  <Trash2
                                    size={15}
                                  />
                                </button>
                              </div>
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
                  Page {currentPage} of{" "}
                  {totalPages}
                </div>

                <div className="pagination-controls">
                  <button
                    type="button"
                    className="page-button"
                    disabled={
                      currentPage === 1
                    }
                    onClick={() =>
                      setCurrentPage(
                        (page) => page - 1
                      )
                    }
                  >
                    <ChevronLeft size={15} />
                  </button>

                  {Array.from(
                    {
                      length: totalPages,
                    },
                    (_, index) =>
                      index + 1
                  )
                    .slice(
                      Math.max(
                        0,
                        currentPage - 3
                      ),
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
                          currentPage ===
                          page
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          setCurrentPage(
                            page
                          )
                        }
                      >
                        {page}
                      </button>
                    ))}

                  <button
                    type="button"
                    className="page-button"
                    disabled={
                      currentPage ===
                      totalPages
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

      {selectedJob && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedJob(null);
            }
          }}
        >
          <div className="modal">
            <div className="modal-header">
              <div className="modal-job">
                <div className="modal-icon">
                  <BriefcaseBusiness
                    size={21}
                  />
                </div>

                <div className="modal-heading">
                  <h2>
                    {getTitle(selectedJob)}
                  </h2>

                  <p>
                    {getCompany(
                      selectedJob
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() =>
                  setSelectedJob(null)
                }
              >
                <X size={17} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h3 className="detail-section-title">
                  Job Information
                </h3>

                <div className="detail-grid">
                  <div className="detail-item">
                    <div className="detail-label">
                      Company
                    </div>

                    <div className="detail-value">
                      {getCompany(
                        selectedJob
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Location
                    </div>

                    <div className="detail-value">
                      {getLocation(
                        selectedJob
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Job Type
                    </div>

                    <div className="detail-value">
                      {getJobType(
                        selectedJob
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Experience
                    </div>

                    <div className="detail-value">
                      {getExperience(
                        selectedJob
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Salary
                    </div>

                    <div className="detail-value">
                      {getSalary(selectedJob)}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Applications
                    </div>

                    <div className="detail-value">
                      {getApplications(
                        selectedJob
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Posted
                    </div>

                    <div className="detail-value">
                      {formatDate(
                        getCreatedDate(
                          selectedJob
                        )
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Deadline
                    </div>

                    <div className="detail-value">
                      {formatDate(
                        getDeadline(
                          selectedJob
                        )
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      Status
                    </div>

                    <div className="detail-value">
                      <span
                        className={`status-badge ${getStatusClass(
                          getStatus(
                            selectedJob
                          )
                        )}`}
                      >
                        {getStatusLabel(
                          getStatus(
                            selectedJob
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">
                  Required Skills
                </h3>

                {getSkills(selectedJob)
                  .length > 0 ? (
                  <div className="skills-list">
                    {getSkills(
                      selectedJob
                    ).map(
                      (skill, index) => (
                        <span
                          className="skill"
                          key={`${skill}-${index}`}
                        >
                          {skill}
                        </span>
                      )
                    )}
                  </div>
                ) : (
                  <div className="description-box">
                    No skills specified.
                  </div>
                )}
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">
                  Job Description
                </h3>

                <div className="description-box">
                  {getDescription(
                    selectedJob
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <div className="footer-actions">
                <button
                  type="button"
                  className="small-button"
                  onClick={() =>
                    navigate(
                      `/admin/jobs/${getId(
                        selectedJob
                      )}/edit`
                    )
                  }
                >
                  <Edit3 size={13} />
                  Edit
                </button>

                {getStatus(
                  selectedJob
                ) === "active" ||
                getStatus(
                  selectedJob
                ) === "open" ||
                getStatus(
                  selectedJob
                ) === "published" ? (
                  <button
                    type="button"
                    className="small-button danger"
                    onClick={() =>
                      updateJobStatus(
                        selectedJob,
                        "closed"
                      )
                    }
                  >
                    <XCircle size={13} />
                    Close Job
                  </button>
                ) : (
                  <button
                    type="button"
                    className="small-button success"
                    onClick={() =>
                      updateJobStatus(
                        selectedJob,
                        "active"
                      )
                    }
                  >
                    <CheckCircle2
                      size={13}
                    />
                    Activate
                  </button>
                )}

                <button
                  type="button"
                  className="small-button danger"
                  onClick={() =>
                    deleteJob(selectedJob)
                  }
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </div>

              <button
                type="button"
                className="small-button"
                onClick={() =>
                  setSelectedJob(null)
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

export default Jobs;