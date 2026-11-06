import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Eye,
  Trash2,
  Download,
  X,
  User,
  Mail,
  Phone,
  CalendarDays,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Resumes = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedResume, setSelectedResume] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

  const [error, setError] = useState("");

  const getToken = () => {
    return (
      localStorage.getItem("access_token") ||
      localStorage.getItem("access") ||
      localStorage.getItem("token")
    );
  };

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    };
  };

  const normalizeResume = (item, index) => {
    const candidate =
      item?.candidate ||
      item?.job_seeker ||
      item?.user ||
      item?.profile ||
      {};

    const candidateName =
      item?.candidate_name ||
      item?.job_seeker_name ||
      item?.full_name ||
      candidate?.full_name ||
      [candidate?.first_name, candidate?.last_name]
        .filter(Boolean)
        .join(" ") ||
      item?.name ||
      "Unknown Candidate";

    const candidateEmail =
      item?.candidate_email ||
      item?.email ||
      candidate?.email ||
      "";

    const candidatePhone =
      item?.candidate_phone ||
      item?.phone ||
      candidate?.phone ||
      "";

    const fileUrl =
      item?.file_url ||
      item?.resume_url ||
      item?.file ||
      item?.url ||
      "";

    const statusValue =
      item?.status ||
      item?.resume_status ||
      item?.screening_status ||
      "pending";

    return {
      ...item,
      id:
        item?.id ||
        item?._id ||
        item?.resume_id ||
        `resume-${index + 1}`,

      candidateName,
      candidateEmail,
      candidatePhone,

      title:
        item?.title ||
        item?.resume_title ||
        item?.file_name ||
        "Resume",

      fileName:
        item?.file_name ||
        item?.filename ||
        item?.name ||
        "Resume.pdf",

      fileUrl,

      status: String(statusValue).toLowerCase(),

      uploadedAt:
        item?.uploaded_at ||
        item?.created_at ||
        item?.upload_date ||
        item?.createdAt ||
        null,

      skills:
        item?.skills ||
        item?.extracted_skills ||
        item?.matched_skills ||
        [],

      experience:
        item?.experience ||
        item?.years_of_experience ||
        item?.total_experience ||
        "",

      education:
        item?.education ||
        item?.highest_education ||
        "",

      jobTitle:
        item?.job_title ||
        item?.applied_job ||
        item?.position ||
        "",
    };
  };

  const extractList = (data) => {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.resumes)) return data.resumes;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;

    return [];
  };

  const fetchResumes = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const endpoints = [
        "/api/admin/resumes/",
        "/api/resumes/",
        "/api/job-seeker/resumes/",
      ];

      let successfulData = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(`${API_BASE}${endpoint}`, {
            method: "GET",
            headers: getHeaders(),
          });

          if (!response.ok) {
            continue;
          }

          const data = await response.json();
          successfulData = data;
          break;
        } catch {
          continue;
        }
      }

      if (successfulData === null) {
        throw new Error(
          "Unable to load resumes. Please check that the Django server is running."
        );
      }

      const list = extractList(successfulData);

      setResumes(list.map(normalizeResume));
      setCurrentPage(1);
    } catch (err) {
      console.error("Resume fetch error:", err);

      setError(
        err?.message ||
          "Unable to load resumes. Please try again."
      );

      setResumes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return String(dateValue);
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    const value = String(status || "pending").toLowerCase();

    if (value === "approved" || value === "active") {
      return "Approved";
    }

    if (value === "shortlisted") {
      return "Shortlisted";
    }

    if (value === "rejected") {
      return "Rejected";
    }

    if (value === "reviewed") {
      return "Reviewed";
    }

    return "Pending";
  };

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "approved" || value === "active") {
      return "status-approved";
    }

    if (value === "shortlisted") {
      return "status-shortlisted";
    }

    if (value === "rejected") {
      return "status-rejected";
    }

    if (value === "reviewed") {
      return "status-reviewed";
    }

    return "status-pending";
  };

  const getStatusIcon = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "approved" || value === "active") {
      return <CheckCircle2 size={14} />;
    }

    if (value === "shortlisted") {
      return <CheckCircle2 size={14} />;
    }

    if (value === "rejected") {
      return <XCircle size={14} />;
    }

    if (value === "reviewed") {
      return <Eye size={14} />;
    }

    return <Clock3 size={14} />;
  };

  const filteredResumes = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return resumes.filter((resume) => {
      const matchesSearch =
        !search ||
        String(resume.candidateName || "")
          .toLowerCase()
          .includes(search) ||
        String(resume.candidateEmail || "")
          .toLowerCase()
          .includes(search) ||
        String(resume.fileName || "")
          .toLowerCase()
          .includes(search) ||
        String(resume.jobTitle || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        String(resume.status).toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [resumes, searchTerm, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredResumes.length / itemsPerPage)
  );

  const paginatedResumes = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;

    return filteredResumes.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [filteredResumes, currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const statistics = useMemo(() => {
    const total = resumes.length;

    const approved = resumes.filter((resume) =>
      ["approved", "active"].includes(
        String(resume.status).toLowerCase()
      )
    ).length;

    const pending = resumes.filter((resume) =>
      ["pending", ""].includes(
        String(resume.status).toLowerCase()
      )
    ).length;

    const rejected = resumes.filter(
      (resume) =>
        String(resume.status).toLowerCase() === "rejected"
    ).length;

    return {
      total,
      approved,
      pending,
      rejected,
    };
  }, [resumes]);

  const handleView = (resume) => {
    setSelectedResume(resume);
    setShowDetails(true);
  };

  const handleDownload = (resume) => {
    if (!resume.fileUrl) {
      alert("Resume file is not available.");
      return;
    }

    const url = String(resume.fileUrl).startsWith("http")
      ? resume.fileUrl
      : `${API_BASE}${resume.fileUrl}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the resume of ${resume.candidateName}?`
    );

    if (!confirmed) return;

    const token = getToken();

    const endpoints = [
      `/api/admin/resumes/${resume.id}/`,
      `/api/resumes/${resume.id}/`,
    ];

    let deleted = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "DELETE",
          headers: getHeaders(),
        });

        if (response.ok || response.status === 204) {
          deleted = true;
          break;
        }
      } catch {
        // Try next endpoint.
      }
    }

    if (deleted) {
      setResumes((previous) =>
        previous.filter((item) => item.id !== resume.id)
      );

      if (selectedResume?.id === resume.id) {
        setSelectedResume(null);
        setShowDetails(false);
      }
    } else {
      alert(
        token
          ? "Unable to delete this resume. Please check the backend API."
          : "Authentication token is missing. Please login again."
      );
    }
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedResume(null);
  };

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-resumes-page {
          min-height: 100%;
          padding: 28px;
          background: #f6f7f9;
          color: #111827;
        }

        .resumes-container {
          max-width: 1450px;
          margin: 0 auto;
        }

        .page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 26px;
        }

        .page-title-wrap h1 {
          margin: 0 0 7px;
          font-size: 25px;
          line-height: 1.2;
          font-weight: 700;
          letter-spacing: -0.4px;
        }

        .page-title-wrap p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .refresh-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 40px;
          padding: 0 15px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .refresh-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .refresh-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spin {
          animation: spin 0.9s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 14px;
          min-height: 105px;
          padding: 19px;
          border: 1px solid #e5e7eb;
          border-radius: 9px;
          background: #ffffff;
          box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        }

        .stat-icon {
          width: 44px;
          height: 44px;
          flex: 0 0 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .stat-content span {
          display: block;
          margin-bottom: 5px;
          color: #6b7280;
          font-size: 12px;
          font-weight: 500;
        }

        .stat-content strong {
          display: block;
          color: #111827;
          font-size: 23px;
          font-weight: 700;
        }

        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 15px;
          border: 1px solid #e5e7eb;
          border-radius: 9px 9px 0 0;
          background: #ffffff;
        }

        .search-box {
          position: relative;
          width: min(430px, 100%);
        }

        .search-box svg {
          position: absolute;
          top: 50%;
          left: 13px;
          color: #9ca3af;
          transform: translateY(-50%);
          pointer-events: none;
        }

        .search-box input {
          width: 100%;
          height: 40px;
          padding: 0 14px 0 39px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          outline: none;
          background: #ffffff;
          color: #111827;
          font-size: 13px;
        }

        .search-box input:focus {
          border-color: #9ca3af;
          box-shadow: 0 0 0 3px rgba(107, 114, 128, 0.08);
        }

        .filter-select {
          height: 40px;
          min-width: 150px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          outline: none;
          background: #ffffff;
          color: #374151;
          font-size: 13px;
          cursor: pointer;
        }

        .filter-select:focus {
          border-color: #9ca3af;
        }

        .toolbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .table-card {
          overflow: hidden;
          border: 1px solid #e5e7eb;
          border-top: 0;
          border-radius: 0 0 9px 9px;
          background: #ffffff;
          box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .resumes-table {
          width: 100%;
          min-width: 920px;
          border-collapse: collapse;
        }

        .resumes-table th {
          padding: 13px 16px;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
          color: #6b7280;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-align: left;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .resumes-table td {
          padding: 15px 16px;
          border-bottom: 1px solid #f0f1f3;
          color: #374151;
          font-size: 13px;
          vertical-align: middle;
        }

        .resumes-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .resumes-table tbody tr:hover {
          background: #fafafa;
        }

        .candidate-cell {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 200px;
        }

        .candidate-avatar {
          width: 37px;
          height: 37px;
          flex: 0 0 37px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #4b5563;
          font-size: 13px;
          font-weight: 700;
        }

        .candidate-info strong {
          display: block;
          max-width: 210px;
          overflow: hidden;
          color: #111827;
          font-size: 13px;
          font-weight: 600;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .candidate-info span {
          display: block;
          max-width: 210px;
          margin-top: 3px;
          overflow: hidden;
          color: #9ca3af;
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .file-cell {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .file-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: #f9fafb;
          color: #4b5563;
        }

        .file-info strong {
          display: block;
          max-width: 210px;
          overflow: hidden;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .file-info span {
          display: block;
          margin-top: 3px;
          color: #9ca3af;
          font-size: 11px;
        }

        .job-text {
          color: #4b5563;
          font-size: 12px;
        }

        .date-cell {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #6b7280;
          font-size: 12px;
          white-space: nowrap;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 26px;
          padding: 0 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
        }

        .status-approved {
          background: #f0fdf4;
          color: #166534;
        }

        .status-shortlisted {
          background: #f0fdf4;
          color: #166534;
        }

        .status-pending {
          background: #fefce8;
          color: #854d0e;
        }

        .status-rejected {
          background: #fef2f2;
          color: #991b1b;
        }

        .status-reviewed {
          background: #f3f4f6;
          color: #374151;
        }

        .actions {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .icon-button {
          width: 33px;
          height: 33px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #ffffff;
          color: #6b7280;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .icon-button:hover {
          border-color: #d1d5db;
          background: #f9fafb;
          color: #111827;
        }

        .icon-button.delete:hover {
          border-color: #fecaca;
          background: #fef2f2;
          color: #b91c1c;
        }

        .empty-state {
          padding: 70px 20px;
          text-align: center;
        }

        .empty-icon {
          width: 52px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 13px;
          border-radius: 10px;
          background: #f3f4f6;
          color: #9ca3af;
        }

        .empty-state h3 {
          margin: 0 0 6px;
          color: #374151;
          font-size: 15px;
        }

        .empty-state p {
          max-width: 400px;
          margin: 0 auto;
          color: #9ca3af;
          font-size: 12px;
          line-height: 1.6;
        }

        .error-box {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
          padding: 13px 15px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #991b1b;
          font-size: 13px;
        }

        .pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 14px 16px;
          border-top: 1px solid #e5e7eb;
          background: #ffffff;
        }

        .pagination-info {
          color: #6b7280;
          font-size: 12px;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .page-button {
          min-width: 31px;
          height: 31px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 8px;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #ffffff;
          color: #4b5563;
          font-size: 12px;
          cursor: pointer;
        }

        .page-button:hover:not(:disabled) {
          background: #f9fafb;
          border-color: #d1d5db;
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

        .loading-state {
          padding: 70px 20px;
          text-align: center;
        }

        .loading-spinner {
          width: 28px;
          height: 28px;
          margin: 0 auto 12px;
          border: 3px solid #e5e7eb;
          border-top-color: #374151;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .loading-state p {
          margin: 0;
          color: #6b7280;
          font-size: 13px;
        }

        .modal-overlay {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(17, 24, 39, 0.45);
        }

        .modal {
          width: min(650px, 100%);
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          border-radius: 10px;
          background: #ffffff;
          box-shadow: 0 20px 50px rgba(17, 24, 39, 0.18);
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 18px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .modal-title-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .modal-title h2 {
          margin: 0;
          color: #111827;
          font-size: 16px;
        }

        .modal-title p {
          margin: 3px 0 0;
          color: #9ca3af;
          font-size: 11px;
        }

        .close-button {
          width: 34px;
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
        }

        .close-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .modal-body {
          padding: 20px;
        }

        .profile-summary {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 22px;
          padding: 15px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fafafa;
        }

        .large-avatar {
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 50px;
          border-radius: 9px;
          background: #e5e7eb;
          color: #374151;
          font-size: 16px;
          font-weight: 700;
        }

        .profile-summary h3 {
          margin: 0 0 4px;
          color: #111827;
          font-size: 15px;
        }

        .profile-summary p {
          margin: 0;
          color: #6b7280;
          font-size: 12px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .detail-item {
          padding: 13px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #ffffff;
        }

        .detail-label {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 6px;
          color: #9ca3af;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .detail-value {
          color: #374151;
          font-size: 12px;
          font-weight: 500;
          line-height: 1.5;
          word-break: break-word;
        }

        .skills-section {
          margin-top: 16px;
        }

        .skills-section h4 {
          margin: 0 0 10px;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
        }

        .skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .skill-tag {
          padding: 5px 9px;
          border: 1px solid #e5e7eb;
          border-radius: 5px;
          background: #f9fafb;
          color: #4b5563;
          font-size: 11px;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          padding: 15px 20px;
          border-top: 1px solid #e5e7eb;
        }

        .modal-action {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 37px;
          padding: 0 13px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .modal-action:hover {
          background: #f9fafb;
        }

        .modal-action.primary {
          border-color: #111827;
          background: #111827;
          color: #ffffff;
        }

        .modal-action.primary:hover {
          background: #1f2937;
        }

        @media (max-width: 1050px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 760px) {
          .admin-resumes-page {
            padding: 20px 15px;
          }

          .page-header {
            flex-direction: column;
          }

          .toolbar {
            align-items: stretch;
            flex-direction: column;
          }

          .search-box {
            width: 100%;
          }

          .toolbar-right {
            width: 100%;
          }

          .filter-select {
            width: 100%;
          }

          .pagination {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 560px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .page-title-wrap h1 {
            font-size: 22px;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .modal-overlay {
            padding: 10px;
          }

          .modal {
            max-height: calc(100vh - 20px);
          }

          .modal-footer {
            flex-direction: column;
          }

          .modal-action {
            width: 100%;
          }
        }
      `}</style>

      <main className="admin-resumes-page">
        <div className="resumes-container">

          {/* Header */}
          <div className="page-header">
            <div className="page-title-wrap">
              <h1>Resume Management</h1>
              <p>
                Review and manage resumes submitted by job seekers.
              </p>
            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={() => fetchResumes(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="error-box">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* Statistics */}
          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon">
                <FileText size={20} />
              </div>

              <div className="stat-content">
                <span>Total Resumes</span>
                <strong>{statistics.total}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <CheckCircle2 size={20} />
              </div>

              <div className="stat-content">
                <span>Approved</span>
                <strong>{statistics.approved}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Clock3 size={20} />
              </div>

              <div className="stat-content">
                <span>Pending Review</span>
                <strong>{statistics.pending}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <XCircle size={20} />
              </div>

              <div className="stat-content">
                <span>Rejected</span>
                <strong>{statistics.rejected}</strong>
              </div>
            </div>

          </div>

          {/* Toolbar */}
          <div className="toolbar">

            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search candidate, email, file or job..."
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <div className="toolbar-right">
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

          </div>

          {/* Table */}
          <div className="table-card">

            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner" />
                <p>Loading resumes...</p>
              </div>
            ) : paginatedResumes.length === 0 ? (
              <div className="empty-state">

                <div className="empty-icon">
                  <FileText size={24} />
                </div>

                <h3>No resumes found</h3>

                <p>
                  {searchTerm || statusFilter !== "all"
                    ? "Try changing your search or filter."
                    : "No resumes have been submitted yet."}
                </p>

              </div>
            ) : (
              <>
                <div className="table-wrapper">

                  <table className="resumes-table">

                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Resume</th>
                        <th>Job / Position</th>
                        <th>Uploaded</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>

                      {paginatedResumes.map((resume) => {

                        const initials =
                          resume.candidateName
                            ?.split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((part) => part.charAt(0))
                            .join("")
                            .toUpperCase() || "U";

                        return (
                          <tr key={resume.id}>

                            {/* Candidate */}
                            <td>
                              <div className="candidate-cell">

                                <div className="candidate-avatar">
                                  {initials}
                                </div>

                                <div className="candidate-info">
                                  <strong>
                                    {resume.candidateName}
                                  </strong>

                                  <span>
                                    {resume.candidateEmail ||
                                      "Email not available"}
                                  </span>
                                </div>

                              </div>
                            </td>

                            {/* Resume */}
                            <td>
                              <div className="file-cell">

                                <div className="file-icon">
                                  <FileText size={17} />
                                </div>

                                <div className="file-info">
                                  <strong>
                                    {resume.fileName}
                                  </strong>

                                  <span>
                                    {resume.title}
                                  </span>
                                </div>

                              </div>
                            </td>

                            {/* Job */}
                            <td>
                              <span className="job-text">
                                {resume.jobTitle || "Not specified"}
                              </span>
                            </td>

                            {/* Date */}
                            <td>
                              <span className="date-cell">
                                <CalendarDays size={13} />
                                {formatDate(resume.uploadedAt)}
                              </span>
                            </td>

                            {/* Status */}
                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  resume.status
                                )}`}
                              >
                                {getStatusIcon(resume.status)}
                                {formatStatus(resume.status)}
                              </span>
                            </td>

                            {/* Actions */}
                            <td>
                              <div className="actions">

                                <button
                                  type="button"
                                  className="icon-button"
                                  title="View details"
                                  onClick={() =>
                                    handleView(resume)
                                  }
                                >
                                  <Eye size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button"
                                  title="Open resume"
                                  onClick={() =>
                                    handleDownload(resume)
                                  }
                                >
                                  <Download size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button delete"
                                  title="Delete resume"
                                  onClick={() =>
                                    handleDelete(resume)
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>

                              </div>
                            </td>

                          </tr>
                        );
                      })}

                    </tbody>

                  </table>

                </div>

                {/* Pagination */}
                <div className="pagination">

                  <div className="pagination-info">
                    Showing{" "}
                    <strong>
                      {filteredResumes.length === 0
                        ? 0
                        : (currentPage - 1) *
                            itemsPerPage +
                          1}
                    </strong>{" "}
                    to{" "}
                    <strong>
                      {Math.min(
                        currentPage * itemsPerPage,
                        filteredResumes.length
                      )}
                    </strong>{" "}
                    of{" "}
                    <strong>
                      {filteredResumes.length}
                    </strong>{" "}
                    resumes
                  </div>

                  <div className="pagination-controls">

                    <button
                      type="button"
                      className="page-button"
                      disabled={currentPage === 1}
                      onClick={() =>
                        changePage(currentPage - 1)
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
                        Math.min(totalPages, currentPage + 2)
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
                          onClick={() => changePage(page)}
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
                        changePage(currentPage + 1)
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
      </main>

      {/* Details Modal */}
      {showDetails && selectedResume && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div className="modal">

            <div className="modal-header">

              <div className="modal-title">

                <div className="modal-title-icon">
                  <FileText size={18} />
                </div>

                <div>
                  <h2>Resume Details</h2>
                  <p>Candidate resume information</p>
                </div>

              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeDetails}
                aria-label="Close"
              >
                <X size={18} />
              </button>

            </div>

            <div className="modal-body">

              {/* Candidate Summary */}
              <div className="profile-summary">

                <div className="large-avatar">
                  {selectedResume.candidateName
                    ?.split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part.charAt(0))
                    .join("")
                    .toUpperCase() || "U"}
                </div>

                <div>
                  <h3>
                    {selectedResume.candidateName}
                  </h3>

                  <p>
                    {selectedResume.candidateEmail ||
                      "Email not available"}
                  </p>
                </div>

              </div>

              {/* Details */}
              <div className="detail-grid">

                <div className="detail-item">
                  <div className="detail-label">
                    <Mail size={12} />
                    Email
                  </div>

                  <div className="detail-value">
                    {selectedResume.candidateEmail ||
                      "Not available"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <Phone size={12} />
                    Phone
                  </div>

                  <div className="detail-value">
                    {selectedResume.candidatePhone ||
                      "Not available"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <FileText size={12} />
                    File
                  </div>

                  <div className="detail-value">
                    {selectedResume.fileName}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <CalendarDays size={12} />
                    Uploaded
                  </div>

                  <div className="detail-value">
                    {formatDate(
                      selectedResume.uploadedAt
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <BriefcaseBusiness size={12} />
                    Position
                  </div>

                  <div className="detail-value">
                    {selectedResume.jobTitle ||
                      "Not specified"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <User size={12} />
                    Experience
                  </div>

                  <div className="detail-value">
                    {selectedResume.experience ||
                      "Not available"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <FileText size={12} />
                    Education
                  </div>

                  <div className="detail-value">
                    {selectedResume.education ||
                      "Not available"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <CheckCircle2 size={12} />
                    Status
                  </div>

                  <div className="detail-value">
                    <span
                      className={`status-badge ${getStatusClass(
                        selectedResume.status
                      )}`}
                    >
                      {getStatusIcon(
                        selectedResume.status
                      )}
                      {formatStatus(
                        selectedResume.status
                      )}
                    </span>
                  </div>
                </div>

              </div>

              {/* Skills */}
              {Array.isArray(selectedResume.skills) &&
                selectedResume.skills.length > 0 && (
                  <div className="skills-section">

                    <h4>Skills</h4>

                    <div className="skills-list">
                      {selectedResume.skills.map(
                        (skill, index) => (
                          <span
                            className="skill-tag"
                            key={`${skill}-${index}`}
                          >
                            {typeof skill === "string"
                              ? skill
                              : skill?.name ||
                                skill?.skill ||
                                "Skill"}
                          </span>
                        )
                      )}
                    </div>

                  </div>
                )}

            </div>

            <div className="modal-footer">

              <button
                type="button"
                className="modal-action"
                onClick={closeDetails}
              >
                Close
              </button>

              <button
                type="button"
                className="modal-action primary"
                onClick={() =>
                  handleDownload(selectedResume)
                }
              >
                <Download size={14} />
                Open Resume
              </button>

            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default Resumes;