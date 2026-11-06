import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  Eye,
  X,
  User,
  BriefcaseBusiness,
  FileText,
  ShieldCheck,
  LogIn,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");

  const [selectedLog, setSelectedLog] = useState(null);

  const [page, setPage] = useState(1);
  const perPage = 10;

  const getToken = () =>
    localStorage.getItem("access_token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("token");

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

  const normalizeLogs = (data) => {
    const raw =
      Array.isArray(data)
        ? data
        : data?.results ||
          data?.logs ||
          data?.activities ||
          data?.data ||
          [];

    return raw.map((item, index) => ({
      id:
        item?.id ||
        item?._id ||
        `log-${index}`,

      user:
        item?.user_name ||
        item?.username ||
        item?.admin_name ||
        item?.user?.full_name ||
        item?.user?.name ||
        "Administrator",

      email:
        item?.email ||
        item?.user?.email ||
        "",

      action:
        item?.action ||
        item?.activity ||
        item?.event ||
        item?.action_type ||
        "Activity",

      module:
        item?.module ||
        item?.section ||
        item?.resource_type ||
        "System",

      description:
        item?.description ||
        item?.message ||
        item?.details ||
        "Administrative activity recorded.",

      status:
        item?.status ||
        "success",

      ip:
        item?.ip_address ||
        item?.ip ||
        "—",

      created_at:
        item?.created_at ||
        item?.timestamp ||
        item?.date ||
        item?.created ||
        new Date().toISOString(),

      metadata:
        item?.metadata ||
        item?.changes ||
        item?.details_data ||
        null,
    }));
  };

  const fetchLogs = async () => {
    setLoading(true);

    const endpoints = [
      "/api/admin/activity-logs/",
      "/api/admin/activity/",
      "/api/activity-logs/",
      "/api/dashboard/activity-logs/",
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            headers: getHeaders(),
          }
        );

        if (!response.ok) continue;

        const data = await response.json();

        const normalized = normalizeLogs(data);

        setLogs(normalized);
        setLoading(false);
        return;
      } catch {
        continue;
      }
    }

    /*
     * Empty state is used when the backend activity
     * endpoint has not been created yet.
     */
    setLogs([]);
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getActionType = (action) => {
    const value = String(action).toLowerCase();

    if (
      value.includes("login") ||
      value.includes("logout")
    ) {
      return "authentication";
    }

    if (
      value.includes("delete") ||
      value.includes("remove")
    ) {
      return "delete";
    }

    if (
      value.includes("approve") ||
      value.includes("activate") ||
      value.includes("shortlist") ||
      value.includes("success")
    ) {
      return "success";
    }

    if (
      value.includes("reject") ||
      value.includes("block") ||
      value.includes("disable")
    ) {
      return "danger";
    }

    if (
      value.includes("update") ||
      value.includes("edit")
    ) {
      return "edit";
    }

    return "default";
  };

  const getActionIcon = (action) => {
    const type = getActionType(action);

    if (type === "authentication") {
      return <LogIn size={15} />;
    }

    if (type === "delete") {
      return <Trash2 size={15} />;
    }

    if (type === "success") {
      return <CheckCircle2 size={15} />;
    }

    if (type === "danger") {
      return <XCircle size={15} />;
    }

    if (type === "edit") {
      return <Edit3 size={15} />;
    }

    return <Activity size={15} />;
  };

  const getModuleIcon = (module) => {
    const value = String(module).toLowerCase();

    if (value.includes("user")) {
      return <User size={15} />;
    }

    if (
      value.includes("job") ||
      value.includes("application")
    ) {
      return <BriefcaseBusiness size={15} />;
    }

    if (
      value.includes("resume") ||
      value.includes("screen")
    ) {
      return <FileText size={15} />;
    }

    if (value.includes("auth")) {
      return <ShieldCheck size={15} />;
    }

    return <Activity size={15} />;
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const searchValue = search
        .toLowerCase()
        .trim();

      const matchesSearch =
        !searchValue ||
        [
          log.user,
          log.email,
          log.action,
          log.module,
          log.description,
          log.ip,
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchValue);

      const matchesAction =
        actionFilter === "all" ||
        getActionType(log.action) === actionFilter;

      const matchesUser =
        userFilter === "all" ||
        log.user === userFilter;

      return (
        matchesSearch &&
        matchesAction &&
        matchesUser
      );
    });
  }, [
    logs,
    search,
    actionFilter,
    userFilter,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    actionFilter,
    userFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredLogs.length / perPage
    )
  );

  const currentPage = Math.min(
    page,
    totalPages
  );

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const uniqueUsers = [
    ...new Set(
      logs
        .map((log) => log.user)
        .filter(Boolean)
    ),
  ];

  const stats = {
    total: logs.length,

    today: logs.filter((log) => {
      const date = new Date(log.created_at);
      const today = new Date();

      return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    }).length,

    successful: logs.filter(
      (log) =>
        getActionType(log.action) ===
        "success"
    ).length,

    security: logs.filter(
      (log) =>
        getActionType(log.action) ===
        "authentication"
    ).length,
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .activity-page {
          min-height: 100%;
          padding: 28px;
          background: #f6f7f9;
          color: #111827;
        }

        .activity-container {
          max-width: 1250px;
          margin: 0 auto;
        }

        .activity-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .activity-header h1 {
          margin: 0 0 7px;
          font-size: 25px;
          font-weight: 700;
          letter-spacing: -0.4px;
        }

        .activity-header p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.5;
        }

        .header-actions {
          display: flex;
          gap: 8px;
        }

        .refresh-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          height: 38px;
          padding: 0 13px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #fff;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .refresh-button:hover {
          background: #f9fafb;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 90px;
          padding: 17px;
          border: 1px solid #e5e7eb;
          border-radius: 9px;
          background: #fff;
          box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        }

        .stat-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .stat-label {
          margin-bottom: 4px;
          color: #9ca3af;
          font-size: 11px;
          font-weight: 600;
        }

        .stat-value {
          color: #111827;
          font-size: 21px;
          font-weight: 700;
        }

        .content-card {
          overflow: hidden;
          border: 1px solid #e5e7eb;
          border-radius: 9px;
          background: #fff;
          box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        }

        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 15px;
          border-bottom: 1px solid #e5e7eb;
        }

        .search-box {
          position: relative;
          width: 300px;
        }

        .search-box svg {
          position: absolute;
          top: 50%;
          left: 11px;
          color: #9ca3af;
          transform: translateY(-50%);
        }

        .search-input {
          width: 100%;
          height: 38px;
          padding: 0 12px 0 34px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          outline: none;
          color: #111827;
          font-size: 12px;
        }

        .search-input:focus {
          border-color: #9ca3af;
        }

        .filters {
          display: flex;
          gap: 8px;
        }

        .filter-select {
          height: 38px;
          min-width: 135px;
          padding: 0 10px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #fff;
          color: #374151;
          outline: none;
          font-size: 12px;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
        }

        th {
          padding: 12px 15px;
          border-bottom: 1px solid #e5e7eb;
          background: #fafafa;
          color: #6b7280;
          font-size: 10px;
          font-weight: 700;
          text-align: left;
          text-transform: uppercase;
          letter-spacing: 0.35px;
        }

        td {
          padding: 13px 15px;
          border-bottom: 1px solid #f0f1f3;
          color: #374151;
          font-size: 12px;
          vertical-align: middle;
        }

        tbody tr:hover {
          background: #fafafa;
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .user-avatar {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #f3f4f6;
          color: #374151;
          font-size: 11px;
          font-weight: 700;
          flex: 0 0 30px;
        }

        .user-name {
          color: #111827;
          font-weight: 600;
        }

        .user-email {
          margin-top: 2px;
          color: #9ca3af;
          font-size: 10px;
        }

        .action-cell {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #374151;
          font-weight: 600;
        }

        .action-icon {
          width: 27px;
          height: 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          background: #f3f4f6;
        }

        .module-cell {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #6b7280;
        }

        .status {
          display: inline-flex;
          align-items: center;
          padding: 4px 8px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .status.success {
          background: #f0fdf4;
          color: #166534;
        }

        .status.failed {
          background: #fef2f2;
          color: #991b1b;
        }

        .status.default {
          background: #f3f4f6;
          color: #4b5563;
        }

        .view-button {
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #fff;
          color: #6b7280;
          cursor: pointer;
        }

        .view-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .empty-state {
          padding: 65px 20px;
          text-align: center;
        }

        .empty-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 13px;
          border-radius: 9px;
          background: #f3f4f6;
          color: #6b7280;
        }

        .empty-state h3 {
          margin: 0 0 6px;
          color: #374151;
          font-size: 15px;
        }

        .empty-state p {
          max-width: 420px;
          margin: 0 auto;
          color: #9ca3af;
          font-size: 12px;
          line-height: 1.6;
        }

        .pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 15px;
          border-top: 1px solid #e5e7eb;
        }

        .pagination-info {
          color: #9ca3af;
          font-size: 11px;
        }

        .pagination-actions {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .page-button {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #fff;
          color: #6b7280;
          cursor: pointer;
        }

        .page-button:hover:not(:disabled) {
          background: #f3f4f6;
          color: #111827;
        }

        .page-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .page-number {
          min-width: 31px;
          height: 31px;
          padding: 0 7px;
          border: 1px solid #111827;
          border-radius: 6px;
          background: #111827;
          color: #fff;
          font-size: 11px;
          cursor: default;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(17, 24, 39, 0.45);
        }

        .modal {
          width: min(570px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 10px;
          background: #fff;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.16);
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 17px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-header h2 {
          margin: 0 0 3px;
          font-size: 16px;
        }

        .modal-header p {
          margin: 0;
          color: #9ca3af;
          font-size: 11px;
        }

        .close-button {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 6px;
          background: #f3f4f6;
          color: #6b7280;
          cursor: pointer;
        }

        .close-button:hover {
          background: #e5e7eb;
          color: #111827;
        }

        .modal-body {
          padding: 20px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 13px;
        }

        .detail-item {
          padding: 12px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: #fafafa;
        }

        .detail-item.full {
          grid-column: 1 / -1;
        }

        .detail-label {
          margin-bottom: 5px;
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

        .metadata {
          margin: 0;
          padding: 10px;
          overflow-x: auto;
          border-radius: 6px;
          background: #111827;
          color: #e5e7eb;
          font-family: Consolas, monospace;
          font-size: 10px;
          white-space: pre-wrap;
        }

        @media (max-width: 950px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .toolbar {
            align-items: stretch;
            flex-direction: column;
          }

          .search-box {
            width: 100%;
          }

          .filters {
            width: 100%;
          }

          .filter-select {
            flex: 1;
          }
        }

        @media (max-width: 650px) {
          .activity-page {
            padding: 20px 15px;
          }

          .activity-header {
            flex-direction: column;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .filters {
            flex-direction: column;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .detail-item.full {
            grid-column: auto;
          }

          .pagination {
            align-items: flex-start;
            flex-direction: column;
          }

          .pagination-actions {
            width: 100%;
            justify-content: flex-end;
          }
        }
      `}</style>

      <main className="activity-page">
        <div className="activity-container">

          <div className="activity-header">
            <div>
              <h1>Activity Logs</h1>
              <p>
                Monitor administrator actions and
                important platform activity.
              </p>
            </div>

            <div className="header-actions">
              <button
                className="refresh-button"
                onClick={fetchLogs}
              >
                <RefreshCw size={14} />
                Refresh
              </button>
            </div>
          </div>

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon">
                <Activity size={18} />
              </div>

              <div>
                <div className="stat-label">
                  Total Activities
                </div>

                <div className="stat-value">
                  {stats.total}
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <CheckCircle2 size={18} />
              </div>

              <div>
                <div className="stat-label">
                  Today's Activities
                </div>

                <div className="stat-value">
                  {stats.today}
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <ShieldCheck size={18} />
              </div>

              <div>
                <div className="stat-label">
                  Successful Actions
                </div>

                <div className="stat-value">
                  {stats.successful}
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <LogIn size={18} />
              </div>

              <div>
                <div className="stat-label">
                  Security Events
                </div>

                <div className="stat-value">
                  {stats.security}
                </div>
              </div>
            </div>

          </div>

          <section className="content-card">

            <div className="toolbar">

              <div className="search-box">
                <Search size={15} />

                <input
                  className="search-input"
                  type="text"
                  placeholder="Search activity, user, action..."
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="filters">

                <select
                  className="filter-select"
                  value={actionFilter}
                  onChange={(event) =>
                    setActionFilter(
                      event.target.value
                    )
                  }
                >
                  <option value="all">
                    All Actions
                  </option>

                  <option value="authentication">
                    Authentication
                  </option>

                  <option value="success">
                    Successful
                  </option>

                  <option value="edit">
                    Updates
                  </option>

                  <option value="delete">
                    Deleted
                  </option>

                  <option value="danger">
                    Blocked / Rejected
                  </option>
                </select>

                <select
                  className="filter-select"
                  value={userFilter}
                  onChange={(event) =>
                    setUserFilter(
                      event.target.value
                    )
                  }
                >
                  <option value="all">
                    All Administrators
                  </option>

                  {uniqueUsers.map(
                    (name) => (
                      <option
                        key={name}
                        value={name}
                      >
                        {name}
                      </option>
                    )
                  )}
                </select>

              </div>
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <RefreshCw size={20} />
                </div>

                <h3>
                  Loading activity logs
                </h3>

                <p>
                  Please wait while the latest
                  administrator activity is loaded.
                </p>
              </div>
            ) : paginatedLogs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Activity size={21} />
                </div>

                <h3>
                  No activity logs found
                </h3>

                <p>
                  Activity logs will appear here
                  when administrator actions are
                  recorded by the backend.
                </p>
              </div>
            ) : (
              <>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Administrator</th>
                        <th>Action</th>
                        <th>Module</th>
                        <th>Status</th>
                        <th>Date & Time</th>
                        <th>IP Address</th>
                        <th></th>
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedLogs.map(
                        (log) => (
                          <tr key={log.id}>

                            <td>
                              <div className="user-cell">

                                <div className="user-avatar">
                                  {String(
                                    log.user
                                  )
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <div>
                                  <div className="user-name">
                                    {log.user}
                                  </div>

                                  {log.email && (
                                    <div className="user-email">
                                      {log.email}
                                    </div>
                                  )}
                                </div>

                              </div>
                            </td>

                            <td>
                              <div className="action-cell">
                                <span className="action-icon">
                                  {getActionIcon(
                                    log.action
                                  )}
                                </span>

                                {log.action}
                              </div>
                            </td>

                            <td>
                              <span className="module-cell">
                                {getModuleIcon(
                                  log.module
                                )}
                                {log.module}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status ${
                                  String(
                                    log.status
                                  ).toLowerCase() ===
                                    "success" ||
                                  String(
                                    log.status
                                  ).toLowerCase() ===
                                    "completed"
                                    ? "success"
                                    : String(
                                        log.status
                                      ).toLowerCase() ===
                                      "failed"
                                    ? "failed"
                                    : "default"
                                }`}
                              >
                                {log.status}
                              </span>
                            </td>

                            <td>
                              {formatDate(
                                log.created_at
                              )}
                            </td>

                            <td>
                              {log.ip}
                            </td>

                            <td>
                              <button
                                className="view-button"
                                title="View details"
                                onClick={() =>
                                  setSelectedLog(
                                    log
                                  )
                                }
                              >
                                <Eye size={14} />
                              </button>
                            </td>

                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="pagination">

                  <div className="pagination-info">
                    Showing{" "}
                    {(currentPage - 1) *
                      perPage +
                      1}{" "}
                    to{" "}
                    {Math.min(
                      currentPage *
                        perPage,
                      filteredLogs.length
                    )}{" "}
                    of{" "}
                    {filteredLogs.length}{" "}
                    activities
                  </div>

                  <div className="pagination-actions">

                    <button
                      className="page-button"
                      disabled={
                        currentPage === 1
                      }
                      onClick={() =>
                        setPage(
                          currentPage - 1
                        )
                      }
                    >
                      <ChevronLeft
                        size={15}
                      />
                    </button>

                    <button className="page-number">
                      {currentPage}
                    </button>

                    <button
                      className="page-button"
                      disabled={
                        currentPage >=
                        totalPages
                      }
                      onClick={() =>
                        setPage(
                          currentPage + 1
                        )
                      }
                    >
                      <ChevronRight
                        size={15}
                      />
                    </button>

                  </div>
                </div>
              </>
            )}

          </section>
        </div>
      </main>

      {selectedLog && (
        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedLog(null)
          }
        >
          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="modal-header">
              <div>
                <h2>
                  Activity Details
                </h2>

                <p>
                  Complete information about
                  this administrator action.
                </p>
              </div>

              <button
                className="close-button"
                onClick={() =>
                  setSelectedLog(null)
                }
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">

              <div className="detail-grid">

                <div className="detail-item">
                  <div className="detail-label">
                    Administrator
                  </div>

                  <div className="detail-value">
                    {selectedLog.user}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Email
                  </div>

                  <div className="detail-value">
                    {selectedLog.email ||
                      "—"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Action
                  </div>

                  <div className="detail-value">
                    {selectedLog.action}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Module
                  </div>

                  <div className="detail-value">
                    {selectedLog.module}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Status
                  </div>

                  <div className="detail-value">
                    {selectedLog.status}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    IP Address
                  </div>

                  <div className="detail-value">
                    {selectedLog.ip}
                  </div>
                </div>

                <div className="detail-item full">
                  <div className="detail-label">
                    Date & Time
                  </div>

                  <div className="detail-value">
                    {formatDate(
                      selectedLog.created_at
                    )}
                  </div>
                </div>

                <div className="detail-item full">
                  <div className="detail-label">
                    Description
                  </div>

                  <div className="detail-value">
                    {selectedLog.description}
                  </div>
                </div>

                {selectedLog.metadata && (
                  <div className="detail-item full">
                    <div className="detail-label">
                      Additional Data
                    </div>

                    <pre className="metadata">
                      {typeof selectedLog.metadata ===
                      "string"
                        ? selectedLog.metadata
                        : JSON.stringify(
                            selectedLog.metadata,
                            null,
                            2
                          )}
                    </pre>
                  </div>
                )}

              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ActivityLogs;