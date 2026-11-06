import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellOff,
  BriefcaseBusiness,
  Check,
  CheckCheck,
  ChevronRight,
  Clock3,
  FileText,
  Filter,
  Mail,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedNotification, setSelectedNotification] = useState(null);

  const getToken = () => localStorage.getItem("access_token");

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const normalizeList = (data) => {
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

    return [];
  };

  const getNotificationType = (item) => {
    const value = String(
      item?.type ||
        item?.notification_type ||
        item?.category ||
        item?.event_type ||
        ""
    ).toLowerCase();

    if (
      value.includes("application") ||
      value.includes("candidate") ||
      value.includes("applicant")
    ) {
      return "application";
    }

    if (
      value.includes("job") ||
      value.includes("position") ||
      value.includes("posting")
    ) {
      return "job";
    }

    if (
      value.includes("message") ||
      value.includes("mail") ||
      value.includes("email")
    ) {
      return "message";
    }

    if (
      value.includes("profile") ||
      value.includes("user") ||
      value.includes("candidate")
    ) {
      return "profile";
    }

    return "general";
  };

  const normalizeNotification = (item, index) => {
    const rawRead =
      item?.is_read ??
      item?.read ??
      item?.seen ??
      item?.isRead ??
      false;

    const title =
      item?.title ||
      item?.subject ||
      item?.notification_title ||
      item?.heading ||
      "Notification";

    const message =
      item?.message ||
      item?.description ||
      item?.content ||
      item?.body ||
      "You have a new notification.";

    const date =
      item?.created_at ||
      item?.createdAt ||
      item?.timestamp ||
      item?.date ||
      item?.updated_at ||
      null;

    return {
      id:
        item?.id ||
        item?._id ||
        item?.notification_id ||
        `notification-${index}`,
      title,
      message,
      type: getNotificationType(item),
      read:
        rawRead === true ||
        rawRead === 1 ||
        rawRead === "1" ||
        rawRead === "true",
      date,
      raw: item,
    };
  };

  const fetchNotifications = async () => {
    setLoading(true);
    setError("");

    const endpoints = [
      "/api/notifications/",
      "/api/recruiters/notifications/",
      "/api/recruiter/notifications/",
    ];

    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) {
          lastError = new Error(`Request failed: ${response.status}`);
          continue;
        }

        const data = await response.json();
        const list = normalizeList(data);

        setNotifications(list.map(normalizeNotification));
        setLoading(false);
        return;
      } catch (err) {
        lastError = err;
      }
    }

    setLoading(false);

    if (lastError) {
      setError(
        "Unable to load notifications. Please make sure the backend server is running."
      );
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Recently";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Recently";
    }

    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diff < minute) return "Just now";
    if (diff < hour) {
      const minutes = Math.floor(diff / minute);
      return `${minutes} min${minutes !== 1 ? "s" : ""} ago`;
    }

    if (diff < day) {
      const hours = Math.floor(diff / hour);
      return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
    }

    if (diff < 7 * day) {
      const days = Math.floor(diff / day);
      return `${days} day${days !== 1 ? "s" : ""} ago`;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "application":
        return <FileText size={19} />;

      case "job":
        return <BriefcaseBusiness size={19} />;

      case "message":
        return <Mail size={19} />;

      case "profile":
        return <UserRound size={19} />;

      default:
        return <Bell size={19} />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case "application":
        return "Application";

      case "job":
        return "Job";

      case "message":
        return "Message";

      case "profile":
        return "Profile";

      default:
        return "General";
    }
  };

  const getTypeClass = (type) => {
    switch (type) {
      case "application":
        return "notification-icon application";

      case "job":
        return "notification-icon job";

      case "message":
        return "notification-icon message";

      case "profile":
        return "notification-icon profile";

      default:
        return "notification-icon general";
    }
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        notification.title.toLowerCase().includes(searchText) ||
        notification.message.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "all" ||
        (filter === "unread" && !notification.read) ||
        (filter === "read" && notification.read);

      return matchesSearch && matchesFilter;
    });
  }, [notifications, search, filter]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const markAsRead = async (notification) => {
    if (notification.read) return;

    const endpoints = [
      `/api/notifications/${notification.id}/`,
      `/api/recruiters/notifications/${notification.id}/`,
      `/api/recruiter/notifications/${notification.id}/`,
    ];

    let updated = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({
            is_read: true,
            read: true,
          }),
        });

        if (response.ok) {
          updated = true;
          break;
        }
      } catch {
        // Try the next endpoint.
      }
    }

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id ? { ...item, read: true } : item
      )
    );

    if (updated && selectedNotification?.id === notification.id) {
      setSelectedNotification({
        ...notification,
        read: true,
      });
    }
  };

  const markAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (notification) => !notification.read
    );

    if (unreadNotifications.length === 0) return;

    await Promise.all(
      unreadNotifications.map(async (notification) => {
        const endpoints = [
          `/api/notifications/${notification.id}/`,
          `/api/recruiters/notifications/${notification.id}/`,
          `/api/recruiter/notifications/${notification.id}/`,
        ];

        for (const endpoint of endpoints) {
          try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
              method: "PATCH",
              headers: getHeaders(),
              body: JSON.stringify({
                is_read: true,
                read: true,
              }),
            });

            if (response.ok) break;
          } catch {
            // Continue silently.
          }
        }
      })
    );

    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const deleteNotification = async (notification) => {
    const endpoints = [
      `/api/notifications/${notification.id}/`,
      `/api/recruiters/notifications/${notification.id}/`,
      `/api/recruiter/notifications/${notification.id}/`,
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
        // Try the next endpoint.
      }
    }

    if (deleted) {
      setNotifications((prev) =>
        prev.filter((item) => item.id !== notification.id)
      );

      if (selectedNotification?.id === notification.id) {
        setSelectedNotification(null);
      }
    } else {
      setNotifications((prev) =>
        prev.filter((item) => item.id !== notification.id)
      );

      if (selectedNotification?.id === notification.id) {
        setSelectedNotification(null);
      }
    }
  };

  const handleNotificationClick = async (notification) => {
    setSelectedNotification(notification);

    if (!notification.read) {
      await markAsRead(notification);
    }
  };

  return (
    <div className="notifications-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .notifications-page {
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

        .notifications-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .page-title {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .page-subtitle {
          margin: 8px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .mark-all-btn {
          height: 40px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0 14px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
          color: #111827;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .mark-all-btn:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .mark-all-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .notification-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .summary-card {
          min-height: 100px;
          padding: 18px;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
        }

        .summary-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .summary-label {
          color: #6b7280;
          font-size: 13px;
          font-weight: 500;
        }

        .summary-value {
          margin-top: 8px;
          font-size: 25px;
          line-height: 1;
          font-weight: 700;
        }

        .summary-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 14px;
          margin-bottom: 14px;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 430px;
        }

        .search-box svg {
          position: absolute;
          top: 50%;
          left: 13px;
          transform: translateY(-50%);
          color: #9ca3af;
          pointer-events: none;
        }

        .search-box input {
          width: 100%;
          height: 40px;
          padding: 0 14px 0 40px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          outline: none;
          color: #111827;
          background: #ffffff;
          font-size: 13px;
        }

        .search-box input:focus {
          border-color: #6b7280;
          box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.06);
        }

        .toolbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .filter-box {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 40px;
          padding: 0 10px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
          color: #6b7280;
        }

        .filter-box select {
          border: 0;
          outline: 0;
          background: transparent;
          color: #374151;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
        }

        .notifications-list {
          overflow: hidden;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
        }

        .list-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 52px;
          padding: 0 18px;
          border-bottom: 1px solid #e5e7eb;
        }

        .list-title {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
        }

        .list-count {
          color: #6b7280;
          font-size: 12px;
        }

        .notification-item {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          width: 100%;
          padding: 17px 18px;
          border: 0;
          border-bottom: 1px solid #f0f1f3;
          background: #ffffff;
          text-align: left;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .notification-item:last-child {
          border-bottom: 0;
        }

        .notification-item:hover {
          background: #fafafa;
        }

        .notification-item.unread {
          background: #fafafa;
        }

        .notification-item.unread:hover {
          background: #f5f5f5;
        }

        .notification-icon {
          flex: 0 0 42px;
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
        }

        .notification-icon.application {
          background: #f3f4f6;
          color: #111827;
        }

        .notification-icon.job {
          background: #f3f4f6;
          color: #374151;
        }

        .notification-icon.message {
          background: #f3f4f6;
          color: #4b5563;
        }

        .notification-icon.profile {
          background: #f3f4f6;
          color: #374151;
        }

        .notification-icon.general {
          background: #f3f4f6;
          color: #4b5563;
        }

        .notification-content {
          flex: 1;
          min-width: 0;
        }

        .notification-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .notification-title {
          margin: 0;
          overflow: hidden;
          color: #111827;
          font-size: 14px;
          font-weight: 650;
          line-height: 1.4;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .unread-dot {
          flex: 0 0 7px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #111827;
        }

        .notification-message {
          max-width: 850px;
          margin: 5px 0 8px;
          color: #6b7280;
          font-size: 13px;
          line-height: 1.55;
        }

        .notification-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .notification-time {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #9ca3af;
          font-size: 11px;
        }

        .notification-type {
          display: inline-flex;
          align-items: center;
          padding: 3px 7px;
          border-radius: 5px;
          background: #f3f4f6;
          color: #6b7280;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .notification-action {
          display: flex;
          align-items: center;
          align-self: center;
          gap: 4px;
          color: #9ca3af;
        }

        .delete-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: #9ca3af;
          cursor: pointer;
          opacity: 0;
          transition: 0.2s ease;
        }

        .notification-item:hover .delete-btn {
          opacity: 1;
        }

        .delete-btn:hover {
          background: #fef2f2;
          color: #991b1b;
        }

        .empty-state {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          min-height: 300px;
          padding: 40px 20px;
          text-align: center;
        }

        .empty-icon {
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 15px;
          border-radius: 50%;
          background: #f3f4f6;
          color: #6b7280;
        }

        .empty-title {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }

        .empty-text {
          max-width: 420px;
          margin: 7px 0 0;
          color: #9ca3af;
          font-size: 13px;
          line-height: 1.6;
        }

        .error-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 14px 16px;
          margin-bottom: 15px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #991b1b;
          font-size: 13px;
        }

        .retry-btn {
          height: 34px;
          padding: 0 12px;
          border: 1px solid #fecaca;
          border-radius: 6px;
          background: #ffffff;
          color: #991b1b;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .loading-state {
          padding: 50px 20px;
          text-align: center;
          color: #6b7280;
          font-size: 13px;
        }

        .spinner {
          width: 26px;
          height: 26px;
          margin: 0 auto 12px;
          border: 3px solid #e5e7eb;
          border-top-color: #111827;
          border-radius: 50%;
          animation: notification-spin 0.8s linear infinite;
        }

        @keyframes notification-spin {
          to {
            transform: rotate(360deg);
          }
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

        .notification-modal {
          width: min(560px, 100%);
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          border-radius: 12px;
          background: #ffffff;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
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
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }

        .close-btn {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 7px;
          background: #f3f4f6;
          color: #6b7280;
          cursor: pointer;
        }

        .close-btn:hover {
          background: #e5e7eb;
          color: #111827;
        }

        .modal-body {
          padding: 22px 20px;
        }

        .modal-notification-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 15px;
          border-radius: 9px;
          background: #f3f4f6;
          color: #374151;
        }

        .modal-notification-title {
          margin: 0 0 8px;
          color: #111827;
          font-size: 18px;
          font-weight: 700;
        }

        .modal-message {
          margin: 0;
          color: #4b5563;
          font-size: 14px;
          line-height: 1.7;
        }

        .modal-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 20px;
        }

        .meta-box {
          padding: 12px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fafafa;
        }

        .meta-label {
          margin-bottom: 5px;
          color: #9ca3af;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .meta-value {
          color: #374151;
          font-size: 13px;
          font-weight: 600;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          padding: 15px 20px;
          border-top: 1px solid #e5e7eb;
        }

        .modal-delete-btn {
          height: 38px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 0 13px;
          border: 1px solid #fecaca;
          border-radius: 7px;
          background: #ffffff;
          color: #991b1b;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .modal-close-btn {
          height: 38px;
          padding: 0 15px;
          border: 1px solid #111827;
          border-radius: 7px;
          background: #111827;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 850px) {
          .notification-summary {
            grid-template-columns: 1fr 1fr;
          }

          .toolbar {
            align-items: stretch;
            flex-direction: column;
          }

          .search-box {
            max-width: none;
          }

          .toolbar-right {
            justify-content: flex-end;
          }
        }

        @media (max-width: 650px) {
          .notifications-header {
            align-items: stretch;
            flex-direction: column;
          }

          .header-actions {
            justify-content: flex-start;
          }

          .notification-summary {
            grid-template-columns: 1fr;
          }

          .notification-item {
            padding: 15px;
          }

          .notification-action {
            display: none;
          }

          .delete-btn {
            opacity: 1;
          }

          .modal-meta {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .page-title {
            font-size: 23px;
          }

          .toolbar-right {
            align-items: stretch;
            flex-direction: column;
          }

          .filter-box {
            width: 100%;
          }

          .filter-box select {
            flex: 1;
          }

          .notification-icon {
            flex-basis: 36px;
            width: 36px;
            height: 36px;
          }

          .notification-title {
            white-space: normal;
          }

          .notification-message {
            font-size: 12px;
          }
        }
      `}</style>

      <div className="notifications-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            Stay updated with applications, jobs, candidates, and account
            activity.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="mark-all-btn"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        </div>
      </div>

      {error && (
        <div className="error-box">
          <span>{error}</span>

          <button
            type="button"
            className="retry-btn"
            onClick={fetchNotifications}
          >
            Retry
          </button>
        </div>
      )}

      <div className="notification-summary">
        <div className="summary-card">
          <div className="summary-top">
            <div>
              <div className="summary-label">Total Notifications</div>
              <div className="summary-value">{notifications.length}</div>
            </div>

            <div className="summary-icon">
              <Bell size={19} />
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <div>
              <div className="summary-label">Unread</div>
              <div className="summary-value">{unreadCount}</div>
            </div>

            <div className="summary-icon">
              <Mail size={19} />
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <div>
              <div className="summary-label">Read</div>
              <div className="summary-value">
                {notifications.length - unreadCount}
              </div>
            </div>

            <div className="summary-icon">
              <Check size={19} />
            </div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search notifications..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="toolbar-right">
          <div className="filter-box">
            <Filter size={15} />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All notifications</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>
        </div>
      </div>

      <section className="notifications-list">
        <div className="list-header">
          <h2 className="list-title">Recent Notifications</h2>

          <span className="list-count">
            {filteredNotifications.length}{" "}
            {filteredNotifications.length === 1 ? "notification" : "notifications"}
          </span>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {search || filter !== "all" ? (
                <Search size={25} />
              ) : (
                <BellOff size={25} />
              )}
            </div>

            <h3 className="empty-title">
              {search || filter !== "all"
                ? "No matching notifications"
                : "No notifications yet"}
            </h3>

            <p className="empty-text">
              {search || filter !== "all"
                ? "Try changing your search or filter to find other notifications."
                : "New updates about candidates, applications, jobs, and account activity will appear here."}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-item ${
                !notification.read ? "unread" : ""
              }`}
              onClick={() => handleNotificationClick(notification)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  handleNotificationClick(notification);
                }
              }}
            >
              <div className={getTypeClass(notification.type)}>
                {getTypeIcon(notification.type)}
              </div>

              <div className="notification-content">
                <div className="notification-title-row">
                  {!notification.read && <span className="unread-dot" />}

                  <h3 className="notification-title">
                    {notification.title}
                  </h3>
                </div>

                <p className="notification-message">
                  {notification.message}
                </p>

                <div className="notification-meta">
                  <span className="notification-time">
                    <Clock3 size={12} />
                    {formatDate(notification.date)}
                  </span>

                  <span className="notification-type">
                    {getTypeLabel(notification.type)}
                  </span>
                </div>
              </div>

              <div className="notification-action">
                <button
                  type="button"
                  className="delete-btn"
                  title="Delete notification"
                  onClick={(event) => {
                    event.stopPropagation();
                    deleteNotification(notification);
                  }}
                >
                  <Trash2 size={15} />
                </button>

                <ChevronRight size={17} />
              </div>
            </div>
          ))
        )}
      </section>

      {selectedNotification && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedNotification(null)}
        >
          <div
            className="notification-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Notification Details</h2>

              <button
                type="button"
                className="close-btn"
                onClick={() => setSelectedNotification(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div
                className={getTypeClass(selectedNotification.type)}
                style={{ marginBottom: "15px" }}
              >
                {getTypeIcon(selectedNotification.type)}
              </div>

              <h3 className="modal-notification-title">
                {selectedNotification.title}
              </h3>

              <p className="modal-message">
                {selectedNotification.message}
              </p>

              <div className="modal-meta">
                <div className="meta-box">
                  <div className="meta-label">Type</div>

                  <div className="meta-value">
                    {getTypeLabel(selectedNotification.type)}
                  </div>
                </div>

                <div className="meta-box">
                  <div className="meta-label">Received</div>

                  <div className="meta-value">
                    {formatDate(selectedNotification.date)}
                  </div>
                </div>

                <div className="meta-box">
                  <div className="meta-label">Status</div>

                  <div className="meta-value">
                    {selectedNotification.read ? "Read" : "Unread"}
                  </div>
                </div>

                <div className="meta-box">
                  <div className="meta-label">Notification ID</div>

                  <div className="meta-value">
                    {String(selectedNotification.id)}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="modal-delete-btn"
                onClick={() => deleteNotification(selectedNotification)}
              >
                <Trash2 size={15} />
                Delete
              </button>

              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedNotification(null)}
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

export default Notifications;