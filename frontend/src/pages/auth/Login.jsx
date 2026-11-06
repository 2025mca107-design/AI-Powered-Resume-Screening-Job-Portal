import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

/* =========================================================
   LOGIN COMPONENT
========================================================= */

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: authenticate } = useAuth();

  /* ---------------- FORM STATE ---------------- */

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* ---------------- VALIDATION ---------------- */

  const validateForm = () => {
    const newErrors = {};
    const email = formData.email.trim();
    const password = formData.password;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 6) {
      newErrors.password =
        "Password must contain at least 6 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* ---------------- INPUT HANDLER ---------------- */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
    setSuccessMessage("");
  };

  /* ---------------- NORMALIZE USER ---------------- */

  const normalizeUser = (data) => {
    const user =
      data?.user ||
      data?.data?.user ||
      data?.profile ||
      data?.data ||
      {};

    return {
      ...user,

      id:
        user.id ||
        user.user_id ||
        data?.user_id ||
        "",

      first_name:
        user.first_name ||
        user.firstName ||
        "",

      last_name:
        user.last_name ||
        user.lastName ||
        "",

      email:
        user.email ||
        formData.email.trim().toLowerCase(),

      role:
        user.role ||
        user.user_type ||
        user.userType ||
        user.account_type ||
        user.accountType ||
        data?.role ||
        "job_seeker",
    };
  };

  /* ---------------- DASHBOARD ROUTE ---------------- */

  const getDashboardRoute = (user) => {
    const role = String(
      user?.role ||
        user?.user_type ||
        user?.userType ||
        user?.account_type ||
        ""
    )
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");

    if (["admin", "administrator", "superuser"].includes(role)) {
      return "/admin/dashboard";
    }

    if (["recruiter", "employer"].includes(role)) {
      return "/recruiter/dashboard";
    }

    return "/job-seeker/dashboard";
  };

  /* ---------------- LOGIN API ---------------- */

  const loginUser = async () => {
    const data = await authenticate({
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
    });

    return normalizeUser(data);
  };

  /* ---------------- SUBMIT HANDLER ---------------- */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setServerError("");
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const user = await loginUser();

      setSuccessMessage("Login successful. Redirecting...");

      const previousRoute = location.state?.from;

      window.setTimeout(() => {
        if (
          typeof previousRoute === "string" &&
          previousRoute.startsWith("/") &&
          !previousRoute.startsWith("//") &&
          previousRoute !== "/login" &&
          previousRoute !== "/register"
        ) {
          navigate(previousRoute, { replace: true });
          return;
        }

        navigate(getDashboardRoute(user), {
          replace: true,
        });
      }, 500);
    } catch (error) {
      console.error("Login error:", error);

      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");

      setServerError(
        error?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     JSX + INLINE CSS
  ========================================================= */

  return (
    <>
      <style>{`

        * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          width: 100%;
          padding: 32px 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f5f5f5;
          color: #111;
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .login-wrapper {
          width: 100%;
          max-width: 1060px;
          min-height: 640px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 22px 65px rgba(0, 0, 0, 0.07);
        }

        /* LEFT PANEL */

        .login-info {
          padding: 48px;
          background: #111;
          color: #fff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .login-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .login-brand-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #111;
          background: #fff;
          border-radius: 11px;
        }

        .login-brand-name {
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.4px;
        }

        .login-brand-subtitle {
          margin-top: 4px;
          font-size: 10px;
          color: #aaa;
          letter-spacing: 0.4px;
        }

        .login-info-content {
          max-width: 410px;
          margin: 48px 0;
        }

        .login-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 12px;
          margin-bottom: 24px;
          border: 1px solid #414141;
          border-radius: 30px;
          color: #ddd;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .login-info-content h1 {
          margin: 0 0 20px;
          font-size: clamp(32px, 4vw, 43px);
          line-height: 1.12;
          letter-spacing: -1.8px;
          font-weight: 800;
        }

        .login-info-content h1 span {
          color: #999;
        }

        .login-info-content > p {
          margin: 0;
          max-width: 370px;
          color: #bcbcbc;
          font-size: 13px;
          line-height: 1.9;
        }

        .login-features {
          display: grid;
          gap: 18px;
          margin-top: 36px;
        }

        .login-feature {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #ddd;
          font-size: 12px;
        }

        .login-feature-icon {
          width: 28px;
          height: 28px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #444;
          border-radius: 50%;
        }

        .login-info-footer {
          color: #858585;
          font-size: 10px;
          line-height: 1.8;
        }

        /* RIGHT PANEL */

        .login-form-section {
          padding: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }

        .login-form-container {
          width: 100%;
          max-width: 370px;
        }

        .login-form-heading {
          margin-bottom: 28px;
        }

        .login-form-heading h2 {
          margin: 0 0 10px;
          font-size: 30px;
          line-height: 1.2;
          letter-spacing: -1px;
          font-weight: 800;
          color: #111;
        }

        .login-form-heading p {
          margin: 0;
          color: #777;
          font-size: 12px;
          line-height: 1.8;
        }

        /* ALERTS */

        .login-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          margin-bottom: 20px;
          border: 1px solid #ddd;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .login-alert svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .login-alert-error {
          background: #fafafa;
          color: #222;
          border-left: 3px solid #111;
        }

        .login-alert-success {
          background: #f7f7f7;
          color: #222;
          border-left: 3px solid #555;
        }

        /* FORM */

        .login-form {
          width: 100%;
        }

        .login-form-group {
          margin-bottom: 21px;
        }

        .login-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 9px;
        }

        .login-label {
          display: block;
          color: #222;
          font-size: 12px;
          font-weight: 700;
        }

        .login-input-wrapper {
          position: relative;
        }

        .login-input-icon {
          position: absolute;
          top: 50%;
          left: 14px;
          transform: translateY(-50%);
          color: #777;
          pointer-events: none;
        }

        .login-input {
          width: 100%;
          height: 49px;
          padding: 0 44px;
          border: 1px solid #dedede;
          border-radius: 8px;
          outline: none;
          background: #fff;
          color: #111;
          font-family: inherit;
          font-size: 13px;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .login-input::placeholder {
          color: #aaa;
        }

        .login-input:hover {
          border-color: #aaa;
        }

        .login-input:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.06);
        }

        .login-input:disabled {
          background: #f6f6f6;
          cursor: not-allowed;
        }

        .login-input.is-invalid {
          border-color: #777;
        }

        .login-password-toggle {
          position: absolute;
          top: 50%;
          right: 12px;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 5px;
          border: none;
          background: transparent;
          color: #777;
          cursor: pointer;
        }

        .login-password-toggle:hover {
          color: #111;
        }

        .login-field-error {
          display: flex;
          align-items: flex-start;
          gap: 5px;
          margin-top: 7px;
          color: #333;
          font-size: 11px;
          line-height: 1.5;
        }

        .login-field-error svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .login-text-link {
          color: #444;
          font-size: 11px;
          font-weight: 600;
          text-decoration: none;
        }

        .login-text-link:hover {
          color: #000;
          text-decoration: underline;
        }

        /* BUTTON */

        .login-submit-button {
          width: 100%;
          height: 49px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-top: 8px;
          border: 1px solid #111;
          border-radius: 8px;
          background: #111;
          color: #fff;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition:
            background 0.2s ease,
            transform 0.2s ease;
        }

        .login-submit-button:hover:not(:disabled) {
          background: #333;
          transform: translateY(-1px);
        }

        .login-submit-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-submit-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .login-spinner {
          animation: login-spin 0.9s linear infinite;
        }

        @keyframes login-spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* REGISTER */

        .login-register-section {
          margin-top: 26px;
          padding-top: 22px;
          border-top: 1px solid #eee;
          text-align: center;
        }

        .login-register-section p {
          margin: 0;
          color: #777;
          font-size: 12px;
          line-height: 1.8;
        }

        .login-register-link {
          color: #111;
          font-weight: 800;
          text-decoration: none;
        }

        .login-register-link:hover {
          text-decoration: underline;
        }

        .login-security-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 22px;
          color: #888;
          font-size: 10px;
          line-height: 1.7;
          text-align: center;
        }

        /* RESPONSIVE */

        @media (max-width: 850px) {
          .login-wrapper {
            max-width: 520px;
            grid-template-columns: 1fr;
          }

          .login-info {
            padding: 34px;
          }

          .login-info-content {
            margin: 35px 0 25px;
          }

          .login-info-content h1 {
            font-size: 34px;
          }

          .login-features {
            grid-template-columns: 1fr;
            gap: 12px;
            margin-top: 25px;
          }

          .login-info-footer {
            display: none;
          }

          .login-form-section {
            padding: 40px 34px;
          }
        }

        @media (max-width: 500px) {
          .login-page {
            padding: 0;
            align-items: stretch;
          }

          .login-wrapper {
            min-height: 100vh;
            border: none;
            border-radius: 0;
            box-shadow: none;
          }

          .login-info {
            padding: 28px 24px;
          }

          .login-brand-name {
            font-size: 15px;
          }

          .login-info-content {
            margin: 30px 0 5px;
          }

          .login-info-content h1 {
            font-size: 30px;
            letter-spacing: -1px;
          }

          .login-info-content > p {
            font-size: 12px;
          }

          .login-features {
            display: none;
          }

          .login-form-section {
            padding: 35px 24px 42px;
            align-items: flex-start;
          }

          .login-form-heading h2 {
            font-size: 27px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .login-spinner {
            animation: none;
          }

          .login-input,
          .login-submit-button {
            transition: none;
          }
        }

      `}</style>

      <main className="login-page">
        <div className="login-wrapper">

          {/* LEFT INFORMATION PANEL */}

          <section className="login-info">
            <div className="login-brand">
              <div className="login-brand-icon">
                <BriefcaseBusiness size={23} />
              </div>

              <div>
                <div className="login-brand-name">
                  AI Resume Portal
                </div>

                <div className="login-brand-subtitle">
                  INTELLIGENT RECRUITMENT PLATFORM
                </div>
              </div>
            </div>

            <div className="login-info-content">
              <div className="login-badge">
                <ShieldCheck size={14} />
                AI-Powered Recruitment
              </div>

              <h1>
                Find your next
                <br />
                <span>great opportunity.</span>
              </h1>

              <p>
                Sign in to manage your profile, upload your
                resume, track applications, and discover jobs
                matched to your skills.
              </p>

              <div className="login-features">
                <div className="login-feature">
                  <span className="login-feature-icon">
                    <CheckCircle2 size={15} />
                  </span>

                  AI-powered job recommendations
                </div>

                <div className="login-feature">
                  <span className="login-feature-icon">
                    <CheckCircle2 size={15} />
                  </span>

                  Smart resume screening
                </div>

                <div className="login-feature">
                  <span className="login-feature-icon">
                    <CheckCircle2 size={15} />
                  </span>

                  Easy application tracking
                </div>
              </div>
            </div>

            <div className="login-info-footer">
              AI-Powered Resume Screening & Job Portal
              <br />
              Secure recruitment platform
            </div>
          </section>

          {/* LOGIN FORM */}

          <section className="login-form-section">
            <div className="login-form-container">

              <header className="login-form-heading">
                <h2>Welcome back</h2>

                <p>
                  Enter your credentials to access your account.
                </p>
              </header>

              {/* SERVER ERROR */}

              {serverError && (
                <div
                  className="login-alert login-alert-error"
                  role="alert"
                  aria-live="assertive"
                >
                  <AlertCircle size={18} />

                  <span>{serverError}</span>
                </div>
              )}

              {/* SUCCESS MESSAGE */}

              {successMessage && (
                <div
                  className="login-alert login-alert-success"
                  role="status"
                  aria-live="polite"
                >
                  <CheckCircle2 size={18} />

                  <span>{successMessage}</span>
                </div>
              )}

              <form
                className="login-form"
                onSubmit={handleSubmit}
                noValidate
              >
                {/* EMAIL */}

                <div className="login-form-group">
                  <div className="login-label-row">
                    <label
                      htmlFor="login-email"
                      className="login-label"
                    >
                      Email Address
                    </label>
                  </div>

                  <div className="login-input-wrapper">
                    <Mail
                      size={17}
                      className="login-input-icon"
                    />

                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      autoComplete="username"
                      maxLength={254}
                      disabled={loading}
                      className={
                        "login-input" +
                        (errors.email ? " is-invalid" : "")
                      }
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "login-email-error" : undefined
                      }
                    />
                  </div>

                  {errors.email && (
                    <div
                      id="login-email-error"
                      className="login-field-error"
                    >
                      <AlertCircle size={13} />
                      <span>{errors.email}</span>
                    </div>
                  )}
                </div>

                {/* PASSWORD */}

                <div className="login-form-group">
                  <div className="login-label-row">
                    <label
                      htmlFor="login-password"
                      className="login-label"
                    >
                      Password
                    </label>

                    <Link
                      to="/forgot-password"
                      className="login-text-link"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="login-input-wrapper">
                    <Lock
                      size={17}
                      className="login-input-icon"
                    />

                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      maxLength={128}
                      disabled={loading}
                      className={
                        "login-input" +
                        (errors.password ? " is-invalid" : "")
                      }
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password
                          ? "login-password-error"
                          : undefined
                      }
                    />

                    <button
                      type="button"
                      className="login-password-toggle"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      disabled={loading}
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <div
                      id="login-password-error"
                      className="login-field-error"
                    >
                      <AlertCircle size={13} />
                      <span>{errors.password}</span>
                    </div>
                  )}
                </div>

                {/* SUBMIT BUTTON */}

                <button
                  type="submit"
                  className="login-submit-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="login-spinner"
                      />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              {/* REGISTER */}

              <div className="login-register-section">
                <p>
                  Don't have an account?{" "}
                  <Link
                    to="/register"
                    className="login-register-link"
                  >
                    Create an account
                  </Link>
                </p>
              </div>

              {/* SECURITY NOTE */}

              <div className="login-security-note">
                <ShieldCheck size={14} />

                <span>
                  Your connection uses the configured application
                  server.
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}