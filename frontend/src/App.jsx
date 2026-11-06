import React, { Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  BriefcaseBusiness,
  LoaderCircle,
} from "lucide-react";

import "./index.css";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import JobSeekerLayout from "./layouts/JobSeekerLayout";
import RecruiterLayout from "./layouts/RecruiterLayout";
import AdminLayout from "./layouts/AdminLayout";

// Public pages
import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Features from "./pages/public/Features";

// Authentication pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Job seeker pages
import JobSeekerDashboard from "./pages/jobseeker/Dashboard";
import FindJobs from "./pages/jobseeker/FindJobs";
import JobDetails from "./pages/jobseeker/JobDetails";
import ApplyJob from "./pages/jobseeker/ApplyJob";
import MyApplications from "./pages/jobseeker/MyApplications";
import ApplicationDetails from "./pages/jobseeker/ApplicationDetails";
import Profile from "./pages/jobseeker/Profile";
import SavedJobs from "./pages/jobseeker/SavedJobs";
import Resume from "./pages/jobseeker/Resume";
import RecommendedJobs from "./pages/jobseeker/RecommendedJobs";
import Notifications from "./pages/jobseeker/Notifications";

// Recruiter pages
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import Company from "./pages/recruiter/CompanyProfile";
import PostJob from "./pages/recruiter/PostJob";
import ManageJobs from "./pages/recruiter/ManageJobs";
import ManageApplications from "./pages/recruiter/ManageApplications";
import Candidates from "./pages/recruiter/CandidateDetails";
import AIShortlisting from "./pages/recruiter/AIShortlisting";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/Users";
import AdminCompanies from "./pages/admin/Companies";
import AdminJobs from "./pages/admin/Jobs";
import AdminApplications from "./pages/admin/Applications";
import AdminReports from "./pages/admin/Reports";

/* =========================
   GLOBAL STYLES
========================= */

const GlobalStyles = () => (
  <style>{`
    * { box-sizing: border-box; }

    :root {
      font-family: Inter, -apple-system, BlinkMacSystemFont,
        "Segoe UI", Roboto, Arial, sans-serif;
      color: #171717;
      background: #ffffff;
      font-synthesis: none;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      --black: #111111;
      --white: #ffffff;
      --gray-50: #fafafa;
      --gray-100: #f5f5f5;
      --gray-200: #e5e5e5;
      --gray-500: #737373;
    }

    html, body, #root {
      min-width: 320px;
      min-height: 100%;
      margin: 0;
    }

    body { background: #fff; }

    button, input, select, textarea {
      font: inherit;
    }

    button, a {
      -webkit-tap-highlight-color: transparent;
    }

    a { color: inherit; text-decoration: none; }

    button { cursor: pointer; }

    button:disabled {
      cursor: not-allowed;
      opacity: .6;
    }

    input:focus-visible,
    select:focus-visible,
    textarea:focus-visible,
    button:focus-visible,
    a:focus-visible {
      outline: 2px solid #525252;
      outline-offset: 3px;
    }

    .app-loading {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #fff;
    }

    .app-loading-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 15px;
      padding: 36px 24px;
      width: 100%;
      max-width: 340px;
      border: 1px solid #e5e5e5;
      border-radius: 16px;
      text-align: center;
    }

    .app-loading-logo {
      display: grid;
      place-items: center;
      width: 52px;
      height: 52px;
      border-radius: 13px;
      background: #111;
      color: #fff;
    }

    .app-loading-spinner {
      width: 22px;
      height: 22px;
      animation: app-spin .8s linear infinite;
    }

    .app-loading-title {
      margin: 0;
      font-size: 17px;
      font-weight: 750;
    }

    .app-loading-text {
      margin: 0;
      color: #737373;
      font-size: 13px;
    }

    .app-not-found {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }

    .app-not-found-card {
      width: 100%;
      max-width: 450px;
      padding: 40px 25px;
      text-align: center;
      border: 1px solid #e5e5e5;
      border-radius: 16px;
    }

    .app-not-found-code {
      margin: 0;
      font-size: 80px;
      font-weight: 850;
    }

    .app-not-found-title {
      margin: 12px 0;
      font-size: 23px;
    }

    .app-not-found-description {
      color: #737373;
      line-height: 1.7;
    }

    .app-button {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      min-height: 42px;
      padding: 0 18px;
      border: 1px solid #111;
      border-radius: 8px;
      background: #111;
      color: #fff;
      font-weight: 600;
    }

    .app-button-secondary {
      margin-left: 8px;
      background: #fff;
      color: #111;
      border-color: #e5e5e5;
    }

    @keyframes app-spin {
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
        scroll-behavior: auto !important;
      }
    }
  `}</style>
);

/* =========================
   LOADING SCREEN
========================= */

function LoadingScreen() {
  return (
    <main className="app-loading" aria-live="polite">
      <section className="app-loading-card">
        <div className="app-loading-logo">
          <BriefcaseBusiness size={25} />
        </div>
        <h1 className="app-loading-title">Resume Portal</h1>
        <p className="app-loading-text">
          Preparing your workspace...
        </p>
        <LoaderCircle
          className="app-loading-spinner"
          aria-label="Loading"
        />
      </section>
    </main>
  );
}

/* =========================
   AUTH HELPERS
========================= */

function getStoredUser() {
  try {
    const value =
      localStorage.getItem("user") ||
      localStorage.getItem("authUser");

    if (!value) return null;

    const user = JSON.parse(value);

    return user && typeof user === "object" ? user : null;
  } catch {
    return null;
  }
}

function getStoredToken() {
  return (
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("access") ||
    ""
  );
}

function normalizeRole(role) {
  return String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

function getUserRole(user) {
  if (!user) return "";

  return normalizeRole(
    user.role ||
    user.user_type ||
    user.userType ||
    user.account_type ||
    user.accountType ||
    user.user?.role ||
    ""
  );
}

function isAuthenticated() {
  return Boolean(getStoredToken());
}

function getDashboardPath(role) {
  const normalized = normalizeRole(role);

  if (
    ["admin", "administrator", "superadmin"].includes(normalized)
  ) {
    return "/admin/dashboard";
  }

  if (
    ["recruiter", "employer", "company"].includes(normalized)
  ) {
    return "/recruiter/dashboard";
  }

  return "/job-seeker/dashboard";
}

/* =========================
   ROUTE PROTECTION
========================= */

function GuestOnly() {
  const location = useLocation();

  if (isAuthenticated()) {
    return (
      <Navigate
        to={getDashboardPath(getUserRole(getStoredUser()))}
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  const role = getUserRole(getStoredUser());

  const allowed = allowedRoles.some(
    (item) => normalizeRole(item) === role
  );

  if (!allowed) {
    return (
      <Navigate to={getDashboardPath(role)} replace />
    );
  }

  return <Outlet />;
}

/* =========================
   ROLE CONSTANTS
========================= */

const JOB_SEEKER_ROLES = [
  "jobseeker",
  "candidate",
  "applicant",
  "job seeker",
];

const RECRUITER_ROLES = [
  "recruiter",
  "employer",
  "company",
];

const ADMIN_ROLES = [
  "admin",
  "administrator",
  "superadmin",
];

/* =========================
   404 PAGE
========================= */

function NotFound() {
  return (
    <main className="app-not-found">
      <section className="app-not-found-card">
        <p className="app-not-found-code">404</p>
        <h1 className="app-not-found-title">
          Page not found
        </h1>
        <p className="app-not-found-description">
          The page may have moved or the address may be incorrect.
        </p>
        <button
          className="app-button"
          onClick={() => window.location.assign("/")}
        >
          Back to Home
        </button>
        <button
          className="app-button app-button-secondary"
          onClick={() => window.history.back()}
        >
          Go Back
        </button>
      </section>
    </main>
  );
}

/* =========================
   ROUTES
========================= */

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* PUBLIC PAGES */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
        </Route>

        {/* AUTHENTICATION */}
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />
          <Route
            path="/reset-password/:uid/:token"
            element={<ResetPassword />}
          />
        </Route>

        {/* JOB SEEKER */}
        <Route
          element={
            <ProtectedRoute allowedRoles={JOB_SEEKER_ROLES} />
          }
        >
          <Route element={<JobSeekerLayout />}>
            <Route
              path="/job-seeker/dashboard"
              element={<JobSeekerDashboard />}
            />
            <Route
              path="/job-seeker/job-details/:id"
              element={<JobDetails />}
            />
            <Route
              path="/job-seeker/apply-job/:id"
              element={<ApplyJob />}
            />
            <Route
              path="/job-seeker/applications"
              element={<MyApplications />}
            />
            <Route
              path="/job-seeker/application-details/:id"
              element={<ApplicationDetails />}
            />
            <Route
              path="/job-seeker/profile"
              element={<Profile />}
            />
            <Route
              path="/job-seeker/settings"
              element={<Navigate to="/job-seeker/profile" replace />}
            />
            <Route
              path="/job-seeker/resume"
              element={<Resume />}
            />
            <Route
              path="/job-seeker/recommended-jobs"
              element={<RecommendedJobs />}
            />
            <Route
              path="/job-seeker/notifications"
              element={<Notifications />}
            />
            <Route
              path="/job-seeker/saved-jobs"
              element={<SavedJobs />}
            />
            <Route
              path="/job-seeker"
              element={
                <Navigate to="/job-seeker/dashboard" replace />
              }
            />
            <Route
              path="/job-seeker/find-jobs"
              element={<FindJobs />}
            />
            <Route
              path="/jobs"
              element={<FindJobs />}
            />
            <Route
              path="/job-seeker/my-applications"
              element={
                <Navigate to="/job-seeker/applications" replace />
              }
            />
          </Route>
        </Route>

        {/* RECRUITER */}
        <Route
          element={
            <ProtectedRoute allowedRoles={RECRUITER_ROLES} />
          }
        >
          <Route element={<RecruiterLayout />}>
            <Route
              path="/recruiter/dashboard"
              element={<RecruiterDashboard />}
            />
            <Route
              path="/recruiter/company"
              element={<Company />}
            />
            <Route
              path="/recruiter/post-job"
              element={<PostJob />}
            />
            <Route
              path="/recruiter/jobs"
              element={<ManageJobs />}
            />
            <Route
              path="/recruiter/applications"
              element={<ManageApplications />}
            />
            <Route
              path="/recruiter/candidates"
              element={<Candidates />}
            />
            <Route
              path="/recruiter/ai-shortlisting"
              element={<AIShortlisting />}
            />
            <Route
              path="/recruiter"
              element={
                <Navigate to="/recruiter/dashboard" replace />
              }
            />
          </Route>
        </Route>

        {/* ADMIN: ALL ADMIN PAGES */}
        <Route
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES} />
          }
        >
          <Route element={<AdminLayout />}>
            <Route
              index
              path="/admin"
              element={
                <Navigate to="/admin/dashboard" replace />
              }
            />

            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/users"
              element={<AdminUsers />}
            />

            <Route
              path="/admin/companies"
              element={<AdminCompanies />}
            />

            <Route
              path="/admin/jobs"
              element={<AdminJobs />}
            />

            <Route
              path="/admin/applications"
              element={<AdminApplications />}
            />

            <Route
              path="/admin/reports"
              element={<AdminReports />}
            />
          </Route>
        </Route>

        {/* LEGACY DASHBOARD REDIRECT */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated() ? (
              <Navigate
                to={getDashboardPath(getUserRole(getStoredUser()))}
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

/* =========================
   ROOT APP
========================= */

export default function App() {
  return (
    <BrowserRouter>
      <GlobalStyles />
      <AppRoutes />
    </BrowserRouter>
  );
}