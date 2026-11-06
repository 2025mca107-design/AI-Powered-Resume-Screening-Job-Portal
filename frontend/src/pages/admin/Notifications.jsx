import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock3,
  Search,
  RefreshCw,
  Eye,
  Check,
  Trash2,
  X,
  AlertCircle,
  BriefcaseBusiness,
  FileText,
  Users,
  Building2,
  Settings2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedNotification, setSelectedNotification] =
    useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [error, setError] = useState("");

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

  const extractList = (data) => {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    if (Array.isArray(data?.notifications)) {
      return data.notifications;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.items)) {
      return data.items;
    }

    return [];
  };

  const normalizeNotification = (item, index) => {
    const type = String(
      item?.type ||
        item?.notification_type ||
        item?.category ||
        "system"
    ).toLowerCase();

    const rawRead =
      item?.is_read ??
      item?.read ??
      item?.read_status ??
      false;

    const isRead =
      rawRead === true ||
      rawRead === 1 ||
      rawRead === "true" ||
      rawRead === "read";

    return {
      ...item,

      id:
        item?.id ||
        item?._id ||
        item?.notification_id ||
        `notification-${index + 1}`,

      title:
        item?.title ||
        item?.subject ||
        item?.name ||
        "Notification",

      message:
        item?.message ||
        item?.description ||
        item?.content ||
        item?.body ||
        "No notification message available.",

      type,

      isRead,

      createdAt:
        item?.created_at ||
        item?.createdAt ||
        item?.date ||
        item?.timestamp ||
        item?.updated_at ||
        null,

      userName:
        item?.user_name ||
        item?.username ||
        item?.recipient_name ||
        item?.user?.full_name ||
        "",

      userEmail:
        item?.user_email ||
        item?.email ||
        item?.user?.email ||
        "",
    };
  };

  const fetchNotifications = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const endpoints = [
        "/api/admin/notifications/",
        "/api/notifications/",
        "/api/dashboard/notifications/",
      ];

      let responseData = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "GET",
              headers: getHeaders(),
            }
          );

          if (!response.ok) continue;

          responseData = await response.json();
          break;
        } catch {
          continue;
        }
      }

      if (responseData === null) {
        throw new Error(
          "Unable to load notifications. Please check the Django server."
        );
      }

      const list = extractList(responseData);

      setNotifications(
        list.map(normalizeNotification)
      );

      setCurrentPage(1);
    } catch (err) {
      console.error(
        "Notification loading error:",
        err
      );

      setError(
        err?.message ||
          "Unable to load notifications."
      );

      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filteredNotifications = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return notifications.filter((notification) => {
      const matchesSearch =
        !search ||
        notification.title
          .toLowerCase()
          .includes(search) ||
        notification.message
          .toLowerCase()
          .includes(search) ||
        notification.userName
          .toLowerCase()
          .includes(search) ||
        notification.userEmail
          .toLowerCase()
          .includes(search);

      let matchesFilter = true;

      if (filter === "unread") {
        matchesFilter = !notification.isRead;
      }

      if (filter === "read") {
        matchesFilter = notification.isRead;
      }

      if (
        [
          "user",
          "job",
          "application",
          "company",
          "system",
        ].includes(filter)
      ) {
        matchesFilter =
          notification.type === filter;
      }

      return matchesSearch && matchesFilter;
    });
  }, [
    notifications,
    searchTerm,
    filter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredNotifications.length /
        itemsPerPage
    )
  );

  const visibleNotifications =
    filteredNotifications.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );

  const stats = useMemo(() => {
    const total = notifications.length;

    const unread = notifications.filter(
      (item) => !item.isRead
    ).length;

    const system = notifications.filter(
      (item) => item.type === "system"
    ).length;

    const activity = notifications.filter(
      (item) =>
        [
          "user",
          "job",
          "application",
          "company",
        ].includes(item.type)
    ).length;

    return {
      total,
      unread,
      system,
      activity,
    };
  }, [notifications]);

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

  const formatTime = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatType = (type) => {
    if (!type) return "System";

    return type.charAt(0).toUpperCase() +
      type.slice(1);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "user":
        return <Users size={18} />;

      case "job":
        return (
          <BriefcaseBusiness size={18} />
        );

      case "application":
        return <FileText size={18} />;

      case "company":
        return <Building2 size={18} />;

      case "settings":
        return <Settings2 size={18} />;

      default:
        return <Bell size={18} />;
    }
  };

  const markAsRead = async (notification) => {
    if (notification.isRead) return;

    const endpoints = [
      `/api/admin/notifications/${notification.id}/`,
      `/api/notifications/${notification.id}/`,
      `/api/dashboard/notifications/${notification.id}/`,
    ];

    let updated = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "PATCH",
            headers: getHeaders(),
            body: JSON.stringify({
              is_read: true,
              read: true,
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
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                isRead: true,
              }
            : item
        )
      );
    } else {
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                isRead: true,
              }
            : item
        )
      );
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter(
      (item) => !item.isRead
    );

    if (unread.length === 0) return;

    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        isRead: true,
      }))
    );

    for (const notification of unread) {
      const endpoints = [
        `/api/admin/notifications/${notification.id}/`,
        `/api/notifications/${notification.id}/`,
        `/api/dashboard/notifications/${notification.id}/`,
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "PATCH",
              headers: getHeaders(),
              body: JSON.stringify({
                is_read: true,
                read: true,
              }),
            }
          );

          if (response.ok) break;
        } catch {
          continue;
        }
      }
    }
  };

  const deleteNotification = async (
    notification
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    const endpoints = [
      `/api/admin/notifications/${notification.id}/`,
      `/api/notifications/${notification.id}/`,
      `/api/dashboard/notifications/${notification.id}/`,
    ];

    let deleted = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "DELETE",
            headers: getHeaders(),
          }
        );

        if (response.ok) {
          deleted = true;
          break;
        }
      } catch {
        continue;
      }
    }

    if (deleted) {
      setNotifications((previous) =>
        previous.filter(
          (item) =>
            item.id !== notification.id
        )
      );

      if (
        selectedNotification?.id ===
        notification.id
      ) {
        setShowDetails(false);
        setSelectedNotification(null);
      }
    } else {
      alert(
        "Unable to delete notification. Please check the backend API."
      );
    }
  };

  const openDetails = (notification) => {
    setSelectedNotification(notification);
    setShowDetails(true);

    if (!notification.isRead) {
      markAsRead(notification);
    }
  };

  const changePage = (page) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .notifications-page {
          min-height: 100%;
          padding: 28px;
          background: #f6f7f9;
          color: #111827;
        }

        .notifications-container {
          max-width: 1450px;
          margin: 0 auto;
        }

        .notifications-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .notifications-header h1 {
          margin: 0 0 7px;
          color: #111827;
          font-size: 25px;
          line-height: 1.2;
          font-weight: 700;
          letter-spacing: -0.4px;
        }

        .notifications-header p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .header-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 40px;
          padding: 0 14px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #fff;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .header-button:hover {
          background: #f9fafb;
        }

        .header-button:disabled {
          opacity: 0.55;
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

        .notification-card {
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
          gap: 15px;
          padding: 15px;
          border-bottom: 1px solid #e5e7eb;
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
          min-width: 150px;
          height: 40px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #fff;
          color: #374151;
          outline: none;
          font-size: 13px;
        }

        .notification-list {
          width: 100%;
        }

        .notification-row {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 17px 18px;
          border-bottom: 1px solid #f0f1f3;
          transition: background 0.15s ease;
        }

        .notification-row:last-child {
          border-bottom: 0;
        }

        .notification-row:hover {
          background: #fafafa;
        }

        .notification-row.unread {
          background: #fcfcfc;
        }

        .notification-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 40px;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .notification-content {
          min-width: 0;
          flex: 1;
        }

        .notification-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 5px;
        }

        .notification-title {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
        }

        .notification-title strong {
          overflow: hidden;
          color: #111827;
          font-size: 13px;
          font-weight: 650;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .unread-dot {
          width: 7px;
          height: 7px;
          flex: 0 0 7px;
          border-radius: 50%;
          background: #111827;
        }

        .notification-message {
          margin: 0 0 8px;
          color: #6b7280;
          font-size: 12px;
          line-height: 1.55;
        }

        .notification-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          color: #9ca3af;
          font-size: 10px;
        }

        .type-badge {
          display: inline-flex;
          align-items: center;
          min-height: 22px;
          padding: 0 7px;
          border-radius: 5px;
          background: #f3f4f6;
          color: #4b5563;
          font-size: 10px;
          font-weight: 600;
        }

        .notification-actions {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .action-button {
          width: 32px;
          height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #fff;
          color: #6b7280;
          cursor: pointer;
        }

        .action-button:hover {
          background: #f9fafb;
          color: #111827;
        }

        .action-button.delete:hover {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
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
          width: min(600px, 100%);
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          border-radius: 10px;
          background: #fff;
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

        .modal-heading {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .modal-icon {
          width: 39px;
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .modal-heading h2 {
          margin: 0 0 3px;
          color: #111827;
          font-size: 16px;
        }

        .modal-heading p {
          margin: 0;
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

        .detail-message {
          margin-bottom: 18px;
          padding: 15px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fafafa;
          color: #374151;
          font-size: 13px;
          line-height: 1.7;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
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

        .modal-action.delete {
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
          .notifications-page {
            padding: 20px 15px;
          }

          .notifications-header {
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .header-button {
            flex: 1;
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

          .notification-row {
            flex-wrap: wrap;
          }

          .notification-content {
            width: calc(100% - 54px);
          }

          .notification-actions {
            width: 100%;
            justify-content: flex-end;
            padding-left: 54px;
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

          .notification-top {
            align-items: flex-start;
            flex-direction: column;
            gap: 5px;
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

      <main className="notifications-page">
        <div className="notifications-container">

          <div className="notifications-header">
            <div>
              <h1>Notifications</h1>
              <p>
                Monitor important system and platform
                activity.
              </p>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="header-button"
                onClick={markAllAsRead}
                disabled={stats.unread === 0}
              >
                <CheckCircle2 size={15} />
                Mark All Read
              </button>

              <button
                type="button"
                className="header-button"
                onClick={() =>
                  fetchNotifications(true)
                }
                disabled={
                  loading || refreshing
                }
              >
                <RefreshCw
                  size={15}
                  className={
                    refreshing ? "spin" : ""
                  }
                />
                Refresh
              </button>
            </div>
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
                <Bell size={20} />
              </div>

              <div className="stat-content">
                <span>Total Notifications</span>
                <strong>{stats.total}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Clock3 size={20} />
              </div>

              <div className="stat-content">
                <span>Unread</span>
                <strong>{stats.unread}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Settings2 size={20} />
              </div>

              <div className="stat-content">
                <span>System Alerts</span>
                <strong>{stats.system}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Users size={20} />
              </div>

              <div className="stat-content">
                <span>Platform Activity</span>
                <strong>{stats.activity}</strong>
              </div>
            </div>

          </div>

          <section className="notification-card">

            <div className="toolbar">

              <div className="search-box">
                <Search size={17} />

                <input
                  type="text"
                  value={searchTerm}
                  placeholder="Search notifications..."
                  onChange={(event) => {
                    setSearchTerm(
                      event.target.value
                    );
                    setCurrentPage(1);
                  }}
                />
              </div>

              <select
                className="filter-select"
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">
                  All Notifications
                </option>

                <option value="unread">
                  Unread
                </option>

                <option value="read">
                  Read
                </option>

                <option value="user">
                  User
                </option>

                <option value="job">
                  Job
                </option>

                <option value="application">
                  Application
                </option>

                <option value="company">
                  Company
                </option>

                <option value="system">
                  System
                </option>
              </select>

            </div>

            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner" />
                <p>
                  Loading notifications...
                </p>
              </div>
            ) : visibleNotifications.length ===
              0 ? (
              <div className="empty-state">

                <div className="empty-icon">
                  <Bell size={24} />
                </div>

                <h3>
                  No notifications found
                </h3>

                <p>
                  {searchTerm ||
                  filter !== "all"
                    ? "Try changing your search or filter."
                    : "There are no notifications available yet."}
                </p>

              </div>
            ) : (
              <>
                <div className="notification-list">

                  {visibleNotifications.map(
                    (notification) => (
                      <div
                        key={notification.id}
                        className={`notification-row ${
                          !notification.isRead
                            ? "unread"
                            : ""
                        }`}
                      >

                        <div className="notification-icon">
                          {getNotificationIcon(
                            notification.type
                          )}
                        </div>

                        <div className="notification-content">

                          <div className="notification-top">

                            <div className="notification-title">
                              {!notification.isRead && (
                                <span className="unread-dot" />
                              )}

                              <strong>
                                {
                                  notification.title
                                }
                              </strong>
                            </div>

                            <span className="type-badge">
                              {formatType(
                                notification.type
                              )}
                            </span>

                          </div>

                          <p className="notification-message">
                            {
                              notification.message
                            }
                          </p>

                          <div className="notification-meta">

                            <span>
                              {
                                notification.userName ||
                                "System"
                              }
                            </span>

                            <span>
                              •
                            </span>

                            <span>
                              {formatDate(
                                notification.createdAt
                              )}
                            </span>

                            {formatTime(
                              notification.createdAt
                            ) && (
                              <>
                                <span>
                                  •
                                </span>

                                <span>
                                  {formatTime(
                                    notification.createdAt
                                  )}
                                </span>
                              </>
                            )}

                          </div>

                        </div>

                        <div className="notification-actions">

                          <button
                            type="button"
                            className="action-button"
                            title="View notification"
                            onClick={() =>
                              openDetails(
                                notification
                              )
                            }
                          >
                            <Eye size={15} />
                          </button>

                          {!notification.isRead && (
                            <button
                              type="button"
                              className="action-button"
                              title="Mark as read"
                              onClick={() =>
                                markAsRead(
                                  notification
                                )
                              }
                            >
                              <Check size={15} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="action-button delete"
                            title="Delete notification"
                            onClick={() =>
                              deleteNotification(
                                notification
                              )
                            }
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>

                      </div>
                    )
                  )}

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
                        currentPage *
                          itemsPerPage,
                        filteredNotifications.length
                      )}
                    </strong>{" "}
                    of{" "}
                    <strong>
                      {
                        filteredNotifications.length
                      }
                    </strong>{" "}
                    notifications
                  </div>

                  <div className="pagination-controls">

                    <button
                      type="button"
                      className="page-button"
                      disabled={
                        currentPage === 1
                      }
                      onClick={() =>
                        changePage(
                          currentPage - 1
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
                        currentPage ===
                        totalPages
                      }
                      onClick={() =>
                        changePage(
                          currentPage + 1
                        )
                      }
                    >
                      <ChevronRight size={15} />
                    </button>

                  </div>

                </div>
              </>
            )}

          </section>
        </div>
      </main>

      {showDetails &&
        selectedNotification && (
          <div
            className="modal-overlay"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                setShowDetails(false);
                setSelectedNotification(null);
              }
            }}
          >
            <div className="modal">

              <div className="modal-header">

                <div className="modal-heading">

                  <div className="modal-icon">
                    {getNotificationIcon(
                      selectedNotification.type
                    )}
                  </div>

                  <div>
                    <h2>
                      Notification Details
                    </h2>

                    <p>
                      Platform notification
                      information
                    </p>
                  </div>

                </div>

                <button
                  type="button"
                  className="close-button"
                  onClick={() => {
                    setShowDetails(false);
                    setSelectedNotification(
                      null
                    );
                  }}
                >
                  <X size={18} />
                </button>

              </div>

              <div className="modal-body">

                <div className="detail-message">
                  <strong>
                    {selectedNotification.title}
                  </strong>

                  <div
                    style={{
                      marginTop: "8px",
                    }}
                  >
                    {
                      selectedNotification.message
                    }
                  </div>
                </div>

                <div className="detail-grid">

                  <div className="detail-item">
                    <div className="detail-label">
                      <Bell size={12} />
                      Type
                    </div>

                    <div className="detail-value">
                      {formatType(
                        selectedNotification.type
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      <CheckCircle2 size={12} />
                      Status
                    </div>

                    <div className="detail-value">
                      {selectedNotification.isRead
                        ? "Read"
                        : "Unread"}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      <Users size={12} />
                      User
                    </div>

                    <div className="detail-value">
                      {selectedNotification.userName ||
                        "System"}
                    </div>
                  </div>

                  <div className="detail-item">
                    <div className="detail-label">
                      <CalendarDaysIcon />
                      Date
                    </div>

                    <div className="detail-value">
                      {formatDate(
                        selectedNotification.createdAt
                      )}
                    </div>
                  </div>

                  {selectedNotification.userEmail && (
                    <div className="detail-item">
                      <div className="detail-label">
                        Email
                      </div>

                      <div className="detail-value">
                        {
                          selectedNotification.userEmail
                        }
                      </div>
                    </div>
                  )}

                </div>

              </div>

              <div className="modal-footer">

                <button
                  type="button"
                  className="modal-action"
                  onClick={() => {
                    setShowDetails(false);
                    setSelectedNotification(
                      null
                    );
                  }}
                >
                  Close
                </button>

                <button
                  type="button"
                  className="modal-action delete"
                  onClick={() =>
                    deleteNotification(
                      selectedNotification
                    )
                  }
                >
                  <Trash2 size={14} />
                  Delete
                </button>

              </div>

            </div>
          </div>
        )}
    </>
  );
};

const CalendarDaysIcon = () => (
  <Clock3 size={12} />
);

export default Notifications;