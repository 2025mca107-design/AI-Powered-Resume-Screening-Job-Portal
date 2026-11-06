import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  UserRound,
  FileText,
  BriefcaseBusiness,
  Send,
  Sparkles,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Search,
  CircleHelp,
  Bookmark,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

const STORAGE_KEYS = [
  "access_token",
  "refresh_token",
  "token",
  "user",
  "authUser",
];

const getStoredUser = () => {
  try {
    const storedUser =
      localStorage.getItem("user") ||
      localStorage.getItem("authUser");

    if (!storedUser) return null;

    const parsedUser = JSON.parse(storedUser);

    if (
      !parsedUser ||
      typeof parsedUser !== "object" ||
      Array.isArray(parsedUser)
    ) {
      return null;
    }

    return parsedUser;
  } catch (error) {
    console.error("Unable to read user profile:", error);
    return null;
  }
};

const getUserName = (user) => {
  if (!user) return "Job Seeker";

  const firstName = user.first_name || user.firstName || "";
  const lastName = user.last_name || user.lastName || "";

  const combinedName = `${firstName} ${lastName}`.trim();

  return (
    user.name?.trim?.() ||
    user.full_name?.trim?.() ||
    combinedName ||
    user.username?.trim?.() ||
    "Job Seeker"
  );
};

const getInitials = (name) => {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return initials || "JS";
};

const navigationItems = [
  {
    label: "Dashboard",
    path: "/job-seeker/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "My Profile",
    path: "/job-seeker/profile",
    icon: UserRound,
  },
  {
    label: "My Resume",
    path: "/job-seeker/resume",
    icon: FileText,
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
  {
    label: "My Applications",
    path: "/job-seeker/applications",
    icon: Send,
  },
];

const secondaryItems = [
  {
    label: "Find Jobs",
    path: "/job-seeker/find-jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Notifications",
    path: "/job-seeker/notifications",
    icon: Bell,
  },
  {
    label: "Settings",
    path: "/job-seeker/settings",
    icon: Settings,
  },
];

const JobSeekerLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [user, setUser] = useState(getStoredUser);
  const [logoutError, setLogoutError] = useState("");

  const profileRef = useRef(null);
  const sidebarRef = useRef(null);

  const fullName = getUserName(user);
  const initials = getInitials(fullName);
  const email = user?.email || "";

  // Refresh the profile after navigation.
  useEffect(() => {
    setUser(getStoredUser());
  }, [location.pathname]);

  // Close mobile navigation and profile menu after route changes.
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  }, [location.pathname]);

  // Close dropdowns when clicking outside or pressing Escape.
  useEffect(() => {
    const handlePointerDown = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }

      if (
        mobileOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        !event.target.closest(".js-mobile-menu-button")
      ) {
        setMobileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const closeMenus = useCallback(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, []);

  const goTo = useCallback(
    (path) => {
      closeMenus();
      navigate(path);
    },
    [closeMenus, navigate]
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const query = searchText.trim();

    if (query.length > 100) {
      setLogoutError("");
      return;
    }

    closeMenus();

    navigate(
      query
        ? `/job-seeker/find-jobs?search=${encodeURIComponent(query)}`
        : "/job-seeker/find-jobs"
    );
  };

  const handleLogout = () => {
    setLogoutError("");

    try {
      STORAGE_KEYS.forEach((key) => {
        localStorage.removeItem(key);
      });

      closeMenus();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError(
        "Unable to clear local session data. Please try again."
      );
    }
  };

  const navLinkClass = ({ isActive }) =>
    `js-nav-link${isActive ? " js-nav-link-active" : ""}`;

  const renderNavItems = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.end || false}
          className={navLinkClass}
          onClick={closeMenus}
        >
          <Icon size={18} aria-hidden="true" />
          <span>{item.label}</span>
          {item.label === "Recommended Jobs" && (
            <span className="js-nav-tag">AI</span>
          )}
        </NavLink>
      );
    });

  return (
    <div className="js-layout">
      <style>{styles}</style>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          className="js-mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`js-sidebar${
          mobileOpen ? " js-sidebar-open" : ""
        }`}
        aria-label="Job seeker sidebar"
      >
        <div className="js-logo-area">
          <NavLink
            to="/job-seeker/dashboard"
            className="js-logo"
            onClick={closeMenus}
          >
            <span className="js-logo-mark">AI</span>

            <span className="js-logo-copy">
              <strong className="js-logo-text">
                Resume Portal
              </strong>
              <span className="js-logo-subtitle">
                AI-powered recruitment
              </span>
            </span>
          </NavLink>

          <button
            type="button"
            className="js-sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="js-sidebar-content">
          <p className="js-menu-title">Workspace</p>

          <nav className="js-menu-group" aria-label="Workspace">
            {renderNavItems(navigationItems)}
          </nav>

          <p className="js-menu-title js-menu-title-spaced">
            Discover
          </p>

          <nav className="js-menu-group" aria-label="Discover">
            {renderNavItems(secondaryItems)}
          </nav>

          {/* Resume promotion */}
          <section className="js-sidebar-note">
            <div className="js-sidebar-note-icon">
              <Sparkles size={17} />
            </div>

            <p className="js-note-eyebrow">CAREER GROWTH</p>

            <h3>Build your career</h3>

            <p className="js-note-description">
              Keep your resume updated to help recruiters
              discover your skills and experience.
            </p>

            <button
              type="button"
              className="js-resume-link"
              onClick={() => goTo("/job-seeker/resume")}
            >
              Manage resume
              <ArrowRight size={15} />
            </button>
          </section>
        </div>

        {/* Sidebar footer */}
        <div className="js-sidebar-footer">
          <div className="js-help-box">
            <CircleHelp size={18} />

            <div>
              <strong>Need help?</strong>
              <p>Visit settings for account assistance.</p>
            </div>
          </div>

          <button
            type="button"
            className="js-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>

          {logoutError && (
            <p className="js-logout-error" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      {/* Main application */}
      <div className="js-main-wrapper">
        {/* Header */}
        <header className="js-header">
          <div className="js-header-left">
            <button
              type="button"
              className="js-mobile-menu-button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={
                mobileOpen ? "Close menu" : "Open menu"
              }
              aria-expanded={mobileOpen}
              aria-controls="job-seeker-sidebar"
            >
              {mobileOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </button>

            <div className="js-heading-copy">
              <h1 className="js-header-title">
                Job Seeker Portal
              </h1>
              <p className="js-header-subtitle">
                Find opportunities. Grow your career.
              </p>
            </div>
          </div>

          <div className="js-header-right">
            {/* Job search */}
            <form
              className="js-search"
              onSubmit={handleSearchSubmit}
              role="search"
            >
              <Search size={17} aria-hidden="true" />

              <input
                type="search"
                value={searchText}
                onChange={(event) =>
                  setSearchText(event.target.value.slice(0, 100))
                }
                placeholder="Search jobs..."
                aria-label="Search jobs"
                maxLength={100}
              />

              {searchText && (
                <button
                  type="button"
                  className="js-clear-search"
                  aria-label="Clear search"
                  onClick={() => setSearchText("")}
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Notifications */}
            <button
              type="button"
              className="js-notification-button"
              aria-label="Open notifications"
              title="Notifications"
              onClick={() =>
                goTo("/job-seeker/notifications")
              }
            >
              <Bell size={19} />
            </button>

            {/* Profile menu */}
            <div className="js-profile-wrapper" ref={profileRef}>
              <button
                type="button"
                className="js-profile-button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label={`Account menu for ${fullName}`}
              >
                <span className="js-avatar">{initials}</span>

                <span className="js-profile-info">
                  <span className="js-profile-name">
                    {fullName}
                  </span>
                  <span className="js-profile-role">
                    Job Seeker
                  </span>
                </span>

                <ChevronDown
                  size={16}
                  className={`js-profile-chevron${
                    profileOpen ? " js-chevron-open" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="js-profile-dropdown" role="menu">
                  <div className="js-dropdown-user">
                    <span className="js-avatar js-dropdown-avatar">
                      {initials}
                    </span>

                    <div className="js-dropdown-user-copy">
                      <p className="js-dropdown-name">
                        {fullName}
                      </p>
                      <p className="js-dropdown-email">
                        {email || "Account profile"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="js-dropdown-item"
                    role="menuitem"
                    onClick={() => goTo("/job-seeker/profile")}
                  >
                    <UserRound size={17} />
                    View profile
                  </button>

                  <button
                    type="button"
                    className="js-dropdown-item"
                    role="menuitem"
                    onClick={() => goTo("/job-seeker/settings")}
                  >
                    <Settings size={17} />
                    Account settings
                  </button>

                  <div className="js-dropdown-divider" />

                  <button
                    type="button"
                    className="js-dropdown-item"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Nested page content */}
        <main className="js-content">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="js-footer">
          <span>
            © {new Date().getFullYear()} AI-Powered Resume
            Screening &amp; Job Portal
          </span>

          <span className="js-footer-secure">
            <ShieldCheck size={15} />
            Your career, your next step
          </span>
        </footer>
      </div>
    </div>
  );
};

const styles = `
.js-layout {
  --js-black: #111111;
  --js-text: #202020;
  --js-muted: #777777;
  --js-border: #e7e7e7;
  --js-page: #f7f7f7;
  --js-white: #ffffff;

  min-height: 100vh;
  color: var(--js-text);
  background: var(--js-page);
  font-family: Inter, -apple-system, BlinkMacSystemFont,
    "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  font-size: 14px;
}

.js-layout *,
.js-layout *::before,
.js-layout *::after {
  box-sizing: border-box;
}

.js-layout button,
.js-layout input {
  font: inherit;
}

.js-layout button {
  -webkit-tap-highlight-color: transparent;
}

.js-layout button:focus-visible,
.js-layout a:focus-visible,
.js-layout input:focus-visible {
  outline: 2px solid #111111;
  outline-offset: 3px;
}

/* Sidebar */

.js-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  width: 258px;
  background: #ffffff;
  border-right: 1px solid var(--js-border);
  transition: transform 0.22s ease;
}

.js-logo-area {
  min-height: 78px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 1px solid #eeeeee;
}

.js-logo {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  color: #111111;
  text-decoration: none;
}

.js-logo-mark {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 10px;
  background: #111111;
  color: #ffffff;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.js-logo-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.js-logo-text {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.4px;
  white-space: nowrap;
}

.js-logo-subtitle {
  color: #858585;
  font-size: 10px;
  white-space: nowrap;
}

.js-sidebar-close {
  display: none;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--js-border);
  border-radius: 8px;
  background: #ffffff;
  color: #111111;
  cursor: pointer;
}

.js-sidebar-content {
  flex: 1;
  padding: 25px 13px 22px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.js-menu-title {
  margin: 0 10px 11px;
  color: #929292;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.1px;
  text-transform: uppercase;
}

.js-menu-title-spaced {
  margin-top: 27px;
}

.js-menu-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.js-nav-link {
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: #606060;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  transition: background 0.16s ease, color 0.16s ease;
}

.js-nav-link > svg {
  flex-shrink: 0;
}

.js-nav-link:hover {
  background: #f3f3f3;
  color: #111111;
}

.js-nav-link-active,
.js-nav-link-active:hover {
  background: #111111;
  color: #ffffff;
}

.js-nav-tag {
  margin-left: auto;
  padding: 3px 5px;
  border-radius: 4px;
  background: #eeeeee;
  color: #222222;
  font-size: 9px;
  font-weight: 800;
}

.js-nav-link-active .js-nav-tag {
  background: #ffffff;
  color: #111111;
}

/* Career promotion */

.js-sidebar-note {
  margin: 30px 3px 0;
  padding: 15px;
  border: 1px solid #e8e8e8;
  border-radius: 11px;
  background: #fafafa;
}

.js-sidebar-note-icon {
  width: 33px;
  height: 33px;
  display: grid;
  place-items: center;
  margin-bottom: 13px;
  border-radius: 8px;
  background: #111111;
  color: #ffffff;
}

.js-note-eyebrow {
  margin: 0 0 7px;
  color: #888888;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.js-sidebar-note h3 {
  margin: 0;
  color: #111111;
  font-size: 13px;
  font-weight: 800;
}

.js-note-description {
  margin: 8px 0 13px;
  color: #737373;
  font-size: 11px;
  line-height: 1.7;
}

.js-resume-link {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #111111;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.js-resume-link:hover {
  text-decoration: underline;
}

/* Sidebar footer */

.js-sidebar-footer {
  padding: 13px;
  border-top: 1px solid #eeeeee;
}

.js-help-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  margin-bottom: 9px;
  border: 1px solid #e8e8e8;
  border-radius: 9px;
  background: #fafafa;
}

.js-help-box > svg {
  flex-shrink: 0;
  color: #555555;
}

.js-help-box strong {
  display: block;
  margin-bottom: 4px;
  color: #222222;
  font-size: 11px;
}

.js-help-box p {
  margin: 0;
  color: #777777;
  font-size: 10px;
  line-height: 1.6;
}

.js-logout-button {
  width: 100%;
  min-height: 42px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #555555;
  font-size: 12px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.js-logout-button:hover {
  background: #f1f1f1;
  color: #111111;
}

.js-logout-error {
  margin: 8px 4px 0;
  color: #333333;
  font-size: 11px;
  line-height: 1.5;
}

/* Main area */

.js-main-wrapper {
  min-height: 100vh;
  margin-left: 258px;
  display: flex;
  flex-direction: column;
}

.js-header {
  position: sticky;
  top: 0;
  z-index: 900;
  min-height: 78px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 0 28px;
  border-bottom: 1px solid var(--js-border);
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(10px);
}

.js-header-left,
.js-header-right {
  display: flex;
  align-items: center;
  gap: 13px;
}

.js-header-left {
  min-width: 0;
}

.js-heading-copy {
  min-width: 0;
}

.js-header-title {
  margin: 0;
  color: #111111;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.4px;
}

.js-header-subtitle {
  margin: 5px 0 0;
  color: #858585;
  font-size: 11px;
}

.js-mobile-menu-button {
  display: none;
  width: 39px;
  height: 39px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid #e1e1e1;
  border-radius: 8px;
  background: #ffffff;
  color: #111111;
  cursor: pointer;
}

/* Search */

.js-search {
  width: 220px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border: 1px solid #e3e3e3;
  border-radius: 8px;
  background: #fafafa;
  color: #888888;
}

.js-search:focus-within {
  border-color: #777777;
  background: #ffffff;
}

.js-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: #111111;
  font-size: 12px;
}

.js-search input:focus-visible {
  outline: none;
}

.js-search input::placeholder {
  color: #999999;
}

.js-clear-search {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  padding: 3px;
  border: 0;
  background: transparent;
  color: #777777;
  cursor: pointer;
}

/* Notifications */

.js-notification-button {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 1px solid #e2e2e2;
  border-radius: 8px;
  background: #ffffff;
  color: #444444;
  cursor: pointer;
}

.js-notification-button:hover {
  background: #f5f5f5;
  color: #111111;
}

/* Profile */

.js-profile-wrapper {
  position: relative;
}

.js-profile-button {
  min-height: 44px;
  max-width: 240px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 8px 4px 4px;
  border: 1px solid #e2e2e2;
  border-radius: 9px;
  background: #ffffff;
  cursor: pointer;
}

.js-avatar {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 8px;
  background: #111111;
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
}

.js-profile-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-align: left;
}

.js-profile-name {
  max-width: 130px;
  overflow: hidden;
  color: #222222;
  font-size: 11px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.js-profile-role {
  color: #888888;
  font-size: 10px;
}

.js-profile-chevron {
  flex-shrink: 0;
  color: #777777;
  transition: transform 0.16s ease;
}

.js-chevron-open {
  transform: rotate(180deg);
}

.js-profile-dropdown {
  position: absolute;
  top: calc(100% + 9px);
  right: 0;
  z-index: 1200;
  width: 250px;
  padding: 7px;
  border: 1px solid #e4e4e4;
  border-radius: 11px;
  background: #ffffff;
  box-shadow: 0 14px 35px rgba(0, 0, 0, 0.1);
}

.js-dropdown-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  margin-bottom: 5px;
  border-bottom: 1px solid #eeeeee;
}

.js-dropdown-avatar {
  width: 36px;
  height: 36px;
}

.js-dropdown-user-copy {
  min-width: 0;
}

.js-dropdown-name {
  margin: 0;
  overflow-wrap: anywhere;
  color: #111111;
  font-size: 12px;
  font-weight: 800;
}

.js-dropdown-email {
  margin: 4px 0 0;
  overflow-wrap: anywhere;
  color: #888888;
  font-size: 10px;
}

.js-dropdown-item {
  width: 100%;
  min-height: 40px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #444444;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}

.js-dropdown-item:hover {
  background: #f3f3f3;
  color: #111111;
}

.js-dropdown-divider {
  height: 1px;
  margin: 5px 2px;
  background: #eeeeee;
}

/* Page content */

.js-content {
  width: 100%;
  max-width: 1600px;
  min-width: 0;
  flex: 1;
  margin: 0 auto;
  padding: 28px;
}

.js-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 28px 22px;
  color: #888888;
  font-size: 10px;
}

.js-footer-secure {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

/* Mobile backdrop */

.js-mobile-overlay {
  position: fixed;
  inset: 0;
  z-index: 950;
  display: none;
  border: 0;
  background: rgba(0, 0, 0, 0.4);
  cursor: pointer;
}

/* Tablet */

@media (max-width: 1150px) {
  .js-sidebar {
    width: 235px;
  }

  .js-main-wrapper {
    margin-left: 235px;
  }

  .js-header {
    padding: 0 20px;
  }

  .js-content {
    padding: 22px 20px;
  }

  .js-search {
    width: 175px;
  }

  .js-profile-info,
  .js-profile-chevron {
    display: none;
  }

  .js-profile-button {
    border-color: transparent;
    padding: 3px;
  }
}

/* Mobile */

@media (max-width: 800px) {
  .js-sidebar {
    width: min(290px, 86vw);
    transform: translateX(-105%);
    box-shadow: none;
  }

  .js-sidebar.js-sidebar-open {
    transform: translateX(0);
    box-shadow: 12px 0 40px rgba(0, 0, 0, 0.14);
  }

  .js-sidebar-close {
    display: flex;
  }

  .js-mobile-overlay {
    display: block;
  }

  .js-main-wrapper {
    margin-left: 0;
  }

  .js-header {
    min-height: 68px;
    padding: 0 16px;
  }

  .js-mobile-menu-button {
    display: flex;
  }

  .js-header-title {
    font-size: 15px;
  }

  .js-header-subtitle {
    display: none;
  }

  .js-search {
    display: none;
  }

  .js-content {
    padding: 20px 16px;
  }

  .js-footer {
    padding: 17px 16px 22px;
  }
}

/* Small phones */

@media (max-width: 480px) {
  .js-header {
    gap: 8px;
    padding: 0 11px;
  }

  .js-header-left,
  .js-header-right {
    gap: 7px;
  }

  .js-header-title {
    font-size: 13px;
  }

  .js-mobile-menu-button,
  .js-notification-button {
    width: 35px;
    height: 35px;
  }

  .js-content {
    padding: 15px 11px;
  }

  .js-footer {
    align-items: flex-start;
    flex-direction: column;
    padding: 16px 12px 20px;
    line-height: 1.6;
  }

  .js-profile-dropdown {
    right: -3px;
    width: min(250px, calc(100vw - 24px));
  }
}

/* Reduced motion */

@media (prefers-reduced-motion: reduce) {
  .js-layout *,
  .js-layout *::before,
  .js-layout *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export default JobSeekerLayout;
