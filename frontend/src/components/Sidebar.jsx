import React, { useEffect, useState } from "react";
import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  FileText,
  BriefcaseBusiness,
  Send,
  Sparkles,
  Bookmark,
  CalendarDays,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Users,
  ClipboardList,
  ShieldCheck,
  Building2,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  CircleHelp,
  Bell,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

/*
|--------------------------------------------------------------------------
| Sidebar.jsx
|--------------------------------------------------------------------------
| Features:
| - Responsive black-and-white sidebar
| - Job seeker, recruiter, and admin navigation
| - Active route highlighting
| - Collapsible desktop sidebar
| - Mobile sidebar drawer
| - Expandable navigation groups
| - Authentication-aware logout
| - Accessible buttons and navigation
| - Inline CSS; no separate stylesheet required
|--------------------------------------------------------------------------
*/

const NAVIGATION = {
  jobseeker: [
    {
      title: "WORKSPACE",
      items: [
        {
          label: "Dashboard",
          path: "/job-seeker/dashboard",
          icon: LayoutDashboard,
          end: true,
        },
        {
          label: "Find Jobs",
          path: "/jobs",
          icon: Search,
        },
        {
          label: "Recommended Jobs",
          path: "/job-seeker/recommended-jobs",
          icon: Sparkles,
        },
        {
          label: "Saved Jobs",
          path: "/job-seeker/saved-jobs",
          icon: Bookmark,
        },
      ],
    },
    {
      title: "MY CAREER",
      items: [
        {
          label: "My Applications",
          path: "/job-seeker/applications",
          icon: Send,
        },
        {
          label: "My Resume",
          path: "/job-seeker/resume",
          icon: FileText,
        },
        {
          label: "Interview Schedule",
          path: "/job-seeker/interviews",
          icon: CalendarDays,
        },
        {
          label: "My Profile",
          path: "/job-seeker/profile",
          icon: UserRound,
        },
      ],
    },
    {
      title: "PREFERENCES",
      items: [
        {
          label: "Settings",
          path: "/job-seeker/settings",
          icon: Settings,
        },
      ],
    },
  ],

  recruiter: [
    {
      title: "RECRUITMENT",
      items: [
        {
          label: "Dashboard",
          path: "/recruiter/dashboard",
          icon: LayoutDashboard,
          end: true,
        },
        {
          label: "Manage Jobs",
          path: "/recruiter/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "Candidates",
          path: "/recruiter/candidates",
          icon: Users,
        },
        {
          label: "AI Shortlisting",
          path: "/recruiter/ai-shortlisting",
          icon: Sparkles,
        },
        {
          label: "Interviews",
          path: "/recruiter/interviews",
          icon: CalendarDays,
        },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        {
          label: "Company Profile",
          path: "/recruiter/company",
          icon: Building2,
        },
        {
          label: "Settings",
          path: "/recruiter/settings",
          icon: Settings,
        },
      ],
    },
  ],

  admin: [
    {
      title: "ADMINISTRATION",
      items: [
        {
          label: "Dashboard",
          path: "/admin/dashboard",
          icon: LayoutDashboard,
          end: true,
        },
        {
          label: "Manage Users",
          path: "/admin/users",
          icon: Users,
        },
        {
          label: "Manage Jobs",
          path: "/admin/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "Applications",
          path: "/admin/applications",
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          label: "Settings",
          path: "/admin/settings",
          icon: Settings,
        },
      ],
    },
  ],
};

const ROLE_LABELS = {
  jobseeker: "Job Seeker",
  recruiter: "Recruiter",
  admin: "Administrator",
};

function normalizeRole(value) {
  const role = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (
    ["admin", "administrator", "superuser", "super_user"].includes(role)
  ) {
    return "admin";
  }

  if (
    ["recruiter", "employer", "hr", "human_resources"].includes(role)
  ) {
    return "recruiter";
  }

  if (
    [
      "jobseeker",
      "job_seeker",
      "candidate",
      "user",
      "applicant",
    ].includes(role)
  ) {
    return "jobseeker";
  }

  return "jobseeker";
}

function getDisplayName(user) {
  if (!user || typeof user !== "object") return "Account";

  const name =
    user.full_name ||
    user.fullName ||
    user.name ||
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username;

  return typeof name === "string" && name.trim()
    ? name.trim()
    : "Account";
}

function getInitials(name) {
  return String(name || "A")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const CSS = `
:root {
  --sidebar-bg: #ffffff;
  --sidebar-text: #202020;
  --sidebar-muted: #777777;
  --sidebar-border: #e8e8e8;
  --sidebar-hover: #f4f4f4;
  --sidebar-active: #171717;
  --sidebar-active-text: #ffffff;
}

.sidebar-shell,
.sidebar-shell * {
  box-sizing: border-box;
}

.sidebar-shell {
  --sidebar-width: 264px;
  --sidebar-mini-width: 76px;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--sidebar-text);
}

.sidebar-shell button,
.sidebar-shell a {
  font: inherit;
}

.sidebar-shell button:focus-visible,
.sidebar-shell a:focus-visible {
  outline: 2px solid #555555;
  outline-offset: 3px;
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  width: var(--sidebar-width);
  height: 100dvh;
  overflow: hidden;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--sidebar-border);
  transition: width 180ms ease, transform 220ms ease;
}

.sidebar.is-collapsed {
  width: var(--sidebar-mini-width);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 76px;
  padding: 0 17px;
  border-bottom: 1px solid var(--sidebar-border);
  gap: 10px;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.sidebar-brand-mark {
  display: grid;
  place-items: center;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  color: #ffffff;
  background: #171717;
  border-radius: 12px;
}

.sidebar-brand-mark svg {
  width: 21px;
  height: 21px;
}

.sidebar-brand-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 3px;
}

.sidebar-brand-name {
  color: #161616;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.55px;
  white-space: nowrap;
}

.sidebar-brand-caption {
  color: var(--sidebar-muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.05px;
  text-transform: uppercase;
  white-space: nowrap;
}

.sidebar-icon-button {
  display: grid;
  flex: 0 0 34px;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  color: #555555;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 9px;
  cursor: pointer;
}

.sidebar-icon-button:hover {
  color: #111111;
  background: var(--sidebar-hover);
  border-color: #ededed;
}

.sidebar-icon-button svg {
  width: 18px;
  height: 18px;
}

.sidebar-mobile-close {
  display: none;
}

.sidebar-account {
  display: flex;
  align-items: center;
  gap: 11px;
  margin: 16px 13px 8px;
  padding: 12px 10px;
  background: #f8f8f8;
  border: 1px solid #eeeeee;
  border-radius: 12px;
  min-width: 0;
}

.sidebar-avatar {
  display: grid;
  flex: 0 0 38px;
  place-items: center;
  width: 38px;
  height: 38px;
  color: #ffffff;
  background: #252525;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.3px;
}

.sidebar-account-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
}

.sidebar-account-name {
  overflow: hidden;
  color: #222222;
  font-size: 12px;
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-account-role {
  color: #777777;
  font-size: 11px;
}

.sidebar-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 12px 12px 18px;
  scrollbar-width: thin;
  scrollbar-color: #dddddd transparent;
}

.sidebar-scroll::-webkit-scrollbar {
  width: 5px;
}

.sidebar-scroll::-webkit-scrollbar-thumb {
  background: #dddddd;
  border-radius: 10px;
}

.sidebar-section {
  margin: 0 0 24px;
}

.sidebar-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 25px;
  margin: 0 9px 8px;
  color: #8b8b8b;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.1px;
}

.sidebar-section-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  text-align: left;
  cursor: pointer;
}

.sidebar-section-toggle svg {
  width: 13px;
  height: 13px;
}

.sidebar-nav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.sidebar-nav-link {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 43px;
  gap: 12px;
  padding: 0 12px;
  color: #555555;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 10px;
  transition: background 140ms ease, color 140ms ease;
}

.sidebar-nav-link:hover {
  color: #111111;
  background: #f5f5f5;
}

.sidebar-nav-link.active {
  color: var(--sidebar-active-text);
  background: var(--sidebar-active);
  border-color: var(--sidebar-active);
}

.sidebar-nav-link.active::before {
  position: absolute;
  top: 10px;
  bottom: 10px;
  left: -13px;
  width: 3px;
  background: #171717;
  border-radius: 0 4px 4px 0;
  content: "";
}

.sidebar-nav-icon {
  display: grid;
  flex: 0 0 20px;
  place-items: center;
  width: 20px;
  height: 20px;
}

.sidebar-nav-icon svg {
  width: 18px;
  height: 18px;
  stroke-width: 1.8;
}

.sidebar-nav-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-nav-chevron {
  width: 14px;
  height: 14px;
  opacity: 0.65;
}

.sidebar-footer {
  flex-shrink: 0;
  padding: 12px;
  border-top: 1px solid var(--sidebar-border);
  background: #ffffff;
}

.sidebar-help-link,
.sidebar-logout-button {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 41px;
  gap: 12px;
  padding: 0 12px;
  color: #555555;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 9px;
  text-decoration: none;
  text-align: left;
  cursor: pointer;
}

.sidebar-help-link:hover,
.sidebar-logout-button:hover {
  color: #111111;
  background: #f5f5f5;
}

.sidebar-help-link svg,
.sidebar-logout-button svg {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
}

.sidebar-footer-label {
  font-size: 12px;
  font-weight: 600;
}

.sidebar-logout-button {
  margin-top: 4px;
  color: #333333;
}

.sidebar-logout-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.sidebar-version {
  padding: 12px 8px 2px;
  color: #999999;
  font-size: 10px;
  text-align: center;
}

.sidebar-collapsed .sidebar-header {
  justify-content: center;
  padding: 0 8px;
}

.sidebar-collapsed .sidebar-brand-copy,
.sidebar-collapsed .sidebar-collapse-control,
.sidebar-collapsed .sidebar-account-info,
.sidebar-collapsed .sidebar-account-chevron,
.sidebar-collapsed .sidebar-section-heading,
.sidebar-collapsed .sidebar-nav-label,
.sidebar-collapsed .sidebar-nav-chevron,
.sidebar-collapsed .sidebar-footer-label,
.sidebar-collapsed .sidebar-version {
  display: none;
}

.sidebar-collapsed .sidebar-account {
  justify-content: center;
  margin: 16px 8px 10px;
  padding: 8px 0;
  background: transparent;
  border-color: transparent;
}

.sidebar-collapsed .sidebar-scroll,
.sidebar-collapsed .sidebar-footer {
  padding-right: 9px;
  padding-left: 9px;
}

.sidebar-collapsed .sidebar-nav-link,
.sidebar-collapsed .sidebar-help-link,
.sidebar-collapsed .sidebar-logout-button {
  justify-content: center;
  gap: 0;
  padding: 0;
}

.sidebar-collapsed .sidebar-nav-icon {
  flex-basis: 22px;
}

.sidebar-collapsed .sidebar-nav-link.active::before {
  left: -10px;
}

.sidebar-mobile-toggle {
  display: none;
}

.sidebar-backdrop {
  display: none;
}

.sidebar-status-message {
  margin: 8px 3px;
  padding: 9px 10px;
  color: #333333;
  background: #f4f4f4;
  border: 1px solid #e7e7e7;
  border-radius: 8px;
  font-size: 11px;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .sidebar-mobile-toggle {
    position: fixed;
    top: 14px;
    left: 14px;
    z-index: 998;
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    color: #ffffff;
    background: #171717;
    border: 1px solid #171717;
    border-radius: 11px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.12);
    cursor: pointer;
  }

  .sidebar-mobile-toggle svg {
    width: 20px;
    height: 20px;
  }

  .sidebar {
    width: min(290px, 86vw);
    transform: translateX(-105%);
    box-shadow: none;
  }

  .sidebar.is-mobile-open {
    transform: translateX(0);
    box-shadow: 12px 0 35px rgba(0, 0, 0, 0.12);
  }

  .sidebar.is-collapsed {
    width: min(290px, 86vw);
  }

  .sidebar-mobile-close {
    display: grid;
  }

  .sidebar-collapse-control {
    display: none;
  }

  .sidebar-backdrop {
    position: fixed;
    inset: 0;
    z-index: 999;
    display: block;
    background: rgba(0, 0, 0, 0.42);
    border: 0;
    cursor: pointer;
  }

  .sidebar-collapsed .sidebar-brand-copy,
  .sidebar-collapsed .sidebar-account-info,
  .sidebar-collapsed .sidebar-section-heading,
  .sidebar-collapsed .sidebar-nav-label,
  .sidebar-collapsed .sidebar-nav-chevron,
  .sidebar-collapsed .sidebar-footer-label,
  .sidebar-collapsed .sidebar-version {
    display: initial;
  }

  .sidebar-collapsed .sidebar-brand-copy {
    display: flex;
  }

  .sidebar-collapsed .sidebar-account-info {
    display: flex;
  }

  .sidebar-collapsed .sidebar-section-heading {
    display: flex;
  }

  .sidebar-collapsed .sidebar-nav-link,
  .sidebar-collapsed .sidebar-help-link,
  .sidebar-collapsed .sidebar-logout-button {
    justify-content: flex-start;
    gap: 12px;
    padding: 0 12px;
  }

  .sidebar-collapsed .sidebar-account {
    justify-content: flex-start;
    margin: 16px 13px 8px;
    padding: 12px 10px;
    background: #f8f8f8;
    border-color: #eeeeee;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-shell *,
  .sidebar-shell *::before,
  .sidebar-shell *::after {
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

export default function Sidebar({
  role: roleProp,
  collapsed: collapsedProp,
  onCollapsedChange,
  onNavigate,
  showMobileToggle = true,
  showHelpLink = true,
  helpPath = "/help",
  className = "",
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const auth = useAuth();

  const user = auth?.user || null;
  const contextRole = auth?.role || user?.role || user?.user_type;

  const role = normalizeRole(roleProp || contextRole);
  const sections = NAVIGATION[role] || NAVIGATION.jobseeker;
  const displayName = getDisplayName(user);
  const roleLabel = ROLE_LABELS[role] || "Job Seeker";

  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});
  const [loggingOut, setLoggingOut] = useState(false);
  const [actionError, setActionError] = useState("");

  const isControlled = typeof collapsedProp === "boolean";
  const isCollapsed = isControlled
    ? collapsedProp
    : internalCollapsed;

  const closeMobile = () => setMobileOpen(false);

  const toggleCollapsed = () => {
    const next = !isCollapsed;

    if (!isControlled) {
      setInternalCollapsed(next);
    }

    if (typeof onCollapsedChange === "function") {
      onCollapsedChange(next);
    }
  };

  const toggleSection = (title) => {
    setExpandedSections((previous) => ({
      ...previous,
      [title]: previous[title] === false,
    }));
  };

  const isSectionExpanded = (title) =>
    expandedSections[title] !== false;

  const isActivePath = (path, end = false) => {
    if (!path) return false;

    if (end) {
      return location.pathname === path;
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  useEffect(() => {
    closeMobile();
    setActionError("");
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavigation = (event, item) => {
    if (typeof onNavigate === "function") {
      try {
        onNavigate(item);
      } catch (error) {
        console.error("Sidebar navigation callback failed:", error);
      }
    }

    closeMobile();
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setActionError("");

    try {
      if (typeof auth?.logout !== "function") {
        throw new Error(
          "Logout is not available. Check your AuthContext implementation."
        );
      }

      await auth.logout();
      closeMobile();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);

      setActionError(
        error?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarClassName = [
    "sidebar",
    isCollapsed ? "is-collapsed sidebar-collapsed" : "",
    mobileOpen ? "is-mobile-open" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="sidebar-shell">
      <style>{CSS}</style>

      {showMobileToggle && !mobileOpen && (
        <button
          type="button"
          className="sidebar-mobile-toggle"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
        >
          <Menu />
        </button>
      )}

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeMobile}
        />
      )}

      <aside
        className={sidebarClassName}
        aria-label="Main sidebar navigation"
      >
        <header className="sidebar-header">
          <NavLink
            to="/"
            className="sidebar-brand"
            aria-label="NexaHire home"
            onClick={closeMobile}
          >
            <span className="sidebar-brand-mark">
              <BriefcaseBusiness />
            </span>

            <span className="sidebar-brand-copy">
              <span className="sidebar-brand-name">
                NexaHire
              </span>
              <span className="sidebar-brand-caption">
                Career Platform
              </span>
            </span>
          </NavLink>

          <button
            type="button"
            className="sidebar-icon-button sidebar-collapse-control"
            onClick={toggleCollapsed}
            aria-label={
              isCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            title={
              isCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
          >
            {isCollapsed ? (
              <PanelLeftOpen />
            ) : (
              <PanelLeftClose />
            )}
          </button>

          <button
            type="button"
            className="sidebar-icon-button sidebar-mobile-close"
            onClick={closeMobile}
            aria-label="Close navigation menu"
          >
            <X />
          </button>
        </header>

        <div className="sidebar-account">
          <div className="sidebar-avatar" aria-hidden="true">
            {getInitials(displayName)}
          </div>

          <div className="sidebar-account-info">
            <span
              className="sidebar-account-name"
              title={displayName}
            >
              {displayName}
            </span>

            <span className="sidebar-account-role">
              {roleLabel}
            </span>
          </div>
        </div>

        <nav className="sidebar-scroll" aria-label="Main menu">
          {sections.map((section) => {
            const expanded = isSectionExpanded(section.title);

            return (
              <section
                className="sidebar-section"
                key={section.title}
              >
                <div className="sidebar-section-heading">
                  {isCollapsed ? null : (
                    <button
                      type="button"
                      className="sidebar-section-toggle"
                      aria-expanded={expanded}
                      onClick={() =>
                        toggleSection(section.title)
                      }
                    >
                      <span>{section.title}</span>

                      {expanded ? (
                        <ChevronDown />
                      ) : (
                        <ChevronRight />
                      )}
                    </button>
                  )}
                </div>

                {expanded && (
                  <ul className="sidebar-nav-list">
                    {section.items.map((item) => {
                      const Icon = item.icon;

                      return (
                        <li key={item.path}>
                          <NavLink
                            to={item.path}
                            end={Boolean(item.end)}
                            onClick={(event) =>
                              handleNavigation(event, item)
                            }
                            className={({ isActive }) =>
                              [
                                "sidebar-nav-link",
                                isActive ? "active" : "",
                              ]
                                .filter(Boolean)
                                .join(" ")
                            }
                            title={
                              isCollapsed ? item.label : undefined
                            }
                            aria-label={item.label}
                          >
                            <span className="sidebar-nav-icon">
                              <Icon />
                            </span>

                            <span className="sidebar-nav-label">
                              {item.label}
                            </span>

                            {isActivePath(item.path, item.end) && (
                              <span className="sidebar-nav-chevron">
                                <ChevronRight />
                              </span>
                            )}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </nav>

        <footer className="sidebar-footer">
          {actionError && (
            <div
              className="sidebar-status-message"
              role="alert"
            >
              {actionError}
            </div>
          )}

          {showHelpLink && (
            <NavLink
              to={helpPath}
              className="sidebar-help-link"
              onClick={closeMobile}
              title={isCollapsed ? "Help Center" : undefined}
            >
              <CircleHelp />
              <span className="sidebar-footer-label">
                Help Center
              </span>
            </NavLink>
          )}

          <button
            type="button"
            className="sidebar-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
            title={isCollapsed ? "Log out" : undefined}
          >
            <LogOut />

            <span className="sidebar-footer-label">
              {loggingOut ? "Logging out..." : "Log out"}
            </span>
          </button>

          <div className="sidebar-version">
            NexaHire · Career starts here
          </div>
        </footer>
      </aside>
    </div>
  );
}
