// File: frontend/src/components/ProtectedRoute.jsx

import React from "react";
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import {
  ShieldCheck,
  LockKeyhole,
  BriefcaseBusiness,
  ArrowLeft,
  Home,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

/* =========================================================
   PROTECTED ROUTE
   - Authentication protection
   - Role-based authorization
   - Loading state
   - Redirects unauthenticated users to login
   - Prevents users from accessing unauthorized role pages
   - Single-file responsive black-and-white UI
========================================================= */

const PROTECTED_ROUTE_CSS = `
  .pr-page,
  .pr-page * {
    box-sizing: border-box;
  }

  .pr-page {
    --pr-black: #111111;
    --pr-text: #292929;
    --pr-muted: #707070;
    --pr-border: #e7e7e7;
    --pr-background: #ffffff;

    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 28px 18px;
    background: #f7f7f7;
    color: var(--pr-text);
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI",
      Roboto, Helvetica, Arial, sans-serif;
  }

  .pr-card {
    width: 100%;
    max-width: 470px;
    padding: 38px;
    border: 1px solid var(--pr-border);
    border-radius: 18px;
    background: var(--pr-background);
    box-shadow: 0 15px 50px rgba(0, 0, 0, 0.055);
    text-align: center;
  }

  .pr-brand {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 32px;
    color: var(--pr-black);
    font-size: 18px;
    font-weight: 800;
    letter-spacing: -0.5px;
  }

  .pr-brand-icon {
    width: 39px;
    height: 39px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 11px;
    background: var(--pr-black);
    color: #ffffff;
  }

  .pr-icon-box {
    width: 72px;
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 22px;
    border: 1px solid #dedede;
    border-radius: 20px;
    background: #f5f5f5;
    color: var(--pr-black);
  }

  .pr-title {
    margin: 0;
    color: var(--pr-black);
    font-size: 25px;
    line-height: 1.3;
    font-weight: 800;
    letter-spacing: -0.7px;
  }

  .pr-description {
    margin: 13px 0 0;
    color: var(--pr-muted);
    font-size: 14px;
    line-height: 1.8;
  }

  .pr-progress {
    width: 100%;
    height: 5px;
    margin: 27px 0 0;
    overflow: hidden;
    border-radius: 10px;
    background: #ededed;
  }

  .pr-progress-bar {
    width: 38%;
    height: 100%;
    border-radius: inherit;
    background: var(--pr-black);
    animation: pr-loading 1.2s ease-in-out infinite alternate;
  }

  .pr-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-top: 19px;
    color: #666666;
    font-size: 12px;
    font-weight: 600;
  }

  .pr-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-top: 26px;
  }

  .pr-button {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 0 17px;
    border: 1px solid var(--pr-black);
    border-radius: 9px;
    background: var(--pr-black);
    color: #ffffff;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: background 160ms ease, color 160ms ease;
  }

  .pr-button:hover {
    background: #333333;
  }

  .pr-button--secondary {
    background: #ffffff;
    color: var(--pr-black);
  }

  .pr-button--secondary:hover {
    background: #f1f1f1;
  }

  .pr-button:focus-visible {
    outline: 3px solid #888888;
    outline-offset: 3px;
  }

  .pr-footer {
    padding-top: 20px;
    margin-top: 28px;
    border-top: 1px solid var(--pr-border);
    color: #888888;
    font-size: 11px;
    line-height: 1.6;
  }

  @keyframes pr-loading {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(160%);
    }
  }

  @media (max-width: 480px) {
    .pr-card {
      padding: 28px 20px;
      border-radius: 14px;
    }

    .pr-title {
      font-size: 22px;
    }

    .pr-description {
      font-size: 13px;
    }

    .pr-actions {
      flex-direction: column;
    }

    .pr-button {
      width: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pr-progress-bar {
      animation: none;
      width: 100%;
    }

    .pr-button {
      transition: none;
    }
  }
`;

function normalizeRole(role) {
  const value = String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[ -]+/g, "_");

  if (["admin", "administrator", "superuser"].includes(value)) {
    return "admin";
  }

  if (["recruiter", "employer", "hr"].includes(value)) {
    return "recruiter";
  }

  if (
    [
      "jobseeker",
      "job_seeker",
      "candidate",
      "user",
    ].includes(value)
  ) {
    return "jobseeker";
  }

  return value;
}

function ProtectedLoading({ message = "Verifying your account..." }) {
  return (
    <>
      <style>{PROTECTED_ROUTE_CSS}</style>

      <main className="pr-page">
        <section
          className="pr-card"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="pr-brand">
            <span className="pr-brand-icon">
              <BriefcaseBusiness size={22} />
            </span>
            <span>NexaHire</span>
          </div>

          <div className="pr-icon-box">
            <ShieldCheck size={34} strokeWidth={1.8} />
          </div>

          <h1 className="pr-title">Securing your session</h1>

          <p className="pr-description">{message}</p>

          <div className="pr-progress" aria-hidden="true">
            <div className="pr-progress-bar" />
          </div>

          <div className="pr-status">
            <LockKeyhole size={14} />
            Checking access permissions
          </div>

          <footer className="pr-footer">
            Your account security is important to us.
          </footer>
        </section>
      </main>
    </>
  );
}

/**
 * Usage:
 *
 * <ProtectedRoute />
 * <ProtectedRoute allowedRoles={["jobseeker"]} />
 * <ProtectedRoute allowedRoles={["recruiter", "admin"]} />
 *
 * This component supports both:
 * 1. Nested routes through <Outlet />
 * 2. A direct child through the `children` prop
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  roles,
  redirectTo,
  unauthorizedRedirectTo,
  loadingFallback,
}) {
  const location = useLocation();

  const {
    user,
    role: contextRole,
    loading,
    isAuthenticated,
  } = useAuth();

  // Wait for authentication restoration before redirecting.
  if (loading) {
    return loadingFallback || <ProtectedLoading />;
  }

  // Never render protected content for unauthenticated users.
  const authenticated = Boolean(isAuthenticated && user);

  if (!authenticated) {
    const loginPath = redirectTo || "/login";

    return (
      <Navigate
        to={loginPath}
        replace
        state={{
          from: `${location.pathname}${location.search}${location.hash}`,
        }}
      />
    );
  }

  // Normalize accepted role names to avoid casing/spacing issues.
  const userRole = normalizeRole(
    contextRole || user?.role || user?.user_type
  );

  const permittedRoles = allowedRoles ?? roles;

  // If no roles are specified, any authenticated user may continue.
  const roleList = Array.isArray(permittedRoles)
    ? permittedRoles
    : permittedRoles
      ? [permittedRoles]
      : [];

  const normalizedAllowedRoles = roleList.map(normalizeRole);

  const hasRolePermission =
    normalizedAllowedRoles.length === 0 ||
    normalizedAllowedRoles.includes(userRole);

  if (!hasRolePermission) {
    const fallbackPath =
      unauthorizedRedirectTo ||
      (userRole === "admin"
        ? "/admin/dashboard"
        : userRole === "recruiter"
          ? "/recruiter/dashboard"
          : userRole === "jobseeker"
            ? "/job-seeker/dashboard"
            : "/");

    return <Navigate to={fallbackPath} replace />;
  }

  // Support both nested routes and direct children.
  return children ?? <Outlet />;
}
