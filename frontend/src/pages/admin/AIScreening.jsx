import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  BrainCircuit,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  User,
  BriefcaseBusiness,
  CalendarDays,
  Target,
  AlertCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const AIScreening = () => {
  const [screenings, setScreenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedScreening, setSelectedScreening] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [error, setError] = useState("");

  const getToken = () =>
    localStorage.getItem("access_token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("token");

  const headers = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    };
  };

  const extractList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.screenings)) return data.screenings;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;

    return [];
  };

  const normalize = (item, index) => {
    const candidate =
      item?.candidate ||
      item?.job_seeker ||
      item?.user ||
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

    const jobTitle =
      item?.job_title ||
      item?.position ||
      item?.job ||
      item?.applied_job ||
      "Position not specified";

    const score =
      Number(
        item?.match_score ??
          item?.ai_score ??
          item?.screening_score ??
          item?.score ??
          0
      ) || 0;

    return {
      ...item,
      id:
        item?.id ||
        item?._id ||
        item?.screening_id ||
        `screening-${index + 1}`,

      candidateName,
      email:
        item?.candidate_email ||
        item?.email ||
        candidate?.email ||
        "",

      jobTitle,

      score: Math.max(0, Math.min(100, score)),

      status: String(
        item?.status ||
          item?.screening_status ||
          item?.recommendation ||
          "pending"
      ).toLowerCase(),

      matchedSkills:
        item?.matched_skills ||
        item?.skills_matched ||
        item?.matching_skills ||
        [],

      missingSkills:
        item?.missing_skills ||
        item?.skills_missing ||
        [],

      uploadedAt:
        item?.created_at ||
        item?.screened_at ||
        item?.updated_at ||
        item?.date ||
        null,

      recommendation:
        item?.recommendation ||
        item?.ai_recommendation ||
        "",
    };
  };

  const fetchScreenings = async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const endpoints = [
        "/api/admin/ai-screening/",
        "/api/ai-screening/",
        "/api/ai-matching/",
      ];

      let data = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "GET",
              headers: headers(),
            }
          );

          if (!response.ok) continue;

          data = await response.json();
          break;
        } catch {
          continue;
        }
      }

      if (data === null) {
        throw new Error(
          "Unable to load AI screening results. Please check the Django server."
        );
      }

      setScreenings(
        extractList(data).map(normalize)
      );

      setCurrentPage(1);
    } catch (err) {
      console.error("AI screening error:", err);

      setError(
        err?.message ||
          "Unable to load screening results."
      );

      setScreenings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchScreenings();
  }, []);

  const filteredScreenings = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return screenings.filter((item) => {
      const matchesSearch =
        !search ||
        item.candidateName
          .toLowerCase()
          .includes(search) ||
        item.email
          .toLowerCase()
          .includes(search) ||
        item.jobTitle
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [screenings, searchTerm, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredScreenings.length / itemsPerPage
    )
  );

  const visibleScreenings = filteredScreenings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const statistics = useMemo(() => {
    const total = screenings.length;

    const shortlisted = screenings.filter((item) =>
      ["shortlisted", "selected", "approved"].includes(
        item.status
      )
    ).length;

    const rejected = screenings.filter(
      (item) => item.status === "rejected"
    ).length;

    const pending = screenings.filter((item) =>
      ["pending", "review", "under_review"].includes(
        item.status
      )
    ).length;

    const average =
      total > 0
        ? Math.round(
            screenings.reduce(
              (sum, item) => sum + item.score,
              0
            ) / total
          )
        : 0;

    return {
      total,
      shortlisted,
      rejected,
      pending,
      average,
    };
  }, [screenings]);

  const formatStatus = (status) => {
    if (
      ["shortlisted", "selected", "approved"].includes(
        status
      )
    ) {
      return "Shortlisted";
    }

    if (status === "rejected") {
      return "Rejected";
    }

    if (
      ["review", "under_review"].includes(status)
    ) {
      return "Under Review";
    }

    return "Pending";
  };

  const statusClass = (status) => {
    if (
      ["shortlisted", "selected", "approved"].includes(
        status
      )
    ) {
      return "status-shortlisted";
    }

    if (status === "rejected") {
      return "status-rejected";
    }

    if (
      ["review", "under_review"].includes(status)
    ) {
      return "status-review";
    }

    return "status-pending";
  };

  const statusIcon = (status) => {
    if (
      ["shortlisted", "selected", "approved"].includes(
        status
      )
    ) {
      return <CheckCircle2 size={13} />;
    }

    if (status === "rejected") {
      return <XCircle size={13} />;
    }

    if (
      ["review", "under_review"].includes(status)
    ) {
      return <Eye size={13} />;
    }

    return <Clock3 size={13} />;
  };

  const scoreClass = (score) => {
    if (score >= 75) return "score-high";
    if (score >= 50) return "score-medium";
    return "score-low";
  };

  const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleView = (item) => {
    setSelectedScreening(item);
    setShowDetails(true);
  };

  const updateStatus = async (item, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to mark ${item.candidateName} as ${newStatus}?`
    );

    if (!confirmed) return;

    const endpoints = [
      `/api/admin/ai-screening/${item.id}/`,
      `/api/ai-screening/${item.id}/`,
      `/api/ai-matching/${item.id}/`,
    ];

    let updated = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "PATCH",
            headers: headers(),
            body: JSON.stringify({
              status: newStatus,
            }),
          }
        );

        if (response.ok) {
          updated = true;
          break;
        }
      } catch {
        continue;
      }
    }

    if (updated) {
      setScreenings((previous) =>
        previous.map((screening) =>
          screening.id === item.id
            ? {
                ...screening,
                status: newStatus,
              }
            : screening
        )
      );

      if (selectedScreening?.id === item.id) {
        setSelectedScreening({
          ...selectedScreening,
          status: newStatus,
        });
      }
    } else {
      alert(
        "Unable to update screening status. Please check the backend API."
      );
    }
  };

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .ai-screening-page {
          min-height: 100%;
          padding: 28px;
          background: #f6f7f9;
          color: #111827;
        }

        .screening-container {
          max-width: 1450px;
          margin: 0 auto;
        }

        .page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .page-header h1 {
          margin: 0 0 7px;
          font-size: 25px;
          line-height: 1.2;
          font-weight: 700;
          letter-spacing: -0.4px;
        }

        .page-header p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .refresh-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 40px;
          padding: 0 15px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #fff;
          color: #374151;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .refresh-button:hover {
          background: #f9fafb;
        }

        .refresh-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spin {
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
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
          background: #fff;
          box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        }

        .stat-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 44px;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .stat-content span {
          display: block;
          margin-bottom: 5px;
          color: #6b7280;
          font-size: 12px;
        }

        .stat-content strong {
          color: #111827;
          font-size: 23px;
        }

        .toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 15px;
          border: 1px solid #e5e7eb;
          border-radius: 9px 9px 0 0;
          background: #fff;
        }

        .search-box {
          position: relative;
          width: min(440px, 100%);
        }

        .search-box svg {
          position: absolute;
          top: 50%;
          left: 13px;
          color: #9ca3af;
          transform: translateY(-50%);
        }

        .search-box input {
          width: 100%;
          height: 40px;
          padding: 0 14px 0 39px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          outline: none;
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
          background: #fff;
          color: #374151;
          outline: none;
          font-size: 13px;
        }

        .table-card {
          overflow: hidden;
          border: 1px solid #e5e7eb;
          border-top: 0;
          border-radius: 0 0 9px 9px;
          background: #fff;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .screening-table {
          width: 100%;
          min-width: 950px;
          border-collapse: collapse;
        }

        .screening-table th {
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

        .screening-table td {
          padding: 15px 16px;
          border-bottom: 1px solid #f0f1f3;
          color: #374151;
          font-size: 13px;
          vertical-align: middle;
        }

        .screening-table tbody tr:hover {
          background: #fafafa;
        }

        .candidate-cell {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .candidate-avatar {
          width: 37px;
          height: 37px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
          font-size: 12px;
          font-weight: 700;
        }

        .candidate-info strong {
          display: block;
          color: #111827;
          font-size: 13px;
        }

        .candidate-info span {
          display: block;
          max-width: 200px;
          margin-top: 3px;
          overflow: hidden;
          color: #9ca3af;
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .job-cell {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #4b5563;
          font-size: 12px;
        }

        .score-wrapper {
          min-width: 120px;
        }

        .score-top {
          display: flex;
          justify-content: space-between;
          margin-bottom: 6px;
        }

        .score-number {
          font-size: 13px;
          font-weight: 700;
        }

        .score-high {
          color: #166534;
        }

        .score-medium {
          color: #854d0e;
        }

        .score-low {
          color: #991b1b;
        }

        .score-bar {
          width: 100%;
          height: 6px;
          overflow: hidden;
          border-radius: 99px;
          background: #e5e7eb;
        }

        .score-fill {
          height: 100%;
          border-radius: inherit;
          background: #374151;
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

        .status-shortlisted {
          background: #f0fdf4;
          color: #166534;
        }

        .status-rejected {
          background: #fef2f2;
          color: #991b1b;
        }

        .status-review {
          background: #f3f4f6;
          color: #374151;
        }

        .status-pending {
          background: #fefce8;
          color: #854d0e;
        }

        .date-cell {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #6b7280;
          font-size: 12px;
          white-space: nowrap;
        }

        .actions {
          display: flex;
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
          background: #fff;
          color: #6b7280;
          cursor: pointer;
        }

        .icon-button:hover {
          background: #f9fafb;
          color: #111827;
        }

        .icon-button.accept:hover {
          border-color: #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }

        .icon-button.reject:hover {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 14px 16px;
          border-top: 1px solid #e5e7eb;
        }

        .pagination-info {
          color: #6b7280;
          font-size: 12px;
        }

        .pagination-controls {
          display: flex;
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
          background: #fff;
          color: #4b5563;
          cursor: pointer;
          font-size: 12px;
        }

        .page-button:hover:not(:disabled) {
          background: #f9fafb;
        }

        .page-button.active {
          border-color: #111827;
          background: #111827;
          color: #fff;
        }

        .page-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .loading-state,
        .empty-state {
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

        .empty-state p,
        .loading-state p {
          margin: 0;
          color: #9ca3af;
          font-size: 12px;
        }

        .error-box {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 18px;
          padding: 13px 15px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #991b1b;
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
          background: #fff;
          box-shadow: 0 20px 50px rgba(17, 24, 39, 0.18);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .modal-icon {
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
          display: flex;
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
        }

        .modal-body {
          padding: 20px;
        }

        .candidate-summary {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 20px;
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
          font-weight: 700;
        }

        .candidate-summary h3 {
          margin: 0 0 4px;
          font-size: 15px;
          color: #111827;
        }

        .candidate-summary p {
          margin: 0;
          color: #6b7280;
          font-size: 12px;
        }

        .match-score-box {
          margin-bottom: 18px;
          padding: 16px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
        }

        .match-score-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 9px;
        }

        .match-score-header span {
          color: #6b7280;
          font-size: 12px;
          font-weight: 600;
        }

        .match-score-header strong {
          font-size: 20px;
        }

        .large-score-bar {
          width: 100%;
          height: 8px;
          overflow: hidden;
          border-radius: 99px;
          background: #e5e7eb;
        }

        .large-score-fill {
          height: 100%;
          background: #374151;
          border-radius: inherit;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 13px;
        }

        .detail-item {
          padding: 13px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
        }

        .detail-label {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 6px;
          color: #9ca3af;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .detail-value {
          color: #374151;
          font-size: 12px;
          line-height: 1.5;
          word-break: break-word;
        }

        .skills-section {
          margin-top: 17px;
        }

        .skills-section h4 {
          margin: 0 0 9px;
          color: #374151;
          font-size: 12px;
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

        .skill-tag.missing {
          background: #fef2f2;
          border-color: #fecaca;
          color: #991b1b;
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
          gap: 7px;
          min-height: 37px;
          padding: 0 13px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #fff;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .modal-action:hover {
          background: #f9fafb;
        }

        .modal-action.success {
          border-color: #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }

        .modal-action.danger {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        @media (max-width: 1050px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 760px) {
          .ai-screening-page {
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
            justify-content: center;
          }
        }
      `}</style>

      <main className="ai-screening-page">
        <div className="screening-container">

          <div className="page-header">
            <div>
              <h1>AI Screening</h1>
              <p>
                Review automated resume screening and candidate
                matching results.
              </p>
            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={() => fetchScreenings(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {error && (
            <div className="error-box">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon">
                <BrainCircuit size={20} />
              </div>
              <div className="stat-content">
                <span>Total Screened</span>
                <strong>{statistics.total}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Target size={20} />
              </div>
              <div className="stat-content">
                <span>Average Match</span>
                <strong>{statistics.average}%</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <CheckCircle2 size={20} />
              </div>
              <div className="stat-content">
                <span>Shortlisted</span>
                <strong>{statistics.shortlisted}</strong>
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

          </div>

          <div className="toolbar">

            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search candidate or job..."
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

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
              <option value="review">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>

          </div>

          <div className="table-card">

            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner" />
                <p>Loading screening results...</p>
              </div>
            ) : visibleScreenings.length === 0 ? (
              <div className="empty-state">

                <div className="empty-icon">
                  <BrainCircuit size={24} />
                </div>

                <h3>No screening results found</h3>

                <p>
                  {searchTerm || statusFilter !== "all"
                    ? "Try changing your search or filter."
                    : "No AI screening results are available yet."}
                </p>

              </div>
            ) : (
              <>
                <div className="table-wrapper">

                  <table className="screening-table">

                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Job / Position</th>
                        <th>Match Score</th>
                        <th>Status</th>
                        <th>Screened</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>

                      {visibleScreenings.map((item) => {

                        const initials =
                          item.candidateName
                            .split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((part) =>
                              part.charAt(0)
                            )
                            .join("")
                            .toUpperCase() || "U";

                        return (
                          <tr key={item.id}>

                            <td>
                              <div className="candidate-cell">

                                <div className="candidate-avatar">
                                  {initials}
                                </div>

                                <div className="candidate-info">
                                  <strong>
                                    {item.candidateName}
                                  </strong>

                                  <span>
                                    {item.email ||
                                      "Email not available"}
                                  </span>
                                </div>

                              </div>
                            </td>

                            <td>
                              <div className="job-cell">
                                <BriefcaseBusiness
                                  size={14}
                                />
                                {item.jobTitle}
                              </div>
                            </td>

                            <td>
                              <div className="score-wrapper">

                                <div className="score-top">
                                  <span
                                    className={`score-number ${scoreClass(
                                      item.score
                                    )}`}
                                  >
                                    {item.score}%
                                  </span>
                                </div>

                                <div className="score-bar">
                                  <div
                                    className="score-fill"
                                    style={{
                                      width: `${item.score}%`,
                                    }}
                                  />
                                </div>

                              </div>
                            </td>

                            <td>
                              <span
                                className={`status-badge ${statusClass(
                                  item.status
                                )}`}
                              >
                                {statusIcon(item.status)}
                                {formatStatus(item.status)}
                              </span>
                            </td>

                            <td>
                              <span className="date-cell">
                                <CalendarDays size={13} />
                                {formatDate(item.uploadedAt)}
                              </span>
                            </td>

                            <td>
                              <div className="actions">

                                <button
                                  type="button"
                                  className="icon-button"
                                  title="View details"
                                  onClick={() =>
                                    handleView(item)
                                  }
                                >
                                  <Eye size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button accept"
                                  title="Shortlist"
                                  onClick={() =>
                                    updateStatus(
                                      item,
                                      "shortlisted"
                                    )
                                  }
                                >
                                  <CheckCircle2 size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button reject"
                                  title="Reject"
                                  onClick={() =>
                                    updateStatus(
                                      item,
                                      "rejected"
                                    )
                                  }
                                >
                                  <XCircle size={15} />
                                </button>

                              </div>
                            </td>

                          </tr>
                        );
                      })}

                    </tbody>

                  </table>

                </div>

                <div className="pagination">

                  <div className="pagination-info">
                    Showing{" "}
                    <strong>
                      {(currentPage - 1) *
                        itemsPerPage +
                        1}
                    </strong>{" "}
                    to{" "}
                    <strong>
                      {Math.min(
                        currentPage * itemsPerPage,
                        filteredScreenings.length
                      )}
                    </strong>{" "}
                    of{" "}
                    <strong>
                      {filteredScreenings.length}
                    </strong>{" "}
                    results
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
                        Math.min(
                          totalPages,
                          currentPage + 2
                        )
                      )
                      .map((page) => (
                        <button
                          type="button"
                          key={page}
                          className={`page-button ${
                            currentPage === page
                              ? "active"
                              : ""
                          }`}
                          onClick={() =>
                            changePage(page)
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

      {showDetails && selectedScreening && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              setShowDetails(false);
              setSelectedScreening(null);
            }
          }}
        >
          <div className="modal">

            <div className="modal-header">

              <div className="modal-title">

                <div className="modal-icon">
                  <BrainCircuit size={18} />
                </div>

                <div>
                  <h2>Screening Details</h2>
                  <p>
                    AI resume matching information
                  </p>
                </div>

              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => {
                  setShowDetails(false);
                  setSelectedScreening(null);
                }}
              >
                <X size={18} />
              </button>

            </div>

            <div className="modal-body">

              <div className="candidate-summary">

                <div className="large-avatar">
                  {selectedScreening.candidateName
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) =>
                      part.charAt(0)
                    )
                    .join("")
                    .toUpperCase()}
                </div>

                <div>
                  <h3>
                    {selectedScreening.candidateName}
                  </h3>

                  <p>
                    {selectedScreening.email ||
                      "Email not available"}
                  </p>
                </div>

              </div>

              <div className="match-score-box">

                <div className="match-score-header">
                  <span>AI Match Score</span>

                  <strong
                    className={scoreClass(
                      selectedScreening.score
                    )}
                  >
                    {selectedScreening.score}%
                  </strong>
                </div>

                <div className="large-score-bar">
                  <div
                    className="large-score-fill"
                    style={{
                      width: `${selectedScreening.score}%`,
                    }}
                  />
                </div>

              </div>

              <div className="detail-grid">

                <div className="detail-item">
                  <div className="detail-label">
                    <User size={12} />
                    Candidate
                  </div>

                  <div className="detail-value">
                    {selectedScreening.candidateName}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <BriefcaseBusiness size={12} />
                    Position
                  </div>

                  <div className="detail-value">
                    {selectedScreening.jobTitle}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <CalendarDays size={12} />
                    Screened
                  </div>

                  <div className="detail-value">
                    {formatDate(
                      selectedScreening.uploadedAt
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    <CheckCircle2 size={12} />
                    Status
                  </div>

                  <div className="detail-value">
                    <span
                      className={`status-badge ${statusClass(
                        selectedScreening.status
                      )}`}
                    >
                      {statusIcon(
                        selectedScreening.status
                      )}
                      {formatStatus(
                        selectedScreening.status
                      )}
                    </span>
                  </div>
                </div>

              </div>

              {selectedScreening.matchedSkills
                ?.length > 0 && (
                <div className="skills-section">

                  <h4>Matched Skills</h4>

                  <div className="skills-list">
                    {selectedScreening.matchedSkills.map(
                      (skill, index) => (
                        <span
                          className="skill-tag"
                          key={index}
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

              {selectedScreening.missingSkills
                ?.length > 0 && (
                <div className="skills-section">

                  <h4>Missing Skills</h4>

                  <div className="skills-list">
                    {selectedScreening.missingSkills.map(
                      (skill, index) => (
                        <span
                          className="skill-tag missing"
                          key={index}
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
                onClick={() => {
                  setShowDetails(false);
                  setSelectedScreening(null);
                }}
              >
                Close
              </button>

              <button
                type="button"
                className="modal-action danger"
                onClick={() =>
                  updateStatus(
                    selectedScreening,
                    "rejected"
                  )
                }
              >
                <XCircle size={14} />
                Reject
              </button>

              <button
                type="button"
                className="modal-action success"
                onClick={() =>
                  updateStatus(
                    selectedScreening,
                    "shortlisted"
                  )
                }
              >
                <CheckCircle2 size={14} />
                Shortlist
              </button>

            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default AIScreening;