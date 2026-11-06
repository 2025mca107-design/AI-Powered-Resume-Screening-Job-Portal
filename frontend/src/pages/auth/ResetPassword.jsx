import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  BriefcaseBusiness,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8000/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const uid = searchParams.get("uid") || "";
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const passwordRules = {
    length: password.length >= 8 && password.length <= 128,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    matching:
      confirmPassword.length > 0 && password === confirmPassword,
  };

  const validateForm = () => {
    if (!uid || !token) {
      return "Your password-reset link is missing its UID or token. Please request a new reset link.";
    }

    if (!password) {
      return "Please enter your new password.";
    }

    if (password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (password.length > 128) {
      return "Password cannot exceed 128 characters.";
    }

    if (!/[A-Z]/.test(password)) {
      return "Password must contain at least one uppercase letter.";
    }

    if (!/[a-z]/.test(password)) {
      return "Password must contain at least one lowercase letter.";
    }

    if (!/\d/.test(password)) {
      return "Password must contain at least one number.";
    }

    if (!confirmPassword) {
      return "Please confirm your new password.";
    }

    if (password !== confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (loading) return;

    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      /*
       * This payload assumes your Django API accepts:
       * uid, token, new_password, confirm_password.
       *
       * If your backend serializer expects different field names,
       * update this payload to match that serializer.
       */

      const response = await fetch(
        `${API_BASE_URL}/auth/reset-password/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            uid,
            token,
            new_password: password,
            confirm_password: confirmPassword,
          }),
          signal: controller.signal,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        let message =
          data?.detail ||
          data?.message ||
          data?.error;

        if (!message && data && typeof data === "object") {
          const firstValue = Object.values(data)[0];

          if (typeof firstValue === "string") {
            message = firstValue;
          } else if (Array.isArray(firstValue)) {
            message = firstValue.join(" ");
          }
        }

        if (response.status === 404) {
          throw new Error(
            "Reset-password API was not found. Check the Django URL configuration."
          );
        }

        if (response.status === 400 || response.status === 401) {
          throw new Error(
            message ||
              "The reset link may be invalid or expired. Please request a new link."
          );
        }

        if (response.status >= 500) {
          throw new Error(
            "A server error occurred. Check the Django backend terminal."
          );
        }

        throw new Error(
          message || "Unable to reset your password. Please try again."
        );
      }

      setSuccess(
        data?.message ||
          "Your password has been reset successfully. Redirecting to login..."
      );

      setPassword("");
      setConfirmPassword("");

      window.setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    } catch (err) {
      if (err.name === "AbortError") {
        setError("The request timed out. Please try again.");
      } else if (err instanceof TypeError) {
        setError(
          "Unable to connect to the backend. Make sure Django is running at http://127.0.0.1:8000."
        );
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const Rule = ({ valid, children }) => (
    <div className={`reset-rule ${valid ? "is-valid" : ""}`}>
      <CheckCircle2 size={15} />
      <span>{children}</span>
    </div>
  );

  return (
    <main className="reset-page">
      <style>{`
        .reset-page,
        .reset-page * {
          box-sizing: border-box;
        }

        .reset-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 28px;
          background: #f5f5f5;
          color: #111;
          font-family: Inter, -apple-system, BlinkMacSystemFont,
            "Segoe UI", Arial, sans-serif;
        }

        .reset-card {
          width: 100%;
          max-width: 1020px;
          min-height: 610px;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 18px;
          box-shadow: 0 22px 65px rgba(0, 0, 0, 0.08);
        }

        .reset-sidebar {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 48px;
          position: relative;
          overflow: hidden;
          color: #fff;
          background: #111;
        }

        .reset-sidebar::after {
          content: "";
          position: absolute;
          right: -95px;
          bottom: -95px;
          width: 230px;
          height: 230px;
          border: 1px solid #4a4a4a;
          border-radius: 50%;
          box-shadow:
            0 0 0 28px rgba(255, 255, 255, 0.025),
            0 0 0 56px rgba(255, 255, 255, 0.025);
          pointer-events: none;
        }

        .reset-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 52px;
        }

        .reset-brand-icon {
          width: 46px;
          height: 46px;
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          color: #111;
          background: #fff;
          border-radius: 11px;
        }

        .reset-brand-name {
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -0.3px;
        }

        .reset-brand-subtitle {
          margin-top: 4px;
          color: #bcbcbc;
          font-size: 11px;
        }

        .reset-sidebar h2 {
          margin: 0 0 18px;
          font-size: clamp(30px, 3vw, 43px);
          line-height: 1.15;
          letter-spacing: -1.4px;
        }

        .reset-sidebar > p {
          max-width: 360px;
          margin: 0;
          color: #c7c7c7;
          font-size: 14px;
          line-height: 1.9;
        }

        .reset-security-note {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 38px;
          padding-top: 22px;
          color: #ddd;
          border-top: 1px solid #363636;
          font-size: 12px;
          line-height: 1.6;
        }

        .reset-content {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 46px;
        }

        .reset-form-container {
          width: 100%;
          max-width: 410px;
          margin: auto;
        }

        .reset-heading {
          margin-bottom: 25px;
        }

        .reset-icon {
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 22px;
          color: #111;
          background: #f1f1f1;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
        }

        .reset-heading h1 {
          margin: 0 0 10px;
          font-size: 30px;
          line-height: 1.2;
          letter-spacing: -0.9px;
          color: #111;
        }

        .reset-heading p {
          margin: 0;
          color: #737373;
          font-size: 14px;
          line-height: 1.8;
        }

        .reset-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 19px;
          padding: 12px 13px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .reset-alert svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .reset-alert-error {
          color: #8f1d1d;
          background: #fff1f1;
          border: 1px solid #efcccc;
        }

        .reset-alert-success {
          color: #225c2b;
          background: #f0f8f1;
          border: 1px solid #c8e4cc;
        }

        .reset-field {
          margin-bottom: 19px;
        }

        .reset-label {
          display: block;
          margin-bottom: 8px;
          color: #222;
          font-size: 13px;
          font-weight: 700;
        }

        .reset-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .reset-input-icon {
          position: absolute;
          left: 14px;
          color: #777;
          pointer-events: none;
        }

        .reset-input {
          width: 100%;
          height: 50px;
          padding: 0 47px 0 44px;
          color: #111;
          background: #fff;
          border: 1px solid #d8d8d8;
          border-radius: 9px;
          outline: none;
          font-family: inherit;
          font-size: 14px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .reset-input::placeholder {
          color: #a0a0a0;
        }

        .reset-input:hover {
          border-color: #999;
        }

        .reset-input:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(17, 17, 17, 0.08);
        }

        .reset-input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .reset-eye {
          position: absolute;
          right: 9px;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          color: #666;
          background: transparent;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }

        .reset-eye:hover {
          color: #111;
          background: #f3f3f3;
        }

        .reset-eye:focus-visible {
          outline: 2px solid #111;
          outline-offset: 1px;
        }

        .reset-rules {
          margin: 5px 0 22px;
          padding: 15px;
          background: #f7f7f7;
          border: 1px solid #eaeaea;
          border-radius: 10px;
        }

        .reset-rules-title {
          margin: 0 0 11px;
          color: #333;
          font-size: 12px;
          font-weight: 800;
        }

        .reset-rule {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
          color: #858585;
          font-size: 12px;
          line-height: 1.5;
        }

        .reset-rule svg {
          flex-shrink: 0;
        }

        .reset-rule.is-valid {
          color: #111;
          font-weight: 600;
        }

        .reset-button {
          width: 100%;
          min-height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 12px 18px;
          color: #fff;
          background: #111;
          border: 1px solid #111;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s, transform 0.2s;
        }

        .reset-button:hover:not(:disabled) {
          background: #303030;
          transform: translateY(-1px);
        }

        .reset-button:focus-visible {
          outline: 3px solid #888;
          outline-offset: 3px;
        }

        .reset-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .reset-back {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 23px;
          color: #555;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
        }

        .reset-back:hover {
          color: #000;
        }

        .reset-back:focus-visible {
          outline: 2px solid #111;
          outline-offset: 4px;
        }

        .reset-spinner {
          animation: reset-spin 1s linear infinite;
        }

        @keyframes reset-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 850px) {
          .reset-page {
            padding: 20px;
          }

          .reset-card {
            max-width: 520px;
            min-height: auto;
            grid-template-columns: 1fr;
          }

          .reset-sidebar {
            display: none;
          }

          .reset-content {
            padding: 42px 35px;
          }
        }

        @media (max-width: 480px) {
          .reset-page {
            padding: 12px;
          }

          .reset-card {
            border-radius: 13px;
          }

          .reset-content {
            padding: 30px 20px;
          }

          .reset-heading h1 {
            font-size: 27px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .reset-page *,
          .reset-page *::before,
          .reset-page *::after {
            transition: none !important;
          }

          .reset-spinner {
            animation: none;
          }
        }
      `}</style>

      <section className="reset-card" aria-label="Reset password">
        <aside className="reset-sidebar">
          <div className="reset-brand">
            <div className="reset-brand-icon">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <div className="reset-brand-name">
                AI Resume Screening
              </div>
              <div className="reset-brand-subtitle">
                AI-Powered Recruitment Platform
              </div>
            </div>
          </div>

          <h2>Create a strong new password.</h2>

          <p>
            Protect your account with a secure password. Choose a
            password that is difficult to guess and that you do not
            use on other websites.
          </p>

          <div className="reset-security-note">
            <ShieldCheck size={21} />
            <span>
              Your account security matters. Never share your password
              or reset token with anyone.
            </span>
          </div>
        </aside>

        <section className="reset-content">
          <div className="reset-form-container">
            <div className="reset-heading">
              <div className="reset-icon">
                <Lock size={24} />
              </div>

              <h1>Reset Password</h1>

              <p>
                Enter your new password below and confirm it to
                securely update your account.
              </p>
            </div>

            {!uid || !token ? (
              <div
                className="reset-alert reset-alert-error"
                role="alert"
              >
                <AlertCircle size={18} />
                <span>
                  This reset link is incomplete. Please request a new
                  password-reset link.
                </span>
              </div>
            ) : null}

            {error && (
              <div
                className="reset-alert reset-alert-error"
                role="alert"
                aria-live="assertive"
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                className="reset-alert reset-alert-success"
                role="status"
                aria-live="polite"
              >
                <CheckCircle2 size={18} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="reset-field">
                <label className="reset-label" htmlFor="new-password">
                  New Password
                </label>

                <div className="reset-input-wrap">
                  <Lock className="reset-input-icon" size={18} />

                  <input
                    id="new-password"
                    className="reset-input"
                    type={showPassword ? "text" : "password"}
                    name="new-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    disabled={loading || Boolean(success)}
                    aria-invalid={Boolean(error)}
                  />

                  <button
                    className="reset-eye"
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <div className="reset-field">
                <label
                  className="reset-label"
                  htmlFor="confirm-password"
                >
                  Confirm New Password
                </label>

                <div className="reset-input-wrap">
                  <Lock className="reset-input-icon" size={18} />

                  <input
                    id="confirm-password"
                    className="reset-input"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirm-password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    disabled={loading || Boolean(success)}
                    aria-invalid={
                      confirmPassword.length > 0 &&
                      password !== confirmPassword
                    }
                  />

                  <button
                    className="reset-eye"
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    disabled={loading}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <div className="reset-rules">
                <p className="reset-rules-title">
                  Password requirements
                </p>

                <Rule valid={passwordRules.length}>
                  8–128 characters
                </Rule>

                <Rule valid={passwordRules.uppercase}>
                  At least one uppercase letter (A–Z)
                </Rule>

                <Rule valid={passwordRules.lowercase}>
                  At least one lowercase letter (a–z)
                </Rule>

                <Rule valid={passwordRules.number}>
                  At least one number (0–9)
                </Rule>

                <Rule valid={passwordRules.matching}>
                  Passwords match
                </Rule>
              </div>

              <button
                className="reset-button"
                type="submit"
                disabled={loading || Boolean(success) || !uid || !token}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      className="reset-spinner"
                      size={18}
                    />
                    Resetting Password...
                  </>
                ) : (
                  <>
                    Reset Password
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <Link to="/login" className="reset-back">
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}