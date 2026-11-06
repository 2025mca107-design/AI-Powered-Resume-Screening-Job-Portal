import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Trash2,
  Search,
  Filter,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  Sparkles,
  UserRound,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  X,
} from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

/*
 * Notifications.jsx
 * Single-file React page: JSX, behavior, and responsive CSS.
 *
 * API endpoints expected by this page:
 * GET    /notifications/
 * PATCH  /notifications/:id/read/
 * PATCH  /notifications/mark-all-read/
 * DELETE /notifications/:id/
 * DELETE /notifications/clear-all/
 *
 * Demo notifications are used only when the API request fails. They are
 * clearly identified as demo data and are never presented as live records.
 */

const DEMO_NOTIFICATIONS = [
  {
    id: "demo-N001",
    type: "application",
    title: "Application Submitted",
    message:
      "Your application for React Frontend Developer has been submitted successfully.",
    time: "2026-09-26T10:30:00",
    read: false,
    job_id: "JOB001",
    application_id: "APP001",
    company: "Tech Solutions Pvt. Ltd.",
  },
  {
    id: "demo-N002",
    type: "shortlist",
    title: "Application Shortlisted",
    message:
      "Congratulations! Your application for Python Django Developer has been shortlisted.",
    time: "2026-09-25T14:20:00",
    read: false,
    job_id: "JOB002",
    application_id: "APP002",
    company: "Innovate Software",
  },
  {
    id: "demo-N003",
    type: "interview",
    title: "Interview Scheduled",
    message:
      "Your interview for Full Stack Developer is scheduled. Please check your application details.",
    time: "2026-09-24T11:15:00",
    read: true,
    job_id: "JOB003",
    application_id: "APP003",
    company: "Digital Works",
  },
  {
    id: "demo-N004",
    type: "job",
    title: "New Job Recommendation",
    message:
      "A new job matching your skills has been added. Check the recommended jobs section.",
    time: "2026-09-23T09:00:00",
    read: true,
    job_id: "JOB004",
    company: "WebTech Solutions",
  },
  {
    id: "demo-N005",
    type: "resume",
    title: "Resume Update Reminder",
    message:
      "Keep your resume updated to improve your AI matching score and job recommendations.",
    time: "2026-09-22T16:45:00",
    read: true,
  },
  {
    id: "demo-N006",
    type: "profile",
    title: "Complete Your Profile",
    message:
      "Your profile is incomplete. Add your education and professional information.",
    time: "2026-09-21T12:30:00",
    read: true,
  },
];

const FILTER_OPTIONS = [
  { value: "all", label: "All notifications" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
  { value: "application", label: "Applications" },
  { value: "shortlist", label: "Shortlisted" },
  { value: "interview", label: "Interviews" },
  { value: "job", label: "Jobs" },
  { value: "resume", label: "Resume" },
  { value: "profile", label: "Profile" },
  { value: "general", label: "General" },
];

const TYPE_LABELS = {
  application: "Application",
  shortlist: "Shortlisted",
  interview: "Interview",
  job: "Job",
  resume: "Resume",
  profile: "Profile",
  general: "General",
};

function getNotificationType(item) {
  const type = String(item?.type || item?.category || "general").toLowerCase();

  if (type.includes("shortlist") || type.includes("selected")) return "shortlist";
  if (type.includes("interview") || type.includes("schedule")) return "interview";
  if (type.includes("application") || type.includes("applied")) return "application";
  if (type.includes("job") || type.includes("recommend")) return "job";
  if (type.includes("resume")) return "resume";
  if (type.includes("profile")) return "profile";
  return "general";
}

function normalizeNotification(item, index) {
  const rawId =
    item?.id ?? item?._id ?? item?.notification_id ?? item?.uuid ?? `notification-${index + 1}`;
  const rawRead = item?.read ?? item?.is_read ?? item?.read_status ?? false;
  const read =
    rawRead === true ||
    rawRead === 1 ||
    ["true", "1", "read", "yes"].includes(String(rawRead).toLowerCase());

  return {
    id: String(rawId),
    type: getNotificationType(item),
    title: String(item?.title || item?.notification_title || "Notification"),
    message: String(
      item?.message ||
        item?.description ||
        item?.notification_message ||
        "You have a new notification."
    ),
    time:
      item?.time ||
      item?.created_at ||
      item?.createdAt ||
      item?.date ||
      new Date().toISOString(),
    read,
    job_id:
      item?.job_id ??
      item?.jobId ??
      item?.job?._id ??
      item?.job?.id ??
      null,
    application_id:
      item?.application_id ??
      item?.applicationId ??
      item?.application?._id ??
      item?.application?.id ??
      null,
    company: String(
      item?.company ||
        item?.company_name ||
        item?.companyName ||
        item?.job?.company ||
        item?.job?.company_name ||
        ""
    ),
  };
}

function extractNotificationList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.notifications)) return payload.notifications;
  if (Array.isArray(payload?.data)) return payload.data;
  return null;
}

function formatDate(value) {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NotificationIcon({ type }) {
  const icons = {
    application: FileText,
    shortlist: CheckCheck,
    interview: CalendarDays,
    job: BriefcaseBusiness,
    resume: FileText,
    profile: UserRound,
    general: Bell,
  };
  const Icon = icons[type] || Bell;
  return <Icon size={20} strokeWidth={1.9} aria-hidden="true" />;
}

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyIds, setBusyIds] = useState([]);
  const [actionMessage, setActionMessage] = useState("");

  const getHeaders = useCallback(() => {
    const headers = { Accept: "application/json", "Content-Type": "application/json" };
    const token = localStorage.getItem("access_token");
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }, []);

  const request = useCallback(
    async (url, options = {}) => {
      const response = await fetch(url, {
        ...options,
        headers: { ...getHeaders(), ...(options.headers || {}) },
      });

      if (!response.ok) {
        let detail = "";
        try {
          const body = await response.json();
          detail = body?.detail || body?.message || body?.error || "";
        } catch {
          // Some error responses have no JSON body.
        }
        throw new Error(detail || `Request failed (${response.status})`);
      }

      if (response.status === 204) return null;
      const contentType = response.headers.get("content-type") || "";
      return contentType.includes("application/json") ? response.json() : null;
    },
    [getHeaders]
  );

  const loadNotifications = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");
      setActionMessage("");

      try {
        const payload = await request(`${API_BASE_URL}/notifications/`, { method: "GET" });
        const list = extractNotificationList(payload);

        if (!list) {
          throw new Error("The notifications API returned an unexpected response format.");
        }

        setNotifications(list.map(normalizeNotification));
        setUsingDemoData(false);
      } catch (err) {
        console.error("Notifications API error:", err);
        setNotifications(DEMO_NOTIFICATIONS.map(normalizeNotification));
        setUsingDemoData(true);
        setError(
          `${err?.message || "Unable to connect to the notification service."} Demo notifications are shown. Check that Django is running and the endpoint is correct.`
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [request]
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const filteredNotifications = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return notifications.filter((item) => {
      const matchesSearch =
        !keyword ||
        item.title.toLowerCase().includes(keyword) ||
        item.message.toLowerCase().includes(keyword) ||
        item.company.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword);

      const matchesFilter =
        filter === "all" ||
        (filter === "unread" && !item.read) ||
        (filter === "read" && item.read) ||
        item.type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [notifications, search, filter]);

  const unreadCount = notifications.filter((item) => !item.read).length;
  const readCount = notifications.length - unreadCount;

  const setBusy = (id, busy) => {
    setBusyIds((current) =>
      busy ? [...new Set([...current, id])] : current.filter((item) => item !== id)
    );
  };

  const markAsRead = async (notification) => {
    if (!notification || notification.read || busyIds.includes(notification.id)) return;

    const previous = notifications;
    setNotifications((current) =>
      current.map((item) => (item.id === notification.id ? { ...item, read: true } : item))
    );

    if (usingDemoData || !localStorage.getItem("access_token")) {
      setActionMessage(
        usingDemoData
          ? "Demo notification marked as read locally."
          : "Marked as read in this view. Sign in to sync changes with the server."
      );
      return;
    }

    setBusy(notification.id, true);
    try {
      await request(`${API_BASE_URL}/notifications/${encodeURIComponent(notification.id)}/read/`, {
        method: "PATCH",
        body: JSON.stringify({ read: true, is_read: true }),
      });
      setActionMessage("Notification marked as read.");
    } catch (err) {
      setNotifications(previous);
      setError(`Could not mark notification as read: ${err.message}`);
    } finally {
      setBusy(notification.id, false);
    }
  };

  const markAllAsRead = async () => {
    if (!unreadCount) return;

    const previous = notifications;
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));

    if (usingDemoData || !localStorage.getItem("access_token")) {
      setActionMessage("Unread notifications marked as read in this view only.");
      return;
    }

    try {
      await request(`${API_BASE_URL}/notifications/mark-all-read/`, {
        method: "PATCH",
        body: JSON.stringify({ read: true, is_read: true }),
      });
      setActionMessage("All notifications marked as read.");
    } catch (err) {
      setNotifications(previous);
      setError(`Could not mark all notifications as read: ${err.message}`);
    }
  };

  const deleteNotification = async (notification) => {
    if (!notification) return;
    if (!window.confirm("Delete this notification? This action cannot be undone.")) return;

    const previous = notifications;
    setNotifications((current) => current.filter((item) => item.id !== notification.id));

    if (usingDemoData || !localStorage.getItem("access_token")) {
      setActionMessage("Notification removed from this view only.");
      return;
    }

    setBusy(notification.id, true);
    try {
      await request(`${API_BASE_URL}/notifications/${encodeURIComponent(notification.id)}/`, {
        method: "DELETE",
      });
      setActionMessage("Notification deleted.");
    } catch (err) {
      setNotifications(previous);
      setError(`Could not delete notification: ${err.message}`);
    } finally {
      setBusy(notification.id, false);
    }
  };

  const clearAllNotifications = async () => {
    if (!notifications.length) return;
    if (!window.confirm("Clear all notifications? This action cannot be undone.")) return;

    const previous = notifications;
    setNotifications([]);

    if (usingDemoData || !localStorage.getItem("access_token")) {
      setActionMessage("Notifications cleared from this view only.");
      return;
    }

    try {
      await request(`${API_BASE_URL}/notifications/clear-all/`, { method: "DELETE" });
      setActionMessage("All notifications cleared.");
    } catch (err) {
      setNotifications(previous);
      setError(`Could not clear notifications: ${err.message}`);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification) return;
    if (!notification.read) await markAsRead(notification);

    if (notification.application_id) {
      navigate(`/job-seeker/application/${encodeURIComponent(notification.application_id)}`, {
        state: { notification },
      });
      return;
    }

    if (notification.job_id) {
      navigate(`/job-seeker/job-details/${encodeURIComponent(notification.job_id)}`, {
        state: { notification },
      });
      return;
    }

    const destinations = {
      job: "/job-seeker/find-jobs",
      resume: "/job-seeker/resume",
      profile: "/job-seeker/profile",
      application: "/job-seeker/applications",
      shortlist: "/job-seeker/applications",
      interview: "/job-seeker/applications",
    };

    if (destinations[notification.type]) navigate(destinations[notification.type]);
  };

  const clearFilters = () => {
    setSearch("");
    setFilter("all");
  };

  return (
    <div className="notifications-page">
      <style>{notificationsStyles}</style>

      <header className="notifications-header">
        <div className="header-content">
          <div className="header-title-area">
            <div className="page-icon">
              <BellRing size={25} aria-hidden="true" />
            </div>
            <div>
              <div className="breadcrumb">
                Job Seeker <span aria-hidden="true">/</span> Notifications
              </div>
              <h1>Notifications</h1>
              <p>Stay updated with applications, interviews, recommendations and profile activity.</p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => loadNotifications(true)}
              disabled={refreshing || loading}
            >
              <RefreshCw size={17} className={refreshing ? "refresh-animation" : ""} />
              {refreshing ? "Refreshingâ€¦" : "Refresh"}
            </button>
            {unreadCount > 0 && (
              <button type="button" className="primary-button" onClick={markAllAsRead}>
                <CheckCheck size={17} />
                Mark All Read
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="notifications-container">
        {error && (
          <div className="notice-box" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
            <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
              <X size={17} />
            </button>
          </div>
        )}

        {actionMessage && (
          <div className="notice-box success-notice" role="status">
            <Check size={18} aria-hidden="true" />
            <span>{actionMessage}</span>
            <button type="button" onClick={() => setActionMessage("")} aria-label="Dismiss message">
              <X size={17} />
            </button>
          </div>
        )}

        <section className="notification-stats" aria-label="Notification summary">
          <div className="stat-card">
            <div className="stat-icon"><Bell size={20} /></div>
            <div><span>Total Notifications</span><strong>{notifications.length}</strong></div>
          </div>
          <div className="stat-card unread-stat">
            <div className="stat-icon"><BellRing size={20} /></div>
            <div><span>Unread</span><strong>{unreadCount}</strong></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Check size={20} /></div>
            <div><span>Read</span><strong>{readCount}</strong></div>
          </div>
        </section>

        <section className="toolbar" aria-label="Search and filter notifications">
          <label className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search notifications..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              maxLength={120}
              aria-label="Search notifications"
            />
            {search && (
              <button type="button" className="clear-search" onClick={() => setSearch("")} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </label>

          <label className="filter-wrapper">
            <Filter size={17} aria-hidden="true" />
            <span className="sr-only">Filter notifications</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              {FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          {notifications.length > 0 && (
            <button type="button" className="clear-all-button" onClick={clearAllNotifications}>
              <Trash2 size={16} />
              Clear All
            </button>
          )}
        </section>

        <section className="notifications-section" aria-labelledby="notifications-heading">
          <div className="section-heading">
            <div>
              <h2 id="notifications-heading">Your Notifications</h2>
              <p>{filteredNotifications.length} notification{filteredNotifications.length === 1 ? "" : "s"} found</p>
            </div>
            {unreadCount > 0 && <div className="unread-badge">{unreadCount} unread</div>}
          </div>

          {loading ? (
            <div className="loading-state" role="status" aria-live="polite">
              <div className="spinner" />
              <h3>Loading notificationsâ€¦</h3>
              <p>Please wait while we fetch your latest notifications.</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Bell size={32} /></div>
              <h3>{search || filter !== "all" ? "No notifications found" : "You're all caught up"}</h3>
              <p>
                {search || filter !== "all"
                  ? "Try changing your search or filter."
                  : "You don't have any notifications right now. We'll let you know when something important happens."}
              </p>
              {(search || filter !== "all") && (
                <button type="button" className="primary-button" onClick={clearFilters}>Clear Filters</button>
              )}
            </div>
          ) : (
            <div className="notification-list">
              {filteredNotifications.map((notification) => (
                <article
                  key={notification.id}
                  className={`notification-card ${notification.read ? "" : "unread"}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${notification.title}. ${notification.read ? "Read" : "Unread"}. Open notification`}
                  onClick={() => handleNotificationClick(notification)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleNotificationClick(notification);
                    }
                  }}
                >
                  <div className={`notification-icon ${notification.type}`}>
                    <NotificationIcon type={notification.type} />
                  </div>

                  <div className="notification-content">
                    <div className="notification-top">
                      <div className="notification-title-row">
                        {!notification.read && <span className="unread-dot" aria-label="Unread" />}
                        <h3>{notification.title}</h3>
                      </div>
                      <time className="notification-date" dateTime={notification.time}>
                        {formatDate(notification.time)}
                      </time>
                    </div>

                    <p className="notification-message">{notification.message}</p>

                    {notification.company && (
                      <div className="company-label">
                        <BriefcaseBusiness size={14} aria-hidden="true" />
                        <span>{notification.company}</span>
                      </div>
                    )}

                    <div className="notification-footer">
                      <span className="notification-time">{formatTime(notification.time)}</span>
                      <span className="notification-type">{TYPE_LABELS[notification.type] || "General"}</span>
                    </div>
                  </div>

                  <div className="notification-actions" onClick={(event) => event.stopPropagation()}>
                    {!notification.read && (
                      <button
                        type="button"
                        className="icon-action"
                        title="Mark as read"
                        aria-label={`Mark ${notification.title} as read`}
                        disabled={busyIds.includes(notification.id)}
                        onClick={() => markAsRead(notification)}
                      >
                        <Check size={17} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-action delete-action"
                      title="Delete notification"
                      aria-label={`Delete ${notification.title}`}
                      disabled={busyIds.includes(notification.id)}
                      onClick={() => deleteNotification(notification)}
                    >
                      <Trash2 size={17} />
                    </button>
                    <button
                      type="button"
                      className="view-action"
                      onClick={() => handleNotificationClick(notification)}
                    >
                      View <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="notification-cta">
          <div className="cta-icon"><Sparkles size={23} /></div>
          <div className="cta-content">
            <h3>Looking for your next opportunity?</h3>
            <p>Explore jobs matched with your skills and profile.</p>
          </div>
          <button type="button" className="primary-button" onClick={() => navigate("/job-seeker/find-jobs")}>
            Find Jobs <ArrowRight size={17} />
          </button>
        </section>
      </main>
    </div>
  );
}

const notificationsStyles = `
  .notifications-page {
    min-height: 100vh;
    background: #f7f7f7;
    color: #111;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    box-sizing: border-box;
  }
  .notifications-page *, .notifications-page *::before, .notifications-page *::after { box-sizing: border-box; }
  .notifications-page button, .notifications-page input, .notifications-page select { font: inherit; }
  .notifications-page button { -webkit-tap-highlight-color: transparent; }
  .notifications-page button:focus-visible, .notifications-page input:focus-visible,
  .notifications-page select:focus-visible, .notification-card:focus-visible {
    outline: 2px solid #111; outline-offset: 3px;
  }
  .notifications-header { background: #fff; border-bottom: 1px solid #e5e5e5; }
  .header-content {
    max-width: 1400px; margin: 0 auto; padding: 28px 32px;
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
  }
  .header-title-area { display: flex; align-items: flex-start; gap: 16px; min-width: 0; }
  .page-icon {
    width: 52px; height: 52px; border-radius: 14px; background: #111; color: #fff;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .breadcrumb { color: #777; font-size: 12px; margin-bottom: 7px; }
  .breadcrumb span { margin: 0 7px; color: #aaa; }
  .header-title-area h1 { margin: 0; font-size: clamp(24px, 3vw, 29px); line-height: 1.2; font-weight: 760; letter-spacing: -.6px; }
  .header-title-area p { margin: 8px 0 0; color: #686868; font-size: 13px; line-height: 1.6; max-width: 680px; }
  .header-actions { display: flex; gap: 10px; flex-shrink: 0; }
  .primary-button, .secondary-button, .clear-all-button {
    border: 1px solid transparent; min-height: 40px; padding: 0 15px; border-radius: 9px;
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    cursor: pointer; font-size: 12px !important; font-weight: 650 !important;
    transition: background .18s ease, color .18s ease, border-color .18s ease, transform .18s ease;
  }
  .primary-button { background: #111; color: #fff; }
  .primary-button:hover:not(:disabled) { background: #303030; transform: translateY(-1px); }
  .secondary-button { background: #fff; color: #111; border-color: #dcdcdc; }
  .secondary-button:hover:not(:disabled) { border-color: #111; background: #fafafa; }
  .primary-button:disabled, .secondary-button:disabled, .icon-action:disabled { opacity: .55; cursor: not-allowed; }
  .clear-all-button { background: #fff; color: #555; border-color: #ddd; }
  .clear-all-button:hover { color: #111; border-color: #111; }
  .notifications-container { max-width: 1400px; margin: 0 auto; padding: 28px 32px 50px; }
  .notice-box {
    min-height: 48px; padding: 12px 14px; border: 1px solid #dedede; background: #fff;
    border-radius: 10px; display: flex; align-items: flex-start; gap: 10px;
    color: #444; font-size: 12px; line-height: 1.6; margin-bottom: 14px;
  }
  .notice-box > svg { flex-shrink: 0; margin-top: 1px; }
  .notice-box span { flex: 1; overflow-wrap: anywhere; }
  .notice-box button { border: 0; background: transparent; cursor: pointer; color: #777; display: flex; padding: 1px; }
  .notice-box button:hover { color: #111; }
  .success-notice { background: #fafafa; }
  .notification-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 22px; }
  .stat-card {
    background: #fff; border: 1px solid #e3e3e3; border-radius: 12px; padding: 19px;
    display: flex; align-items: center; gap: 14px; min-width: 0;
  }
  .stat-card:hover { border-color: #c9c9c9; }
  .stat-icon {
    width: 43px; height: 43px; border-radius: 10px; background: #f0f0f0;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .stat-card span { display: block; color: #777; font-size: 11px; margin-bottom: 5px; }
  .stat-card strong { font-size: 24px; line-height: 1; font-weight: 750; }
  .unread-stat .stat-icon { background: #111; color: #fff; }
  .toolbar {
    background: #fff; border: 1px solid #e3e3e3; border-radius: 12px; padding: 13px;
    display: flex; align-items: center; gap: 10px; margin-bottom: 24px;
  }
  .search-box {
    flex: 1; min-width: 180px; height: 42px; border: 1px solid #ddd; border-radius: 9px;
    display: flex; align-items: center; gap: 9px; padding: 0 12px; color: #777; background: #fff;
  }
  .search-box:focus-within { border-color: #111; }
  .search-box input { width: 100%; min-width: 0; height: 100%; border: 0; outline: none; background: transparent; color: #111; font-size: 12px !important; }
  .search-box input::placeholder { color: #999; }
  .clear-search { border: 0; background: transparent; color: #777; cursor: pointer; display: flex; padding: 3px; }
  .clear-search:hover { color: #111; }
  .filter-wrapper {
    height: 42px; border: 1px solid #ddd; border-radius: 9px; display: flex;
    align-items: center; gap: 8px; padding: 0 11px; color: #777; flex-shrink: 0;
  }
  .filter-wrapper select { border: 0; outline: none; background: #fff; color: #222; font-size: 12px !important; min-width: 135px; cursor: pointer; }
  .clear-all-button { flex-shrink: 0; }
  .notifications-section { background: #fff; border: 1px solid #e3e3e3; border-radius: 13px; padding: 22px; }
  .section-heading { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin-bottom: 18px; }
  .section-heading h2 { margin: 0; font-size: 18px; font-weight: 720; letter-spacing: -.2px; }
  .section-heading p { margin: 5px 0 0; color: #777; font-size: 11px; }
  .unread-badge { background: #111; color: #fff; border-radius: 20px; padding: 6px 11px; font-size: 10px; font-weight: 700; white-space: nowrap; }
  .notification-list { display: flex; flex-direction: column; gap: 10px; }
  .notification-card {
    position: relative; display: flex; align-items: flex-start; gap: 15px; padding: 17px;
    border: 1px solid #e4e4e4; border-radius: 11px; background: #fff; cursor: pointer;
    transition: border-color .18s ease, background .18s ease, transform .18s ease;
  }
  .notification-card:hover { border-color: #bdbdbd; background: #fcfcfc; transform: translateY(-1px); }
  .notification-card.unread { background: #fafafa; border-left: 3px solid #111; padding-left: 15px; }
  .notification-icon {
    width: 43px; height: 43px; border-radius: 10px; display: flex; align-items: center;
    justify-content: center; flex-shrink: 0; background: #f0f0f0; color: #222;
  }
  .notification-content { min-width: 0; flex: 1; }
  .notification-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; }
  .notification-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .notification-title-row h3 { margin: 0; font-size: 13px; line-height: 1.45; font-weight: 720; color: #171717; overflow-wrap: anywhere; }
  .unread-dot { width: 7px; height: 7px; border-radius: 50%; background: #111; flex-shrink: 0; }
  .notification-date { color: #888; font-size: 10px; white-space: nowrap; }
  .notification-message { margin: 7px 0 9px; color: #666; font-size: 12px; line-height: 1.6; max-width: 850px; overflow-wrap: anywhere; }
  .company-label { display: inline-flex; align-items: center; gap: 5px; color: #555; font-size: 10px; margin-bottom: 8px; }
  .notification-footer { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .notification-time { color: #999; font-size: 10px; }
  .notification-type { border: 1px solid #ddd; border-radius: 20px; padding: 3px 8px; color: #666; font-size: 9px; font-weight: 650; }
  .notification-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .icon-action {
    width: 34px; height: 34px; border: 1px solid #dedede; background: #fff; color: #666;
    border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer;
  }
  .icon-action:hover:not(:disabled) { border-color: #111; color: #111; }
  .delete-action:hover:not(:disabled) { background: #f5f5f5; }
  .view-action {
    height: 34px; border: 1px solid #ddd; background: #fff; color: #222; border-radius: 8px;
    padding: 0 10px; display: inline-flex; align-items: center; gap: 5px; cursor: pointer;
    font-size: 10px !important; font-weight: 650 !important; white-space: nowrap;
  }
  .view-action:hover { background: #111; color: #fff; border-color: #111; }
  .loading-state, .empty-state {
    min-height: 290px; display: flex; flex-direction: column; align-items: center;
    justify-content: center; text-align: center; padding: 35px;
  }
  .spinner { width: 36px; height: 36px; border: 3px solid #e5e5e5; border-top-color: #111; border-radius: 50%; animation: notification-spin .8s linear infinite; margin-bottom: 16px; }
  @keyframes notification-spin { to { transform: rotate(360deg); } }
  .refresh-animation { animation: notification-spin .8s linear infinite; }
  .loading-state h3, .empty-state h3 { margin: 0; font-size: 15px; font-weight: 700; }
  .loading-state p, .empty-state p { max-width: 470px; margin: 7px 0 18px; color: #777; font-size: 12px; line-height: 1.6; }
  .empty-icon { width: 66px; height: 66px; border-radius: 50%; background: #f0f0f0; color: #555; display: flex; align-items: center; justify-content: center; margin-bottom: 15px; }
  .notification-cta {
    margin-top: 20px; background: #111; color: #fff; border-radius: 13px; padding: 20px 22px;
    display: flex; align-items: center; gap: 15px;
  }
  .cta-icon { width: 43px; height: 43px; border: 1px solid #444; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .cta-content { flex: 1; min-width: 0; }
  .cta-content h3 { margin: 0; font-size: 14px; font-weight: 700; }
  .cta-content p { margin: 5px 0 0; color: #bdbdbd; font-size: 11px; line-height: 1.5; }
  .notification-cta .primary-button { background: #fff; color: #111; }
  .notification-cta .primary-button:hover { background: #eee; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  @media (max-width: 1050px) {
    .notification-card { flex-wrap: wrap; }
    .notification-actions { width: 100%; padding-left: 58px; }
    .notification-actions .view-action { margin-left: auto; }
  }
  @media (max-width: 800px) {
    .header-content { padding: 22px 20px; flex-direction: column; align-items: flex-start; }
    .header-actions { width: 100%; }
    .header-actions button { flex: 1; }
    .notifications-container { padding: 22px 20px 40px; }
    .notification-stats { grid-template-columns: 1fr; gap: 10px; }
    .stat-card { padding: 15px; }
    .toolbar { flex-wrap: wrap; }
    .search-box { flex-basis: 100%; }
    .filter-wrapper { flex: 1; }
    .filter-wrapper select { min-width: 0; width: 100%; }
    .clear-all-button { flex: 1; }
  }
  @media (max-width: 600px) {
    .header-title-area { gap: 11px; }
    .page-icon { width: 45px; height: 45px; border-radius: 11px; }
    .header-title-area h1 { font-size: 23px; }
    .header-title-area p { font-size: 12px; }
    .header-actions { flex-direction: column; }
    .notifications-container { padding: 18px 12px 30px; }
    .notifications-section { padding: 14px; }
    .section-heading { align-items: flex-start; }
    .notification-card { padding: 13px; gap: 11px; }
    .notification-card.unread { padding-left: 11px; }
    .notification-icon { width: 38px; height: 38px; }
    .notification-content { flex-basis: calc(100% - 50px); }
    .notification-top { flex-direction: column; gap: 4px; }
    .notification-date { padding-left: 15px; }
    .notification-actions { padding-left: 49px; gap: 5px; }
    .notification-actions .view-action { padding: 0 8px; }
    .notification-cta { align-items: flex-start; flex-wrap: wrap; padding: 17px; }
    .notification-cta .primary-button { width: 100%; }
    .filter-wrapper, .clear-all-button { min-width: 100%; }
    .loading-state, .empty-state { padding: 24px 12px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .notifications-page *, .notifications-page *::before, .notifications-page *::after {
      animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important;
      transition-duration: .01ms !important;
    }
  }
`;

