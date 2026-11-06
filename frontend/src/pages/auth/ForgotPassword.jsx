import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  BriefcaseBusiness,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const validateEmail = (value) => {
    const normalizedEmail = value.trim();

    if (!normalizedEmail) {
      return "Please enter your email address.";
    }

    if (normalizedEmail.length > 254) {
      return "Email address is too long.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailRegex.test(normalizedEmail)) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim();
    const validationError = validateEmail(normalizedEmail);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      let response;

      try {
        response = await fetch(`${API_URL}/auth/forgot-password/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: normalizedEmail,
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const backendMessage =
          data?.detail ||
          data?.message ||
          data?.error ||
          (typeof data?.email === "string" ? data.email : null);

        if (response.status === 404) {
          throw new Error(
            "The password-reset endpoint was not found. Please check your Django API URL and route."
          );
        }

        if (response.status === 405) {
          throw new Error(
            "This endpoint does not accept POST requests. Please check your backend configuration."
          );
        }

        if (response.status >= 500) {
          throw new Error(
            "A server error occurred. Please check your Django backend terminal."
          );
        }

        throw new Error(
          typeof backendMessage === "string"
            ? backendMessage
            : "Unable to process your request. Please try again."
        );
      }

      setSuccess(
        data?.message ||
          "If this email is registered, password-reset instructions will be sent."
      );

      setEmail("");
    } catch (err) {
      if (err.name === "AbortError") {
        setError(
          "The request timed out. Please check your backend and try again."
        );
      } else if (err instanceof TypeError) {
        setError(
          "Cannot connect to the backend. Make sure Django is running at http://127.0.0.1:8000."
        );
      } else {
        setError(err.message || "Unable to process your request.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="forgot-page">
      <style>{`
        .forgot-page,
        .forgot-page * {
          box-sizing: border-box;
        }

        .forgot-page {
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

        .forgot-wrapper {
          width: 100%;
          max-width: 1000px;
          min-height: 580px;
          display: grid;
          grid-template-columns: 0.95fr 1.05fr;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 18px;
          box-shadow: 0 22px 65px rgba(0, 0, 0, 0.08);
        }

        .forgot-info {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 52px;
          background: #111;
          color: #fff;
          overflow: hidden;
        }

        .forgot-info::after {
          content: "";
          position: absolute;
          width: 240px;
          height: 240px;
          right: -100px;
          bottom: -100px;
          border: 1px solid #454545;
          border-radius: 50%;
          box-shadow:
            0 0 0 28px rgba(255,255,255,0.025),
            0 0 0 56px rgba(255,255,255,0.025);
          pointer-events: none;
        }

        .forgot-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 48px;
        }

        .forgot-brand-icon {
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
          color: #111;
          border-radius: 11px;
        }

        .forgot-brand-name {
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -0.3px;
        }

        .forgot-brand-subtitle {
          margin-top: 4px;
          color: #bdbdbd;
          font-size: 11px;
        }

        .forgot-info h2 {
          margin: 0 0 18px;
          font-size: clamp(30px, 3vw, 43px);
          line-height: 1.15;
          letter-spacing: -1.5px;
        }

        .forgot-info p {
          max-width: 370px;
          margin: 0;
          color: #c8c8c8;
          font-size: 14px;
          line-height: 1.9;
        }

        .forgot-info-footer {
          margin-top: 42px;
          color: #aaa;
          font-size: 12px;
          line-height: 1.7;
        }

        .forgot-content {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 52px;
        }

        .forgot-box {
          width: 100%;
          max-width: 390px;
          margin: auto;
        }

        .forgot-icon {
          width: 52px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 24px;
          color: #111;
          background: #f1f1f1;
          border: 1px solid #e7e7e7;
          border-radius: 12px;
        }

        .forgot-heading {
          margin-bottom: 28px;
        }

        .forgot-heading h1 {
          margin: 0 0 12px;
          color: #111;
          font-size: 31px;
          line-height: 1.2;
          letter-spacing: -1px;
        }

        .forgot-heading p {
          margin: 0;
          color: #737373;
          font-size: 14px;
          line-height: 1.8;
        }

        .forgot-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 20px;
          padding: 13px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .forgot-alert svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .forgot-alert-error {
          color: #941d1d;
          background: #fff1f1;
          border: 1px solid #efcccc;
        }

        .forgot-alert-success {
          color: #225c2b;
          background: #f0f8f1;
          border: 1px solid #c8e4cc;
        }

        .forgot-form-group {
          margin-bottom: 22px;
        }

        .forgot-label {
          display: block;
          margin-bottom: 9px;
          color: #222;
          font-size: 13px;
          font-weight: 700;
        }

        .forgot-input-wrapper {
          position: relative;
        }

        .forgot-input-icon {
          position: absolute;
          top: 50%;
          left: 14px;
          transform: translateY(-50%);
          color: #777;
          pointer-events: none;
        }

        .forgot-input {
          width: 100%;
          height: 50px;
          padding: 0 14px 0 44px;
          color: #111;
          background: #fff;
          border: 1px solid #d8d8d8;
          border-radius: 9px;
          outline: none;
          font: inherit;
          font-size: 14px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .forgot-input::placeholder {
          color: #a0a0a0;
        }

        .forgot-input:hover {
          border-color: #999;
        }

        .forgot-input:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(17,17,17,0.08);
        }

        .forgot-input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .forgot-button {
          width: 100%;
          min-height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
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

        .forgot-button:hover:not(:disabled) {
          background: #303030;
          transform: translateY(-1px);
        }

        .forgot-button:focus-visible,
        .forgot-back:focus-visible {
          outline: 3px solid #888;
          outline-offset: 3px;
        }

        .forgot-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .forgot-back {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 24px;
          color: #555;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.2s;
        }

        .forgot-back:hover {
          color: #000;
        }

        .forgot-privacy {
          margin-top: 24px;
          color: #888;
          font-size: 11px;
          line-height: 1.7;
          text-align: center;
        }

        @media (max-width: 850px) {
          .forgot-page {
            padding: 20px;
          }

          .forgot-wrapper {
            max-width: 520px;
            min-height: auto;
            grid-template-columns: 1fr;
          }

          .forgot-info {
            display: none;
          }

          .forgot-content {
            padding: 48px 38px;
          }
        }

        @media (max-width: 480px) {
          .forgot-page {
            padding: 12px;
          }

          .forgot-wrapper {
            border-radius: 13px;
          }

          .forgot-content {
            padding: 32px 22px;
          }

          .forgot-heading h1 {
            font-size: 27px;
          }

          .forgot-icon {
            width: 46px;
            height: 46px;
            margin-bottom: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .forgot-page *,
          .forgot-page *::before,
          .forgot-page *::after {
            transition: none !important;
          }
        }
      `}</style>

      <section
        className="forgot-wrapper"
        aria-label="Password recovery"
      >
        <aside className="forgot-info">
          <div className="forgot-brand">
            <div className="forgot-brand-icon">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <div className="forgot-brand-name">
                AI Resume Screening
              </div>
              <div className="forgot-brand-subtitle">
                AI-Powered Recruitment Platform
              </div>
            </div>
          </div>

          <h2>Recover your account securely.</h2>

          <p>
            Forgot your password? Enter the email address associated
            with your account and follow the instructions to regain
            access.
          </p>

          <div className="forgot-info-footer">
            Secure account recovery
            <br />
            Simple. Professional. Reliable.
          </div>
        </aside>

        <section className="forgot-content">
          <div className="forgot-box">
            <div className="forgot-icon">
              <Mail size={25} />
            </div>

            <header className="forgot-heading">
              <h1>Forgot Password?</h1>
              <p>
                Enter your registered email address. If your account
                exists, we will provide password-reset instructions.
              </p>
            </header>

            {error && (
              <div
                className="forgot-alert forgot-alert-error"
                role="alert"
                aria-live="assertive"
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                className="forgot-alert forgot-alert-success"
                role="status"
                aria-live="polite"
              >
                <CheckCircle2 size={18} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="forgot-form-group">
                <label
                  htmlFor="forgot-email"
                  className="forgot-label"
                >
                  Email Address
                </label>

                <div className="forgot-input-wrapper">
                  <Mail
                    className="forgot-input-icon"
                    size={18}
                  />

                  <input
                    id="forgot-email"
                    className="forgot-input"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    maxLength={254}
                    disabled={loading}
                    required
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                      error ? "forgot-error" : undefined
                    }
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="forgot-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="forgot-spinner" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Reset Link
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <Link to="/login" className="forgot-back">
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="forgot-privacy">
              For your security, only use a password-reset link
              provided by your application.
            </div>
          </div>
        </section>
      </section>

      <style>{`
        .forgot-spinner {
          animation: forgot-spin 1s linear infinite;
        }

        @keyframes forgot-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .forgot-spinner {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

export default ForgotPassword;