import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  BriefcaseBusiness,
  PlusCircle,
  UsersRound,
  BrainCircuit,
  FileText,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Search,
  CircleHelp,
  UserRound,
  ClipboardList,
  BarChart3,
} from "lucide-react";

const RecruiterLayout = () => {
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | GET USER FROM LOCAL STORAGE
  |--------------------------------------------------------------------------
  */

  const getStoredUser = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      return JSON.parse(storedUser);
    } catch (error) {
      console.error("Unable to read recruiter user:", error);
      return null;
    }
  };

  const user = getStoredUser();

  const firstName =
    user?.first_name ||
    user?.firstName ||
    user?.name?.split(" ")?.[0] ||
    "Recruiter";

  const lastName =
    user?.last_name ||
    user?.lastName ||
    "";

  const fullName =
    `${firstName} ${lastName}`.trim() || "Recruiter";

  const email =
    user?.email || "recruiter@example.com";

  /*
  |--------------------------------------------------------------------------
  | INITIALS
  |--------------------------------------------------------------------------
  */

  const getInitials = () => {
    const firstInitial =
      firstName?.charAt(0)?.toUpperCase() || "R";

    const lastInitial =
      lastName?.charAt(0)?.toUpperCase() || "";

    return `${firstInitial}${lastInitial}`;
  };

  /*
  |--------------------------------------------------------------------------
  | LOGOUT
  |--------------------------------------------------------------------------
  */

  const handleLogout = () => {
    try {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");

      // Remove older authentication keys if they exist.
      localStorage.removeItem("token");
      localStorage.removeItem("authUser");

      setProfileOpen(false);
      setMobileOpen(false);

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error("Logout error:", error);

      navigate("/login", {
        replace: true,
      });
    }
  };

  /*
  |--------------------------------------------------------------------------
  | CLOSE MOBILE MENU
  |--------------------------------------------------------------------------
  */

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  /*
  |--------------------------------------------------------------------------
  | MAIN NAVIGATION
  |--------------------------------------------------------------------------
  */

  const mainNavigation = [
    {
      label: "Dashboard",
      path: "/recruiter/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Company Profile",
      path: "/recruiter/company",
      icon: Building2,
    },
    {
      label: "Post a Job",
      path: "/recruiter/post-job",
      icon: PlusCircle,
    },
    {
      label: "My Jobs",
      path: "/recruiter/jobs",
      icon: BriefcaseBusiness,
    },
    {
      label: "Applications",
      path: "/recruiter/applications",
      icon: ClipboardList,
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | AI / CANDIDATE NAVIGATION
  |--------------------------------------------------------------------------
  */

  const recruitmentNavigation = [
    {
      label: "Candidates",
      path: "/recruiter/candidates",
      icon: UsersRound,
    },
    {
      label: "AI Shortlisting",
      path: "/recruiter/ai-shortlisting",
      icon: BrainCircuit,
    },
    {
      label: "Resume Screening",
      path: "/recruiter/resume-screening",
      icon: FileText,
    },
    {
      label: "Reports",
      path: "/recruiter/reports",
      icon: BarChart3,
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | OTHER NAVIGATION
  |--------------------------------------------------------------------------
  */

  const otherNavigation = [
    {
      label: "Notifications",
      path: "/recruiter/notifications",
      icon: Bell,
    },
    {
      label: "Settings",
      path: "/recruiter/settings",
      icon: Settings,
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | ACTIVE LINK CLASS
  |--------------------------------------------------------------------------
  */

  const getNavLinkClass = ({ isActive }) =>
    `recruiter-nav-link ${
      isActive ? "recruiter-nav-link-active" : ""
    }`;

  /*
  |--------------------------------------------------------------------------
  | PROFILE ACTIONS
  |--------------------------------------------------------------------------
  */

  const openProfile = () => {
    setProfileOpen(false);
    navigate("/recruiter/profile");
  };

  const openCompany = () => {
    setProfileOpen(false);
    navigate("/recruiter/company");
  };

  const openSettings = () => {
    setProfileOpen(false);
    navigate("/recruiter/settings");
  };

  /*
  |--------------------------------------------------------------------------
  | COMPONENT
  |--------------------------------------------------------------------------
  */

  return (
    <div className="recruiter-layout">

      {/* ==========================================================
          GLOBAL CSS
      ========================================================== */}

      <style>{`
        * {
          box-sizing: border-box;
        }

        .recruiter-layout {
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

        .recruiter-layout button,
        .recruiter-layout input {
          font-family: inherit;
        }

        /* ==========================================================
           MOBILE OVERLAY
        ========================================================== */

        .recruiter-mobile-overlay {
          display: none;
        }

        /* ==========================================================
           SIDEBAR
        ========================================================== */

        .recruiter-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 260px;
          z-index: 1000;

          display: flex;
          flex-direction: column;

          background: #ffffff;
          border-right: 1px solid #e5e5e5;
        }

        /* ==========================================================
           LOGO
        ========================================================== */

        .recruiter-logo-area {
          height: 78px;
          padding: 0 22px;

          display: flex;
          align-items: center;

          border-bottom: 1px solid #eeeeee;
        }

        .recruiter-logo {
          display: flex;
          align-items: center;
          gap: 11px;

          color: #111111;
          text-decoration: none;
        }

        .recruiter-logo-mark {
          width: 38px;
          height: 38px;

          display: flex;
          align-items: center;
          justify-content: center;

          background: #111111;
          color: #ffffff;

          border-radius: 10px;

          font-size: 14px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .recruiter-logo-text {
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.4px;
          white-space: nowrap;
        }

        .recruiter-logo-subtitle {
          display: block;

          margin-top: 2px;

          color: #858585;

          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.25px;
        }

        /* ==========================================================
           SIDEBAR CONTENT
        ========================================================== */

        .recruiter-sidebar-content {
          flex: 1;

          padding: 23px 14px 15px;

          overflow-y: auto;
        }

        .recruiter-menu-group {
          margin-bottom: 25px;
        }

        .recruiter-menu-title {
          padding: 0 11px;
          margin-bottom: 9px;

          color: #999999;

          font-size: 10px;
          font-weight: 750;

          letter-spacing: 1.1px;
          text-transform: uppercase;
        }

        /* ==========================================================
           NAVIGATION LINKS
        ========================================================== */

        .recruiter-nav-link {
          min-height: 45px;

          margin-bottom: 4px;
          padding: 0 12px;

          display: flex;
          align-items: center;
          gap: 12px;

          color: #555555;
          background: transparent;

          border-radius: 9px;

          text-decoration: none;

          font-size: 13px;
          font-weight: 550;

          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .recruiter-nav-link:hover {
          background: #f3f3f3;
          color: #111111;
        }

        .recruiter-nav-link-active {
          background: #111111;
          color: #ffffff;
          font-weight: 650;
        }

        .recruiter-nav-link-active:hover {
          background: #111111;
          color: #ffffff;
        }

        .recruiter-nav-icon {
          width: 18px;
          height: 18px;

          flex-shrink: 0;
        }

        /* ==========================================================
           SIDEBAR FOOTER
        ========================================================== */

        .recruiter-sidebar-footer {
          padding: 14px;

          border-top: 1px solid #eeeeee;
        }

        .recruiter-help-box {
          padding: 12px;
          margin-bottom: 12px;

          background: #fafafa;

          border: 1px solid #e7e7e7;
          border-radius: 10px;
        }

        .recruiter-help-row {
          display: flex;
          align-items: flex-start;
          gap: 9px;
        }

        .recruiter-help-icon {
          width: 17px;
          height: 17px;

          margin-top: 1px;

          flex-shrink: 0;
        }

        .recruiter-help-title {
          margin: 0 0 3px;

          color: #222222;

          font-size: 12px;
          font-weight: 700;
        }

        .recruiter-help-text {
          margin: 0;

          color: #777777;

          font-size: 10px;
          line-height: 1.45;
        }

        .recruiter-logout-button {
          width: 100%;
          min-height: 43px;

          padding: 0 12px;

          display: flex;
          align-items: center;
          gap: 11px;

          background: transparent;
          color: #555555;

          border: 0;
          border-radius: 9px;

          font-size: 13px;
          font-weight: 600;

          cursor: pointer;

          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .recruiter-logout-button:hover {
          background: #f3f3f3;
          color: #111111;
        }

        /* ==========================================================
           MAIN WRAPPER
        ========================================================== */

        .recruiter-main-wrapper {
          min-height: 100vh;
          margin-left: 260px;
        }

        /* ==========================================================
           HEADER
        ========================================================== */

        .recruiter-header {
          position: sticky;
          top: 0;
          z-index: 900;

          height: 78px;

          padding: 0 30px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          background: rgba(255, 255, 255, 0.96);

          border-bottom: 1px solid #e8e8e8;

          backdrop-filter: blur(8px);
        }

        .recruiter-header-left {
          min-width: 0;

          display: flex;
          align-items: center;
          gap: 13px;
        }

        .recruiter-mobile-menu-button {
          display: none;

          width: 40px;
          height: 40px;

          align-items: center;
          justify-content: center;

          background: #ffffff;
          color: #111111;

          border: 1px solid #e1e1e1;
          border-radius: 8px;

          cursor: pointer;
        }

        .recruiter-header-title {
          margin: 0;

          color: #111111;

          font-size: 18px;
          font-weight: 750;
          letter-spacing: -0.4px;
        }

        .recruiter-header-subtitle {
          margin: 3px 0 0;

          color: #777777;

          font-size: 11px;
        }

        /* ==========================================================
           HEADER RIGHT
        ========================================================== */

        .recruiter-header-right {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        /* ==========================================================
           SEARCH
        ========================================================== */

        .recruiter-search {
          width: 225px;
          height: 40px;

          padding: 0 12px;

          display: flex;
          align-items: center;
          gap: 8px;

          background: #fafafa;

          border: 1px solid #e2e2e2;
          border-radius: 8px;
        }

        .recruiter-search-icon {
          width: 16px;
          height: 16px;

          flex-shrink: 0;

          color: #888888;
        }

        .recruiter-search-input {
          width: 100%;

          border: 0;
          outline: 0;

          background: transparent;
          color: #111111;

          font-size: 12px;
        }

        .recruiter-search-input::placeholder {
          color: #999999;
        }

        /* ==========================================================
           NOTIFICATION
        ========================================================== */

        .recruiter-notification-button {
          position: relative;

          width: 40px;
          height: 40px;

          display: flex;
          align-items: center;
          justify-content: center;

          background: #ffffff;
          color: #444444;

          border: 1px solid #e2e2e2;
          border-radius: 8px;

          cursor: pointer;

          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .recruiter-notification-button:hover {
          background: #f5f5f5;
          color: #111111;
        }

        .recruiter-notification-icon {
          width: 18px;
          height: 18px;
        }

        .recruiter-notification-dot {
          position: absolute;

          top: 8px;
          right: 8px;

          width: 7px;
          height: 7px;

          background: #111111;

          border: 1.5px solid #ffffff;
          border-radius: 50%;
        }

        /* ==========================================================
           PROFILE
        ========================================================== */

        .recruiter-profile-wrapper {
          position: relative;
        }

        .recruiter-profile-button {
          min-height: 42px;

          padding: 3px 7px 3px 4px;

          display: flex;
          align-items: center;
          gap: 9px;

          background: #ffffff;

          border: 1px solid #e2e2e2;
          border-radius: 9px;

          cursor: pointer;
        }

        .recruiter-avatar {
          width: 34px;
          height: 34px;

          display: flex;
          align-items: center;
          justify-content: center;

          background: #111111;
          color: #ffffff;

          border-radius: 8px;

          font-size: 11px;
          font-weight: 750;
        }

        .recruiter-profile-info {
          min-width: 0;

          text-align: left;
        }

        .recruiter-profile-name {
          max-width: 135px;

          overflow: hidden;

          color: #222222;

          font-size: 12px;
          font-weight: 700;

          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .recruiter-profile-role {
          margin-top: 2px;

          color: #888888;

          font-size: 10px;
        }

        .recruiter-profile-chevron {
          width: 15px;
          height: 15px;

          color: #777777;
        }

        /* ==========================================================
           PROFILE DROPDOWN
        ========================================================== */

        .recruiter-profile-dropdown {
          position: absolute;

          top: calc(100% + 8px);
          right: 0;

          width: 225px;

          padding: 7px;

          background: #ffffff;

          border: 1px solid #e2e2e2;
          border-radius: 10px;

          box-shadow:
            0 12px 30px rgba(0, 0, 0, 0.09);

          z-index: 1100;
        }

        .recruiter-dropdown-user {
          padding: 11px;
          margin-bottom: 5px;

          border-bottom: 1px solid #eeeeee;
        }

        .recruiter-dropdown-name {
          margin: 0;

          color: #111111;

          font-size: 12px;
          font-weight: 700;
        }

        .recruiter-dropdown-email {
          margin: 3px 0 0;

          overflow: hidden;

          color: #888888;

          font-size: 10px;

          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .recruiter-dropdown-item {
          width: 100%;
          min-height: 39px;

          padding: 0 10px;

          display: flex;
          align-items: center;
          gap: 9px;

          background: transparent;
          color: #444444;

          border: 0;
          border-radius: 7px;

          font-size: 12px;
          font-weight: 550;

          text-align: left;

          cursor: pointer;

          transition:
            background 0.18s ease,
            color 0.18s ease;
        }

        .recruiter-dropdown-item:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .recruiter-dropdown-icon {
          width: 16px;
          height: 16px;
        }

        /* ==========================================================
           CONTENT
        ========================================================== */

        .recruiter-content {
          width: 100%;
          max-width: 1500px;

          margin: 0 auto;

          padding: 30px;
        }

        /* ==========================================================
           FOOTER
        ========================================================== */

        .recruiter-footer {
          margin-left: 260px;

          padding: 20px 30px 26px;

          color: #888888;

          font-size: 11px;

          text-align: center;
        }

        /* ==========================================================
           TABLET
        ========================================================== */

        @media (max-width: 1100px) {
          .recruiter-sidebar {
            width: 230px;
          }

          .recruiter-main-wrapper {
            margin-left: 230px;
          }

          .recruiter-footer {
            margin-left: 230px;
          }

          .recruiter-search {
            width: 175px;
          }

          .recruiter-profile-info {
            display: none;
          }
        }

        /* ==========================================================
           MOBILE
        ========================================================== */

        @media (max-width: 768px) {
          .recruiter-sidebar {
            width: 270px;

            transform: translateX(-100%);

            transition:
              transform 0.25s ease;

            box-shadow: none;
          }

          .recruiter-sidebar.recruiter-sidebar-open {
            transform: translateX(0);

            box-shadow:
              10px 0 35px rgba(0, 0, 0, 0.12);
          }

          .recruiter-mobile-overlay {
            display: block;

            position: fixed;
            inset: 0;

            z-index: 950;

            background: rgba(0, 0, 0, 0.35);
          }

          .recruiter-main-wrapper {
            margin-left: 0;
          }

          .recruiter-footer {
            margin-left: 0;
          }

          .recruiter-header {
            height: 68px;

            padding: 0 16px;
          }

          .recruiter-mobile-menu-button {
            display: flex;
          }

          .recruiter-header-title {
            font-size: 16px;
          }

          .recruiter-header-subtitle {
            display: none;
          }

          .recruiter-search {
            display: none;
          }

          .recruiter-content {
            padding: 20px 16px;
          }

          .recruiter-footer {
            padding: 18px 16px 24px;
          }

          .recruiter-profile-button {
            padding: 2px;

            border: 0;
          }

          .recruiter-profile-info,
          .recruiter-profile-role,
          .recruiter-profile-chevron {
            display: none;
          }

          .recruiter-notification-button {
            width: 38px;
            height: 38px;
          }
        }

        /* ==========================================================
           SMALL MOBILE
        ========================================================== */

        @media (max-width: 480px) {
          .recruiter-header {
            padding: 0 12px;
          }

          .recruiter-header-right {
            gap: 7px;
          }

          .recruiter-header-title {
            font-size: 15px;
          }

          .recruiter-mobile-menu-button {
            width: 36px;
            height: 36px;
          }

          .recruiter-avatar {
            width: 34px;
            height: 34px;
          }

          .recruiter-content {
            padding: 16px 12px;
          }
        }

        /* ==========================================================
           ACCESSIBILITY
        ========================================================== */

        .recruiter-nav-link:focus-visible,
        .recruiter-logout-button:focus-visible,
        .recruiter-mobile-menu-button:focus-visible,
        .recruiter-profile-button:focus-visible,
        .recruiter-notification-button:focus-visible,
        .recruiter-dropdown-item:focus-visible {
          outline: 2px solid #111111;
          outline-offset: 2px;
        }

        @media (prefers-reduced-motion: reduce) {
          .recruiter-nav-link,
          .recruiter-sidebar,
          .recruiter-logout-button {
            transition: none;
          }
        }
      `}</style>

      {/* ==========================================================
          MOBILE OVERLAY
      ========================================================== */}

      {mobileOpen && (
        <div
          className="recruiter-mobile-overlay"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* ==========================================================
          SIDEBAR
      ========================================================== */}

      <aside
        className={`recruiter-sidebar ${
          mobileOpen
            ? "recruiter-sidebar-open"
            : ""
        }`}
      >
        {/* Logo */}

        <div className="recruiter-logo-area">
          <NavLink
            to="/recruiter/dashboard"
            className="recruiter-logo"
            onClick={closeMobileMenu}
          >
            <div className="recruiter-logo-mark">
              AI
            </div>

            <div>
              <div className="recruiter-logo-text">
                Resume Portal
              </div>

              <span className="recruiter-logo-subtitle">
                AI-Powered Recruitment
              </span>
            </div>
          </NavLink>
        </div>

        {/* Sidebar Navigation */}

        <div className="recruiter-sidebar-content">

          {/* Main */}

          <div className="recruiter-menu-group">
            <div className="recruiter-menu-title">
              Recruitment
            </div>

            {mainNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={getNavLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Icon className="recruiter-nav-icon" />

                  <span>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>

          {/* Candidates / AI */}

          <div className="recruiter-menu-group">
            <div className="recruiter-menu-title">
              AI & Candidates
            </div>

            {recruitmentNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={getNavLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Icon className="recruiter-nav-icon" />

                  <span>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>

          {/* Other */}

          <div className="recruiter-menu-group">
            <div className="recruiter-menu-title">
              Account
            </div>

            {otherNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={getNavLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Icon className="recruiter-nav-icon" />

                  <span>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer */}

        <div className="recruiter-sidebar-footer">

          <div className="recruiter-help-box">
            <div className="recruiter-help-row">
              <CircleHelp className="recruiter-help-icon" />

              <div>
                <p className="recruiter-help-title">
                  Recruiter Help
                </p>

                <p className="recruiter-help-text">
                  Manage jobs, applications and
                  AI candidate screening.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="recruiter-logout-button"
            onClick={handleLogout}
          >
            <LogOut className="recruiter-nav-icon" />

            <span>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* ==========================================================
          MAIN WRAPPER
      ========================================================== */}

      <div className="recruiter-main-wrapper">

        {/* ========================================================
            HEADER
        ======================================================== */}

        <header className="recruiter-header">

          {/* Header Left */}

          <div className="recruiter-header-left">

            <button
              type="button"
              className="recruiter-mobile-menu-button"
              onClick={() =>
                setMobileOpen(
                  (previous) => !previous
                )
              }
              aria-label={
                mobileOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X size={19} />
              ) : (
                <Menu size={19} />
              )}
            </button>

            <div>
              <h1 className="recruiter-header-title">
                Recruiter Portal
              </h1>

              <p className="recruiter-header-subtitle">
                Manage jobs, candidates and recruitment
              </p>
            </div>
          </div>

          {/* Header Right */}

          <div className="recruiter-header-right">

            {/* Search */}

            <div className="recruiter-search">
              <Search className="recruiter-search-icon" />

              <input
                type="search"
                className="recruiter-search-input"
                placeholder="Search candidates..."
                aria-label="Search candidates"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    navigate(
                      "/recruiter/candidates"
                    );
                  }
                }}
              />
            </div>

            {/* Notification */}

            <button
              type="button"
              className="recruiter-notification-button"
              aria-label="Notifications"
              onClick={() =>
                navigate(
                  "/recruiter/notifications"
                )
              }
            >
              <Bell className="recruiter-notification-icon" />

              <span
                className="recruiter-notification-dot"
                aria-hidden="true"
              />
            </button>

            {/* Profile */}

            <div className="recruiter-profile-wrapper">

              <button
                type="button"
                className="recruiter-profile-button"
                onClick={() =>
                  setProfileOpen(
                    (previous) => !previous
                  )
                }
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <div className="recruiter-avatar">
                  {getInitials()}
                </div>

                <div className="recruiter-profile-info">
                  <div className="recruiter-profile-name">
                    {fullName}
                  </div>

                  <div className="recruiter-profile-role">
                    Recruiter
                  </div>
                </div>

                <ChevronDown className="recruiter-profile-chevron" />
              </button>

              {/* Dropdown */}

              {profileOpen && (
                <div
                  className="recruiter-profile-dropdown"
                  role="menu"
                >

                  <div className="recruiter-dropdown-user">
                    <p className="recruiter-dropdown-name">
                      {fullName}
                    </p>

                    <p className="recruiter-dropdown-email">
                      {email}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="recruiter-dropdown-item"
                    onClick={openProfile}
                    role="menuitem"
                  >
                    <UserRound className="recruiter-dropdown-icon" />

                    <span>
                      My Profile
                    </span>
                  </button>

                  <button
                    type="button"
                    className="recruiter-dropdown-item"
                    onClick={openCompany}
                    role="menuitem"
                  >
                    <Building2 className="recruiter-dropdown-icon" />

                    <span>
                      Company Profile
                    </span>
                  </button>

                  <button
                    type="button"
                    className="recruiter-dropdown-item"
                    onClick={openSettings}
                    role="menuitem"
                  >
                    <Settings className="recruiter-dropdown-icon" />

                    <span>
                      Settings
                    </span>
                  </button>

                  <button
                    type="button"
                    className="recruiter-dropdown-item"
                    onClick={handleLogout}
                    role="menuitem"
                  >
                    <LogOut className="recruiter-dropdown-icon" />

                    <span>
                      Logout
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ========================================================
            PAGE CONTENT
        ======================================================== */}

        <main className="recruiter-content">
          <Outlet />
        </main>
      </div>

      {/* ==========================================================
          FOOTER
      ========================================================== */}

      <footer className="recruiter-footer">
        © {new Date().getFullYear()} AI-Powered Resume
        Screening & Job Portal. All rights reserved.
      </footer>
    </div>
  );
};

export default RecruiterLayout;
