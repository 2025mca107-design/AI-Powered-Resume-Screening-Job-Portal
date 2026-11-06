import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Bell,
  Search,
  UserRound,
} from "lucide-react";

/* ============================================================
   ADMIN NAVIGATION
============================================================ */

const navigationItems = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    label: "Companies",
    path: "/admin/companies",
    icon: Building2,
  },
  {
    label: "Jobs",
    path: "/admin/jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Applications",
    path: "/admin/applications",
    icon: FileText,
  },
  {
    label: "Reports",
    path: "/admin/reports",
    icon: BarChart3,
  },
];

/* ============================================================
   HELPER FUNCTIONS
============================================================ */

const getUserFromStorage = () => {
  try {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    return JSON.parse(storedUser);
  } catch (error) {
    console.error("Unable to read user from localStorage:", error);
    return null;
  }
};

const getInitials = (user) => {
  if (!user) {
    return "SA";
  }

  const firstName =
    user.first_name ||
    user.firstName ||
    user.name ||
    user.username ||
    "";

  const lastName =
    user.last_name ||
    user.lastName ||
    "";

  const firstInitial = firstName
    ? firstName.charAt(0).toUpperCase()
    : "";

  const lastInitial = lastName
    ? lastName.charAt(0).toUpperCase()
    : "";

  if (firstInitial && lastInitial) {
    return `${firstInitial}${lastInitial}`;
  }

  if (firstName.length >= 2) {
    return firstName.substring(0, 2).toUpperCase();
  }

  return "SA";
};

const getDisplayName = (user) => {
  if (!user) {
    return "Super Admin";
  }

  if (user.first_name || user.last_name) {
    return `${user.first_name || ""} ${
      user.last_name || ""
    }`.trim();
  }

  return (
    user.name ||
    user.username ||
    user.email ||
    "Super Admin"
  );
};

/* ============================================================
   ADMIN LAYOUT
============================================================ */

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);

  /* ----------------------------------------------------------
     LOAD USER
  ---------------------------------------------------------- */

  useEffect(() => {
    const storedUser = getUserFromStorage();
    setUser(storedUser);
  }, []);

  /* ----------------------------------------------------------
     CLOSE MOBILE SIDEBAR ON ROUTE CHANGE
  ---------------------------------------------------------- */

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  /* ----------------------------------------------------------
     PREVENT BODY SCROLL WHEN MOBILE SIDEBAR IS OPEN
  ---------------------------------------------------------- */

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  /* ----------------------------------------------------------
     LOGOUT
  ---------------------------------------------------------- */

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    navigate("/login", {
      replace: true,
    });
  };

  /* ----------------------------------------------------------
     PAGE TITLE
  ---------------------------------------------------------- */

  const currentPage =
    navigationItems.find(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)
    )?.label || "Admin Panel";

  /* ----------------------------------------------------------
     USER DETAILS
  ---------------------------------------------------------- */

  const displayName = getDisplayName(user);
  const initials = getInitials(user);

  return (
    <div className="admin-layout">

      {/* ======================================================
          MOBILE OVERLAY
      ====================================================== */}

      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "admin-sidebar-open" : ""
        }`}
      >

        {/* ----------------------------------------------------
            SIDEBAR HEADER
        ---------------------------------------------------- */}

        <div className="admin-sidebar-header">

          <div className="admin-brand">

            <div className="admin-brand-icon">
              <ShieldCheck size={21} strokeWidth={2.2} />
            </div>

            <div className="admin-brand-content">
              <h1>ResumePortal</h1>
              <span>Administration</span>
            </div>

          </div>

          <button
            type="button"
            className="admin-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>

        </div>

        {/* ----------------------------------------------------
            ADMIN PROFILE
        ---------------------------------------------------- */}

        <div className="admin-profile-box">

          <div className="admin-avatar">
            {initials}
          </div>

          <div className="admin-profile-info">
            <strong>{displayName}</strong>
            <span>Super Administrator</span>
          </div>

        </div>

        {/* ----------------------------------------------------
            NAVIGATION
        ---------------------------------------------------- */}

        <nav
          className="admin-navigation"
          aria-label="Admin navigation"
        >

          <div className="admin-nav-title">
            MAIN MENU
          </div>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `admin-nav-link ${
                    isActive ? "admin-nav-link-active" : ""
                  }`
                }
              >
                <span className="admin-nav-icon">
                  <Icon size={19} strokeWidth={1.9} />
                </span>

                <span className="admin-nav-label">
                  {item.label}
                </span>

                <ChevronRight
                  className="admin-nav-arrow"
                  size={16}
                />
              </NavLink>
            );
          })}

        </nav>

        {/* ----------------------------------------------------
            SIDEBAR BOTTOM
        ---------------------------------------------------- */}

        <div className="admin-sidebar-bottom">

          <button
            type="button"
            className="admin-bottom-link"
            onClick={() => {
              navigate("/admin/settings");
            }}
          >
            <span className="admin-nav-icon">
              <Settings size={19} />
            </span>

            <span>Settings</span>
          </button>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />

            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* ======================================================
          MAIN AREA
      ====================================================== */}

      <div className="admin-main">

        {/* ====================================================
            TOP HEADER
        ==================================================== */}

        <header className="admin-header">

          <div className="admin-header-left">

            <button
              type="button"
              className="admin-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div className="admin-breadcrumb">

              <span>Admin</span>

              <ChevronRight size={15} />

              <strong>{currentPage}</strong>

            </div>

          </div>

          <div className="admin-header-right">

            {/* Search */}

            <button
              type="button"
              className={`admin-header-icon-button ${
                searchOpen
                  ? "admin-header-icon-active"
                  : ""
              }`}
              onClick={() =>
                setSearchOpen((previous) => !previous)
              }
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            {/* Notification */}

            <button
              type="button"
              className="admin-header-icon-button admin-notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />

              <span className="admin-notification-dot" />
            </button>

            {/* User */}

            <button
              type="button"
              className="admin-header-user"
              onClick={() => navigate("/admin/settings")}
            >
              <div className="admin-header-avatar">
                {initials}
              </div>

              <div className="admin-header-user-info">
                <strong>{displayName}</strong>
                <span>Administrator</span>
              </div>
            </button>

          </div>

        </header>

        {/* ====================================================
            SEARCH BAR
        ==================================================== */}

        {searchOpen && (
          <div className="admin-search-panel">

            <div className="admin-search-container">

              <Search size={19} />

              <input
                type="search"
                placeholder="Search users, jobs, companies..."
                autoFocus
                aria-label="Search admin portal"
              />

              <button
                type="button"
                onClick={() => setSearchOpen(false)}
              >
                <X size={18} />
              </button>

            </div>

          </div>
        )}

        {/* ====================================================
            PAGE CONTENT
        ==================================================== */}

        <main className="admin-content">

          <Outlet />

        </main>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <footer className="admin-footer">

          <div>
            © {new Date().getFullYear()} ResumePortal
          </div>

          <div className="admin-footer-right">
            <span>Admin Panel</span>
            <span className="admin-footer-separator">
              •
            </span>
            <span>Secure Administration</span>
          </div>

        </footer>

      </div>

      {/* ======================================================
          INTERNAL STYLE
      ====================================================== */}

      <style>{`

        /* ====================================================
           RESET
        ==================================================== */

        .admin-layout,
        .admin-layout * {
          box-sizing: border-box;
        }

        .admin-layout {
          min-height: 100vh;
          background: #f7f7f7;
          color: #111111;
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Roboto,
            Helvetica,
            Arial,
            sans-serif;
        }

        .admin-layout button,
        .admin-layout input {
          font: inherit;
        }

        .admin-layout button {
          border: 0;
        }

        /* ====================================================
           SIDEBAR
        ==================================================== */

        .admin-sidebar {
          position: fixed;
          z-index: 1000;
          top: 0;
          left: 0;
          bottom: 0;
          width: 268px;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border-right: 1px solid #e7e7e7;
        }

        /* ====================================================
           SIDEBAR HEADER
        ==================================================== */

        .admin-sidebar-header {
          min-height: 82px;
          padding: 0 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #eeeeee;
        }

        .admin-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .admin-brand-icon {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111111;
          color: #ffffff;
          border-radius: 10px;
        }

        .admin-brand-content {
          min-width: 0;
        }

        .admin-brand-content h1 {
          margin: 0;
          font-size: 16px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.3px;
        }

        .admin-brand-content span {
          display: block;
          margin-top: 3px;
          color: #777777;
          font-size: 11px;
          font-weight: 500;
        }

        .admin-mobile-close {
          display: none;
          width: 36px;
          height: 36px;
          align-items: center;
          justify-content: center;
          background: transparent;
          color: #555555;
          cursor: pointer;
          border-radius: 8px;
        }

        .admin-mobile-close:hover {
          background: #f3f3f3;
          color: #111111;
        }

        /* ====================================================
           PROFILE
        ==================================================== */

        .admin-profile-box {
          margin: 20px 16px 14px;
          padding: 13px;
          display: flex;
          align-items: center;
          gap: 11px;
          border: 1px solid #e9e9e9;
          border-radius: 11px;
          background: #fafafa;
        }

        .admin-avatar,
        .admin-header-avatar {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111111;
          color: #ffffff;
          font-weight: 700;
        }

        .admin-avatar {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          border-radius: 50%;
          font-size: 12px;
        }

        .admin-profile-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .admin-profile-info strong {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 13px;
          font-weight: 650;
        }

        .admin-profile-info span {
          margin-top: 3px;
          color: #777777;
          font-size: 11px;
        }

        /* ====================================================
           NAVIGATION
        ==================================================== */

        .admin-navigation {
          flex: 1;
          overflow-y: auto;
          padding: 8px 12px;
        }

        .admin-nav-title {
          padding: 11px 12px 8px;
          color: #999999;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 1px;
        }

        .admin-nav-link {
          position: relative;
          min-height: 45px;
          margin: 3px 0;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 11px;
          border-radius: 9px;
          color: #555555;
          text-decoration: none;
          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .admin-nav-link:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .admin-nav-link-active {
          background: #111111;
          color: #ffffff;
        }

        .admin-nav-link-active:hover {
          background: #111111;
          color: #ffffff;
        }

        .admin-nav-icon {
          width: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .admin-nav-label {
          flex: 1;
          font-size: 13px;
          font-weight: 560;
        }

        .admin-nav-arrow {
          opacity: 0;
          transform: translateX(-3px);
          transition:
            opacity 0.18s ease,
            transform 0.18s ease;
        }

        .admin-nav-link:hover .admin-nav-arrow,
        .admin-nav-link-active .admin-nav-arrow {
          opacity: 1;
          transform: translateX(0);
        }

        /* ====================================================
           SIDEBAR BOTTOM
        ==================================================== */

        .admin-sidebar-bottom {
          padding: 12px;
          border-top: 1px solid #eeeeee;
        }

        .admin-bottom-link,
        .admin-logout-button {
          width: 100%;
          min-height: 43px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 11px;
          border-radius: 9px;
          background: transparent;
          color: #555555;
          text-align: left;
          cursor: pointer;
          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .admin-bottom-link:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .admin-logout-button {
          margin-top: 3px;
          color: #555555;
        }

        .admin-logout-button:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .admin-bottom-link span:last-child,
        .admin-logout-button span {
          font-size: 13px;
          font-weight: 560;
        }

        /* ====================================================
           MAIN
        ==================================================== */

        .admin-main {
          min-height: 100vh;
          margin-left: 268px;
          display: flex;
          flex-direction: column;
        }

        /* ====================================================
           HEADER
        ==================================================== */

        .admin-header {
          position: sticky;
          z-index: 900;
          top: 0;
          min-height: 72px;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.97);
          border-bottom: 1px solid #e8e8e8;
          backdrop-filter: blur(10px);
        }

        .admin-header-left,
        .admin-header-right {
          display: flex;
          align-items: center;
        }

        .admin-header-left {
          gap: 15px;
        }

        .admin-header-right {
          gap: 8px;
        }

        .admin-menu-button {
          display: none;
          width: 40px;
          height: 40px;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f5f5f5;
          color: #111111;
          cursor: pointer;
        }

        .admin-breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #999999;
          font-size: 13px;
        }

        .admin-breadcrumb strong {
          color: #111111;
          font-weight: 650;
        }

        .admin-header-icon-button {
          position: relative;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          background: transparent;
          color: #555555;
          cursor: pointer;
          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .admin-header-icon-button:hover,
        .admin-header-icon-active {
          background: #f3f3f3;
          color: #111111;
        }

        .admin-notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #111111;
          border: 1px solid #ffffff;
        }

        .admin-header-user {
          margin-left: 6px;
          padding: 4px 7px 4px 4px;
          display: flex;
          align-items: center;
          gap: 9px;
          background: transparent;
          border-radius: 10px;
          cursor: pointer;
        }

        .admin-header-user:hover {
          background: #f5f5f5;
        }

        .admin-header-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          font-size: 11px;
        }

        .admin-header-user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .admin-header-user-info strong {
          max-width: 140px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 12px;
          font-weight: 650;
        }

        .admin-header-user-info span {
          margin-top: 2px;
          color: #888888;
          font-size: 10px;
        }

        /* ====================================================
           SEARCH
        ==================================================== */

        .admin-search-panel {
          padding: 13px 30px;
          background: #ffffff;
          border-bottom: 1px solid #e9e9e9;
        }

        .admin-search-container {
          max-width: 720px;
          min-height: 44px;
          margin: 0 auto;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #dddddd;
          border-radius: 9px;
          background: #ffffff;
        }

        .admin-search-container > svg {
          color: #888888;
          flex-shrink: 0;
        }

        .admin-search-container input {
          flex: 1;
          min-width: 0;
          height: 42px;
          border: 0;
          outline: 0;
          color: #111111;
          background: transparent;
          font-size: 13px;
        }

        .admin-search-container input::placeholder {
          color: #999999;
        }

        .admin-search-container button {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: transparent;
          color: #777777;
          cursor: pointer;
        }

        .admin-search-container button:hover {
          background: #f2f2f2;
          color: #111111;
        }

        /* ====================================================
           CONTENT
        ==================================================== */

        .admin-content {
          flex: 1;
          width: 100%;
          padding: 30px;
        }

        /* ====================================================
           FOOTER
        ==================================================== */

        .admin-footer {
          min-height: 58px;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid #e8e8e8;
          background: #ffffff;
          color: #888888;
          font-size: 11px;
        }

        .admin-footer-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .admin-footer-separator {
          color: #cccccc;
        }

        /* ====================================================
           MOBILE OVERLAY
        ==================================================== */

        .admin-sidebar-overlay {
          display: none;
        }

        /* ====================================================
           TABLET
        ==================================================== */

        @media (max-width: 1024px) {

          .admin-sidebar {
            width: 235px;
          }

          .admin-main {
            margin-left: 235px;
          }

          .admin-header {
            padding: 0 22px;
          }

          .admin-content {
            padding: 24px;
          }

          .admin-footer {
            padding: 0 24px;
          }

          .admin-header-user-info {
            display: none;
          }

        }

        /* ====================================================
           MOBILE
        ==================================================== */

        @media (max-width: 768px) {

          .admin-sidebar {
            width: 280px;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
            box-shadow: 8px 0 30px rgba(0, 0, 0, 0.08);
          }

          .admin-sidebar-open {
            transform: translateX(0);
          }

          .admin-mobile-close {
            display: flex;
          }

          .admin-sidebar-overlay {
            position: fixed;
            z-index: 999;
            inset: 0;
            display: block;
            padding: 0;
            background: rgba(0, 0, 0, 0.38);
            cursor: pointer;
          }

          .admin-main {
            margin-left: 0;
          }

          .admin-menu-button {
            display: flex;
          }

          .admin-header {
            min-height: 64px;
            padding: 0 16px;
          }

          .admin-header-left {
            gap: 10px;
          }

          .admin-header-right {
            gap: 2px;
          }

          .admin-header-user {
            margin-left: 2px;
          }

          .admin-header-avatar {
            width: 34px;
            height: 34px;
          }

          .admin-breadcrumb span,
          .admin-breadcrumb svg {
            display: none;
          }

          .admin-breadcrumb strong {
            font-size: 13px;
          }

          .admin-search-panel {
            padding: 10px 16px;
          }

          .admin-content {
            padding: 18px 16px;
          }

          .admin-footer {
            min-height: auto;
            padding: 16px;
            flex-direction: column;
            gap: 7px;
            align-items: flex-start;
          }

        }

        /* ====================================================
           SMALL MOBILE
        ==================================================== */

        @media (max-width: 480px) {

          .admin-header-icon-button {
            width: 36px;
            height: 36px;
          }

          .admin-header-user-info {
            display: none;
          }

          .admin-header-avatar {
            width: 33px;
            height: 33px;
          }

          .admin-content {
            padding: 15px 12px;
          }

          .admin-footer-right {
            flex-wrap: wrap;
          }

        }

        /* ====================================================
           REDUCED MOTION
        ==================================================== */

        @media (prefers-reduced-motion: reduce) {

          .admin-nav-link,
          .admin-sidebar,
          .admin-header-icon-button,
          .admin-bottom-link,
          .admin-logout-button,
          .admin-nav-arrow {
            transition: none;
          }

        }

      `}</style>
    </div>
  );
}

export default AdminLayout;