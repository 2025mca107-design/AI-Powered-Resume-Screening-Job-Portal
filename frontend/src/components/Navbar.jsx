// File: frontend/src/components/Navbar.jsx

import React, { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  BriefcaseBusiness,
  Menu,
  X,
  ChevronDown,
  UserRound,
  LayoutDashboard,
  FileText,
  Bookmark,
  Settings,
  LogOut,
  Search,
  Users,
  Sparkles,
  Building2,
  CircleHelp,
  Home,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

/* =========================================================
   NAVBAR — AI-POWERED RESUME SCREENING & JOB PORTAL
   Black-and-white professional responsive design
========================================================= */

const PUBLIC_LINKS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Find Jobs", to: "/jobs", icon: Search },
  { label: "About", to: "/about", icon: CircleHelp },
];

const JOB_SEEKER_LINKS = [
  {
    label: "Dashboard",
    to: "/job-seeker/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Find Jobs",
    to: "/jobs",
    icon: Search,
  },
  {
    label: "Recommended Jobs",
    to: "/job-seeker/recommended-jobs",
    icon: Sparkles,
  },
  {
    label: "Saved Jobs",
    to: "/job-seeker/saved-jobs",
    icon: Bookmark,
  },
  {
    label: "Applications",
    to: "/job-seeker/applications",
    icon: FileText,
  },
];

const RECRUITER_LINKS = [
  {
    label: "Dashboard",
    to: "/recruiter/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Manage Jobs",
    to: "/recruiter/jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Candidates",
    to: "/recruiter/candidates",
    icon: Users,
  },
  {
    label: "AI Shortlisting",
    to: "/recruiter/ai-shortlisting",
    icon: Sparkles,
  },
];

const ADMIN_LINKS = [
  {
    label: "Dashboard",
    to: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Manage Users",
    to: "/admin/users",
    icon: Users,
  },
  {
    label: "Manage Jobs",
    to: "/admin/jobs",
    icon: BriefcaseBusiness,
  },
];

const STYLES = `
  .nh-navbar,
  .nh-navbar * {
    box-sizing: border-box;
  }

  .nh-navbar {
    --nh-black: #111111;
    --nh-text: #222222;
    --nh-muted: #707070;
    --nh-border: #e7e7e7;
    --nh-white: #ffffff;
    position: sticky;
    top: 0;
    z-index: 1000;
    width: 100%;
    background: rgba(255, 255, 255, 0.97);
    border-bottom: 1px solid var(--nh-border);
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI",
      Roboto, Helvetica, Arial, sans-serif;
    color: var(--nh-text);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  .nh-navbar__container {
    width: min(100% - 48px, 1440px);
    min-height: 76px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
  }

  .nh-navbar__brand {
    display: inline-flex;
    align-items: center;
    gap: 11px;
    flex-shrink: 0;
    color: var(--nh-black);
    text-decoration: none;
  }

  .nh-navbar__brand-mark {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: var(--nh-black);
    color: var(--nh-white);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .nh-navbar__brand-copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .nh-navbar__brand-name {
    font-size: 19px;
    line-height: 1.1;
    letter-spacing: -0.7px;
    font-weight: 800;
  }

  .nh-navbar__brand-caption {
    color: var(--nh-muted);
    font-size: 10px;
    letter-spacing: 1.1px;
    text-transform: uppercase;
    font-weight: 700;
  }

  .nh-navbar__links {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    flex: 1;
  }

  .nh-navbar__link {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 13px;
    border-radius: 9px;
    color: #555555;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition: background 160ms ease, color 160ms ease;
  }

  .nh-navbar__link:hover {
    background: #f5f5f5;
    color: var(--nh-black);
  }

  .nh-navbar__link--active {
    color: var(--nh-black);
    background: #f0f0f0;
  }

  .nh-navbar__link--active::after {
    position: absolute;
    content: "";
    left: 13px;
    right: 13px;
    bottom: 3px;
    height: 2px;
    border-radius: 2px;
    background: var(--nh-black);
  }

  .nh-navbar__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    flex-shrink: 0;
  }

  .nh-navbar__button {
    min-height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 0 17px;
    border: 1px solid var(--nh-black);
    border-radius: 9px;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    transition: background 160ms ease, color 160ms ease,
      border-color 160ms ease, transform 160ms ease;
  }

  .nh-navbar__button:active {
    transform: scale(0.98);
  }

  .nh-navbar__button--primary {
    background: var(--nh-black);
    color: var(--nh-white);
  }

  .nh-navbar__button--primary:hover {
    background: #333333;
    border-color: #333333;
  }

  .nh-navbar__button--secondary {
    background: var(--nh-white);
    color: var(--nh-black);
  }

  .nh-navbar__button--secondary:hover {
    background: #f4f4f4;
  }

  .nh-navbar__profile-wrap {
    position: relative;
  }

  .nh-navbar__profile-button {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-height: 44px;
    padding: 5px 10px 5px 6px;
    border: 1px solid var(--nh-border);
    border-radius: 11px;
    background: var(--nh-white);
    color: var(--nh-black);
    cursor: pointer;
    font: inherit;
  }

  .nh-navbar__profile-button:hover,
  .nh-navbar__profile-button[aria-expanded="true"] {
    background: #f8f8f8;
    border-color: #cfcfcf;
  }

  .nh-navbar__avatar {
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    background: var(--nh-black);
    color: var(--nh-white);
    font-size: 12px;
    font-weight: 800;
    flex-shrink: 0;
  }

  .nh-navbar__profile-text {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
    max-width: 130px;
  }

  .nh-navbar__profile-name {
    max-width: 130px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    font-weight: 750;
  }

  .nh-navbar__profile-role {
    color: var(--nh-muted);
    font-size: 10px;
    text-transform: capitalize;
  }

  .nh-navbar__dropdown {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    z-index: 1100;
    width: 245px;
    padding: 8px;
    border: 1px solid var(--nh-border);
    border-radius: 13px;
    background: var(--nh-white);
    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.12);
    animation: nh-dropdown-in 150ms ease-out;
  }

  .nh-navbar__dropdown-heading {
    padding: 12px 11px;
    border-bottom: 1px solid #eeeeee;
    margin-bottom: 5px;
  }

  .nh-navbar__dropdown-name {
    font-size: 13px;
    font-weight: 800;
    color: var(--nh-black);
    overflow-wrap: anywhere;
  }

  .nh-navbar__dropdown-email {
    margin-top: 4px;
    font-size: 11px;
    color: var(--nh-muted);
    overflow-wrap: anywhere;
  }

  .nh-navbar__dropdown-link,
  .nh-navbar__dropdown-button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #3f3f3f;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }

  .nh-navbar__dropdown-link:hover,
  .nh-navbar__dropdown-button:hover {
    background: #f3f3f3;
    color: var(--nh-black);
  }

  .nh-navbar__dropdown-button--danger {
    color: #a32323;
  }

  .nh-navbar__dropdown-divider {
    height: 1px;
    margin: 6px 4px;
    background: #eeeeee;
  }

  .nh-navbar__mobile-toggle {
    width: 43px;
    height: 43px;
    display: none;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--nh-border);
    border-radius: 10px;
    background: var(--nh-white);
    color: var(--nh-black);
    cursor: pointer;
  }

  .nh-navbar__mobile-panel {
    display: none;
  }

  .nh-navbar__mobile-auth {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    padding: 14px 0 4px;
    border-top: 1px solid var(--nh-border);
    margin-top: 10px;
  }

  .nh-navbar__mobile-auth .nh-navbar__button {
    width: 100%;
    padding: 0 10px;
  }

  .nh-navbar__mobile-user {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px;
    margin-bottom: 8px;
    border: 1px solid var(--nh-border);
    border-radius: 10px;
  }

  .nh-navbar__mobile-user-info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .nh-navbar__mobile-user-name {
    font-size: 13px;
    font-weight: 750;
    overflow-wrap: anywhere;
  }

  .nh-navbar__mobile-user-role {
    font-size: 11px;
    color: var(--nh-muted);
    text-transform: capitalize;
  }

  .nh-navbar__mobile-logout {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px;
    margin-top: 10px;
    border: 1px solid #e7caca;
    border-radius: 9px;
    background: #fffafa;
    color: #9e2222;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }

  .nh-navbar__error {
    margin: 8px 0 0;
    color: #a32323;
    font-size: 12px;
  }

  .nh-navbar__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @keyframes nh-dropdown-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 1120px) {
    .nh-navbar__container {
      width: min(100% - 32px, 1440px);
      gap: 15px;
    }

    .nh-navbar__links {
      gap: 1px;
    }

    .nh-navbar__link {
      padding: 10px;
      font-size: 12px;
    }

    .nh-navbar__button {
      padding: 0 13px;
    }

    .nh-navbar__brand-caption {
      letter-spacing: 0.7px;
    }
  }

  @media (max-width: 920px) {
    .nh-navbar__container {
      min-height: 70px;
    }

    .nh-navbar__links,
    .nh-navbar__desktop-actions {
      display: none;
    }

    .nh-navbar__mobile-toggle {
      display: inline-flex;
    }

    .nh-navbar__mobile-panel {
      display: block;
      width: 100%;
      max-height: calc(100vh - 70px);
      overflow-y: auto;
      padding: 0 24px 20px;
      border-top: 1px solid #f0f0f0;
      background: var(--nh-white);
      animation: nh-dropdown-in 150ms ease-out;
    }

    .nh-navbar__mobile-links {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 14px 0;
    }

    .nh-navbar__mobile-links .nh-navbar__link {
      width: 100%;
      padding: 13px 12px;
      font-size: 14px;
    }

    .nh-navbar__mobile-links .nh-navbar__link--active::after {
      left: 12px;
      right: auto;
      bottom: 8px;
      width: 3px;
      height: calc(100% - 16px);
      border-radius: 3px;
    }

    .nh-navbar__mobile-links .nh-navbar__link--active {
      padding-left: 20px;
    }

    .nh-navbar__mobile-auth {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (max-width: 480px) {
    .nh-navbar__container {
      width: calc(100% - 28px);
      min-height: 66px;
    }

    .nh-navbar__brand-mark {
      width: 38px;
      height: 38px;
      border-radius: 10px;
    }

    .nh-navbar__brand-name {
      font-size: 17px;
    }

    .nh-navbar__brand-caption {
      font-size: 9px;
      letter-spacing: 0.45px;
    }

    .nh-navbar__mobile-panel {
      padding: 0 14px 18px;
      max-height: calc(100vh - 66px);
    }

    .nh-navbar__mobile-auth {
      grid-template-columns: 1fr;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .nh-navbar *,
    .nh-navbar *::before,
    .nh-navbar *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;

function getDisplayName(user) {
  if (!user || typeof user !== "object") return "My Account";

  const fullName = [user.first_name, user.last_name]
    .filter((part) => typeof part === "string" && part.trim())
    .join(" ")
    .trim();

  return (
    user.name ||
    user.full_name ||
    user.username ||
    fullName ||
    user.email ||
    "My Account"
  );
}

function getInitials(name) {
  if (!name || typeof name !== "string") return "U";

  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return "U";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function normalizeRole(role) {
  const value = String(role || "jobseeker")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (["admin", "administrator", "superuser"].includes(value)) {
    return "admin";
  }

  if (["recruiter", "employer", "hr"].includes(value)) {
    return "recruiter";
  }

  return "jobseeker";
}

function getRoleLinks(role) {
  if (role === "admin") return ADMIN_LINKS;
  if (role === "recruiter") return RECRUITER_LINKS;
  return JOB_SEEKER_LINKS;
}

export default function Navbar() {
  const auth = useAuth();

  const {
    user,
    role: contextRole,
    loading: authLoading,
    isAuthenticated,
    logout,
  } = auth;

  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const navbarRef = useRef(null);

  const authenticated = Boolean(isAuthenticated && user);
  const displayName = getDisplayName(user);
  const email = user?.email || "";
  const normalizedRole = normalizeRole(contextRole || user?.role);
  const roleLinks = getRoleLinks(normalizedRole);

  const isPublicArea = !authenticated;
  const links = isPublicArea ? PUBLIC_LINKS : roleLinks;

  const profilePath =
    normalizedRole === "admin"
      ? "/admin/dashboard"
      : normalizedRole === "recruiter"
        ? "/recruiter/dashboard"
        : "/job-seeker/profile";

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      if (typeof logout !== "function") {
        throw new Error(
          "Logout is not configured in AuthContext. Please check your authentication setup."
        );
      }

      await logout();

      setProfileOpen(false);
      setMobileOpen(false);

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Navbar logout failed:", error);

      setLogoutError(
        error?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  function renderLinks(mobile = false) {
    return links.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={`${item.label}-${item.to}`}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            `nh-navbar__link${isActive ? " nh-navbar__link--active" : ""}`
          }
          onClick={() => {
            if (mobile) setMobileOpen(false);
            setProfileOpen(false);
          }}
        >
          {mobile && <Icon size={17} aria-hidden="true" />}
          <span>{item.label}</span>
        </NavLink>
      );
    });
  }

  function renderProfileDropdown() {
    return (
      <div className="nh-navbar__profile-wrap">
        <button
          type="button"
          className="nh-navbar__profile-button"
          aria-expanded={profileOpen}
          aria-haspopup="menu"
          aria-label="Open account menu"
          onClick={() => {
            setProfileOpen((previous) => !previous);
            setLogoutError("");
          }}
        >
          <span className="nh-navbar__avatar" aria-hidden="true">
            {getInitials(displayName)}
          </span>

          <span className="nh-navbar__profile-text">
            <span className="nh-navbar__profile-name">
              {displayName}
            </span>
            <span className="nh-navbar__profile-role">
              {normalizedRole.replace(/_/g, " ")}
            </span>
          </span>

          <ChevronDown size={15} aria-hidden="true" />
        </button>

        {profileOpen && (
          <div className="nh-navbar__dropdown" role="menu">
            <div className="nh-navbar__dropdown-heading">
              <div className="nh-navbar__dropdown-name">
                {displayName}
              </div>
              {email && (
                <div className="nh-navbar__dropdown-email">
                  {email}
                </div>
              )}
            </div>

            <Link
              to={profilePath}
              className="nh-navbar__dropdown-link"
              role="menuitem"
              onClick={() => setProfileOpen(false)}
            >
              <UserRound size={16} aria-hidden="true" />
              My Account
            </Link>

            {normalizedRole === "jobseeker" && (
              <Link
                to="/job-seeker/resume"
                className="nh-navbar__dropdown-link"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                <FileText size={16} aria-hidden="true" />
                My Resume
              </Link>
            )}

            {normalizedRole === "recruiter" && (
              <Link
                to="/recruiter/jobs"
                className="nh-navbar__dropdown-link"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                <Building2 size={16} aria-hidden="true" />
                Company Jobs
              </Link>
            )}

            <Link
              to={
                normalizedRole === "recruiter"
                  ? "/recruiter/settings"
                  : normalizedRole === "admin"
                    ? "/admin/settings"
                    : "/job-seeker/settings"
              }
              className="nh-navbar__dropdown-link"
              role="menuitem"
              onClick={() => setProfileOpen(false)}
            >
              <Settings size={16} aria-hidden="true" />
              Settings
            </Link>

            <div className="nh-navbar__dropdown-divider" />

            <button
              type="button"
              className="nh-navbar__dropdown-button nh-navbar__dropdown-button--danger"
              role="menuitem"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut size={16} aria-hidden="true" />
              {loggingOut ? "Logging out..." : "Log out"}
            </button>

            {logoutError && (
              <p className="nh-navbar__error" role="alert">
                {logoutError}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <style>{STYLES}</style>

      <header className="nh-navbar" ref={navbarRef}>
        <div className="nh-navbar__container">
          {/* Brand */}
          <Link
            to="/"
            className="nh-navbar__brand"
            aria-label="NexaHire home"
            onClick={() => {
              setMobileOpen(false);
              setProfileOpen(false);
            }}
          >
            <span className="nh-navbar__brand-mark">
              <BriefcaseBusiness size={23} strokeWidth={2.1} />
            </span>

            <span className="nh-navbar__brand-copy">
              <span className="nh-navbar__brand-name">
                NexaHire
              </span>
              <span className="nh-navbar__brand-caption">
                Career starts here
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav
            className="nh-navbar__links"
            aria-label="Main navigation"
          >
            {renderLinks()}
          </nav>

          {/* Desktop actions */}
          <div className="nh-navbar__actions nh-navbar__desktop-actions">
            {authLoading ? (
              <span
                className="nh-navbar__sr-only"
                role="status"
                aria-live="polite"
              >
                Checking your account...
              </span>
            ) : authenticated ? (
              renderProfileDropdown()
            ) : (
              <>
                <Link
                  to="/login"
                  className="nh-navbar__button nh-navbar__button--secondary"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  className="nh-navbar__button nh-navbar__button--primary"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="nh-navbar__mobile-toggle"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="nh-mobile-navigation"
            onClick={() => {
              setMobileOpen((previous) => !previous);
              setProfileOpen(false);
            }}
          >
            {mobileOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile navigation panel */}
        {mobileOpen && (
          <div
            id="nh-mobile-navigation"
            className="nh-navbar__mobile-panel"
          >
            {authenticated && (
              <div className="nh-navbar__mobile-user">
                <span className="nh-navbar__avatar" aria-hidden="true">
                  {getInitials(displayName)}
                </span>

                <span className="nh-navbar__mobile-user-info">
                  <span className="nh-navbar__mobile-user-name">
                    {displayName}
                  </span>
                  <span className="nh-navbar__mobile-user-role">
                    {normalizedRole.replace(/_/g, " ")}
                  </span>
                </span>
              </div>
            )}

            <nav
              className="nh-navbar__mobile-links"
              aria-label="Mobile navigation"
            >
              {renderLinks(true)}

              {authenticated && (
                <>
                  <NavLink
                    to={profilePath}
                    className={({ isActive }) =>
                      `nh-navbar__link${isActive ? " nh-navbar__link--active" : ""}`
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    <UserRound size={17} aria-hidden="true" />
                    <span>My Account</span>
                  </NavLink>

                  <NavLink
                    to={
                      normalizedRole === "recruiter"
                        ? "/recruiter/settings"
                        : normalizedRole === "admin"
                          ? "/admin/settings"
                          : "/job-seeker/settings"
                    }
                    className={({ isActive }) =>
                      `nh-navbar__link${isActive ? " nh-navbar__link--active" : ""}`
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    <Settings size={17} aria-hidden="true" />
                    <span>Settings</span>
                  </NavLink>
                </>
              )}
            </nav>

            {!authLoading && !authenticated && (
              <div className="nh-navbar__mobile-auth">
                <Link
                  to="/login"
                  className="nh-navbar__button nh-navbar__button--secondary"
                  onClick={() => setMobileOpen(false)}
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  className="nh-navbar__button nh-navbar__button--primary"
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            )}

            {authenticated && (
              <>
                <button
                  type="button"
                  className="nh-navbar__mobile-logout"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <LogOut size={17} aria-hidden="true" />
                  {loggingOut ? "Logging out..." : "Log out"}
                </button>

                {logoutError && (
                  <p className="nh-navbar__error" role="alert">
                    {logoutError}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </header>
    </>
  );
}
