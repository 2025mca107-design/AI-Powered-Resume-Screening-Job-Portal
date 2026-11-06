import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  BriefcaseBusiness,
  AlertCircle,
  CheckCircle2,
  Phone,
  LoaderCircle,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { registerUser } from "../../api/auth";

export default function Register() {
  const navigate = useNavigate();

  // FORM STATE
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    role: "job_seeker",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // HANDLE INPUT CHANGES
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

    setError("");
    setSuccess("");
  };

  // VALIDATE FORM
  const validateForm = () => {
    const newErrors = {};

    const firstName = formData.first_name.trim();
    const lastName = formData.last_name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const password = formData.password;
    const confirmPassword = formData.confirm_password;

    const nameRegex = /^[\p{L}][\p{L}\s'-]*$/u;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = phone.replace(/\D/g, "");

    if (!firstName) {
      newErrors.first_name = "First name is required.";
    } else if (firstName.length < 2) {
      newErrors.first_name =
        "First name must contain at least 2 characters.";
    } else if (firstName.length > 50 || !nameRegex.test(firstName)) {
      newErrors.first_name = "Enter a valid first name.";
    }

    if (!lastName) {
      newErrors.last_name = "Last name is required.";
    } else if (lastName.length < 2) {
      newErrors.last_name =
        "Last name must contain at least 2 characters.";
    } else if (lastName.length > 50 || !nameRegex.test(lastName)) {
      newErrors.last_name = "Enter a valid last name.";
    }

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (email.length > 254 || !emailRegex.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!phone) {
      newErrors.phone = "Phone number is required.";
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      newErrors.phone =
        "Enter a valid phone number containing 10–15 digits.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    } else if (password.length > 128) {
      newErrors.password =
        "Password cannot exceed 128 characters.";
    }

    if (!confirmPassword) {
      newErrors.confirm_password = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirm_password = "Passwords do not match.";
    }

    if (!["job_seeker", "recruiter"].includes(formData.role)) {
      newErrors.role = "Please select a valid account type.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // EXTRACT BACKEND ERROR
  const getBackendError = (err) => {
    const data = err?.response?.data;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data && typeof data === "object") {
      if (data.detail) {
        return String(data.detail);
      }

      if (data.message) {
        return String(data.message);
      }

      if (data.error) {
        return String(data.error);
      }

      const fieldNames = [
        "first_name",
        "last_name",
        "email",
        "phone",
        "password",
        "confirm_password",
        "role",
        "username",
        "non_field_errors",
      ];

      const messages = [];

      fieldNames.forEach((field) => {
        if (data[field]) {
          const value = data[field];

          messages.push(
            `${field.replaceAll("_", " ")}: ${
              Array.isArray(value) ? value.join(" ") : String(value)
            }`
          );
        }
      });

      if (messages.length) {
        return messages.join(" ");
      }
    }

    if (err?.response?.status === 400) {
      return "Registration details were rejected. Check the form and try again.";
    }

    if (err?.response?.status === 409) {
      return "An account with these details may already exist.";
    }

    if (err?.response?.status >= 500) {
      return "Server error. Check your Django backend terminal.";
    }

    if (!err?.response) {
      return "Cannot connect to the server. Check your backend connection.";
    }

    return err?.message || "Unable to create your account.";
  };

  // SUBMIT REGISTRATION
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const payload = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirm_password: formData.confirm_password,
        role: formData.role,
      };

      // Uses the existing API function in ../../api/auth
      await registerUser(payload);

      setSuccess(
        "Account created successfully. Redirecting to login..."
      );

      // Clear password fields after successful registration
      setFormData((previous) => ({
        ...previous,
        password: "",
        confirm_password: "",
      }));

      window.setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (err) {
      console.error("Registration error:", err);

      setError(getBackendError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .reg-page {
          min-height: 100vh;
          width: 100%;
          padding: 32px 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f5f5f5;
          color: #111;
          font-family: Inter, -apple-system, BlinkMacSystemFont,
            "Segoe UI", Arial, sans-serif;
        }

        .reg-card {
          width: 100%;
          max-width: 1100px;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.07);
        }

        /* LEFT PANEL */

        .reg-sidebar {
          padding: 48px 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #111;
          color: #fff;
        }

        .reg-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 48px;
        }

        .reg-brand-icon {
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #fff;
          color: #111;
          border-radius: 10px;
        }

        .reg-brand-name {
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.4px;
        }

        .reg-brand-caption {
          margin-top: 4px;
          color: #aaa;
          font-size: 10px;
          letter-spacing: 0.8px;
        }

        .reg-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
          padding: 8px 12px;
          margin-bottom: 22px;
          border: 1px solid #444;
          border-radius: 30px;
          color: #ddd;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }

        .reg-sidebar h2 {
          margin: 0 0 18px;
          max-width: 390px;
          font-size: clamp(30px, 3.4vw, 40px);
          line-height: 1.15;
          letter-spacing: -1.4px;
          font-weight: 800;
        }

        .reg-sidebar h2 span {
          color: #999;
        }

        .reg-sidebar-description {
          max-width: 380px;
          margin: 0;
          color: #bdbdbd;
          font-size: 13px;
          line-height: 1.9;
        }

        .reg-benefits {
          display: grid;
          gap: 18px;
          margin-top: 34px;
        }

        .reg-benefit {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #e5e5e5;
          font-size: 12px;
        }

        .reg-benefit-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid #444;
          border-radius: 50%;
        }

        .reg-sidebar-footer {
          margin-top: 45px;
          color: #888;
          font-size: 10px;
          line-height: 1.8;
        }

        /* RIGHT PANEL */

        .reg-main {
          min-width: 0;
          padding: 42px 48px;
        }

        .reg-form-box {
          width: 100%;
          max-width: 500px;
          margin: 0 auto;
        }

        .reg-heading {
          margin-bottom: 24px;
        }

        .reg-heading h1 {
          margin: 0 0 9px;
          color: #111;
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .reg-heading p {
          margin: 0;
          color: #777;
          font-size: 12px;
          line-height: 1.8;
        }

        /* ALERTS */

        .reg-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          margin-bottom: 18px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .reg-alert svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .reg-alert-error {
          background: #f7f7f7;
          border-left: 3px solid #111;
          color: #222;
        }

        .reg-alert-success {
          background: #f7f7f7;
          border-left: 3px solid #555;
          color: #222;
        }

        /* FORM */

        .reg-name-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .reg-group {
          min-width: 0;
          margin-bottom: 17px;
        }

        .reg-label {
          display: block;
          margin-bottom: 8px;
          color: #222;
          font-size: 12px;
          font-weight: 700;
        }

        .reg-required {
          color: #555;
          margin-left: 3px;
        }

        .reg-input-wrap {
          position: relative;
        }

        .reg-input-icon {
          position: absolute;
          top: 50%;
          left: 13px;
          transform: translateY(-50%);
          color: #777;
          pointer-events: none;
        }

        .reg-input,
        .reg-select {
          width: 100%;
          height: 46px;
          padding: 0 40px;
          border: 1px solid #dedede;
          border-radius: 8px;
          background: #fff;
          color: #111;
          outline: none;
          font-family: inherit;
          font-size: 12px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .reg-input::placeholder {
          color: #aaa;
        }

        .reg-input:hover,
        .reg-select:hover {
          border-color: #aaa;
        }

        .reg-input:focus,
        .reg-select:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.06);
        }

        .reg-input:disabled,
        .reg-select:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .reg-input-invalid {
          border-color: #777;
        }

        .reg-select {
          padding: 0 12px;
          cursor: pointer;
        }

        .reg-password-toggle {
          position: absolute;
          top: 50%;
          right: 10px;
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

        .reg-password-toggle:hover {
          color: #111;
        }

        .reg-field-error {
          display: flex;
          align-items: flex-start;
          gap: 5px;
          margin-top: 6px;
          color: #333;
          font-size: 10px;
          line-height: 1.6;
        }

        .reg-field-error svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .reg-password-hint {
          margin-top: 6px;
          color: #888;
          font-size: 10px;
          line-height: 1.6;
        }

        /* SUBMIT */

        .reg-submit {
          width: 100%;
          min-height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-top: 5px;
          border: 1px solid #111;
          border-radius: 8px;
          background: #111;
          color: #fff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s, transform 0.2s;
        }

        .reg-submit:hover:not(:disabled) {
          background: #333;
          transform: translateY(-1px);
        }

        .reg-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .reg-spinner {
          animation: reg-spin 0.9s linear infinite;
        }

        @keyframes reg-spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* FOOTER */

        .reg-footer {
          margin-top: 22px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          color: #777;
          text-align: center;
          font-size: 12px;
          line-height: 1.8;
        }

        .reg-footer a {
          color: #111;
          font-weight: 800;
          text-decoration: none;
        }

        .reg-footer a:hover,
        .reg-back-home:hover {
          text-decoration: underline;
        }

        .reg-back-home {
          display: block;
          margin-top: 13px;
          color: #777;
          font-size: 11px;
          text-align: center;
          text-decoration: none;
        }

        .reg-security {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 20px;
          color: #888;
          font-size: 10px;
          line-height: 1.7;
          text-align: center;
        }

        @media (max-width: 900px) {
          .reg-card {
            max-width: 560px;
            grid-template-columns: 1fr;
          }

          .reg-sidebar {
            padding: 32px;
          }

          .reg-brand {
            margin-bottom: 28px;
          }

          .reg-sidebar h2 {
            font-size: 32px;
          }

          .reg-benefits {
            grid-template-columns: 1fr;
            gap: 12px;
            margin-top: 24px;
          }

          .reg-sidebar-footer {
            display: none;
          }

          .reg-main {
            padding: 36px 32px;
          }
        }

        @media (max-width: 520px) {
          .reg-page {
            padding: 0;
            align-items: stretch;
          }

          .reg-card {
            min-height: 100vh;
            border: none;
            border-radius: 0;
            box-shadow: none;
          }

          .reg-sidebar {
            padding: 25px 22px;
          }

          .reg-brand {
            margin-bottom: 24px;
          }

          .reg-sidebar h2 {
            font-size: 28px;
          }

          .reg-sidebar-description {
            font-size: 12px;
          }

          .reg-benefits {
            display: none;
          }

          .reg-main {
            padding: 30px 22px;
          }

          .reg-heading h1 {
            font-size: 26px;
          }

          .reg-name-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .reg-spinner {
            animation: none;
          }

          .reg-input,
          .reg-select,
          .reg-submit {
            transition: none;
          }
        }
      `}</style>

      <main className="reg-page">
        <div className="reg-card">

          {/* LEFT INFORMATION PANEL */}

          <aside className="reg-sidebar">
            <div className="reg-brand">
              <div className="reg-brand-icon">
                <BriefcaseBusiness size={23} />
              </div>

              <div>
                <div className="reg-brand-name">
                  AI Resume Portal
                </div>

                <div className="reg-brand-caption">
                  INTELLIGENT RECRUITMENT
                </div>
              </div>
            </div>

            <div>
              <div className="reg-badge">
                <ShieldCheck size={14} />
                Build your future
              </div>

              <h2>
                Start your
                <br />
                professional
                <br />
                <span>journey today.</span>
              </h2>

              <p className="reg-sidebar-description">
                Create your account to discover opportunities,
                manage applications and experience smarter
                recruitment with AI-powered tools.
              </p>

              <div className="reg-benefits">
                <div className="reg-benefit">
                  <span className="reg-benefit-icon">
                    <CheckCircle2 size={16} />
                  </span>
                  Smart resume analysis
                </div>

                <div className="reg-benefit">
                  <span className="reg-benefit-icon">
                    <CheckCircle2 size={16} />
                  </span>
                  Relevant job opportunities
                </div>

                <div className="reg-benefit">
                  <span className="reg-benefit-icon">
                    <CheckCircle2 size={16} />
                  </span>
                  Simple application tracking
                </div>
              </div>
            </div>

            <div className="reg-sidebar-footer">
              AI-Powered Resume Screening & Job Portal
              <br />
              Professional recruitment platform
            </div>
          </aside>

          {/* REGISTRATION FORM */}

          <section className="reg-main">
            <div className="reg-form-box">

              <header className="reg-heading">
                <h1>Create your account</h1>
                <p>
                  Fill in your details to get started.
                  All fields are required.
                </p>
              </header>

              {/* ERROR MESSAGE */}

              {error && (
                <div
                  className="reg-alert reg-alert-error"
                  role="alert"
                  aria-live="assertive"
                >
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </div>
              )}

              {/* SUCCESS MESSAGE */}

              {success && (
                <div
                  className="reg-alert reg-alert-success"
                  role="status"
                  aria-live="polite"
                >
                  <CheckCircle2 size={17} />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>

                {/* FIRST NAME AND LAST NAME */}

                <div className="reg-name-grid">
                  <div className="reg-group">
                    <label
                      className="reg-label"
                      htmlFor="register-first-name"
                    >
                      First Name
                      <span className="reg-required">*</span>
                    </label>

                    <div className="reg-input-wrap">
                      <UserRound
                        className="reg-input-icon"
                        size={16}
                      />

                      <input
                        id="register-first-name"
                        className={`reg-input ${
                          errors.first_name ? "reg-input-invalid" : ""
                        }`}
                        type="text"
                        name="first_name"
                        placeholder="First name"
                        autoComplete="given-name"
                        value={formData.first_name}
                        onChange={handleChange}
                        maxLength={50}
                        disabled={loading}
                        aria-invalid={Boolean(errors.first_name)}
                      />
                    </div>

                    {errors.first_name && (
                      <div className="reg-field-error">
                        <AlertCircle size={12} />
                        {errors.first_name}
                      </div>
                    )}
                  </div>

                  <div className="reg-group">
                    <label
                      className="reg-label"
                      htmlFor="register-last-name"
                    >
                      Last Name
                      <span className="reg-required">*</span>
                    </label>

                    <div className="reg-input-wrap">
                      <UserRound
                        className="reg-input-icon"
                        size={16}
                      />

                      <input
                        id="register-last-name"
                        className={`reg-input ${
                          errors.last_name ? "reg-input-invalid" : ""
                        }`}
                        type="text"
                        name="last_name"
                        placeholder="Last name"
                        autoComplete="family-name"
                        value={formData.last_name}
                        onChange={handleChange}
                        maxLength={50}
                        disabled={loading}
                        aria-invalid={Boolean(errors.last_name)}
                      />
                    </div>

                    {errors.last_name && (
                      <div className="reg-field-error">
                        <AlertCircle size={12} />
                        {errors.last_name}
                      </div>
                    )}
                  </div>
                </div>

                {/* EMAIL */}

                <div className="reg-group">
                  <label
                    className="reg-label"
                    htmlFor="register-email"
                  >
                    Email Address
                    <span className="reg-required">*</span>
                  </label>

                  <div className="reg-input-wrap">
                    <Mail
                      className="reg-input-icon"
                      size={16}
                    />

                    <input
                      id="register-email"
                      className={`reg-input ${
                        errors.email ? "reg-input-invalid" : ""
                      }`}
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      maxLength={254}
                      disabled={loading}
                      aria-invalid={Boolean(errors.email)}
                    />
                  </div>

                  {errors.email && (
                    <div className="reg-field-error">
                      <AlertCircle size={12} />
                      {errors.email}
                    </div>
                  )}
                </div>

                {/* PHONE */}

                <div className="reg-group">
                  <label
                    className="reg-label"
                    htmlFor="register-phone"
                  >
                    Phone Number
                    <span className="reg-required">*</span>
                  </label>

                  <div className="reg-input-wrap">
                    <Phone
                      className="reg-input-icon"
                      size={16}
                    />

                    <input
                      id="register-phone"
                      className={`reg-input ${
                        errors.phone ? "reg-input-invalid" : ""
                      }`}
                      type="tel"
                      name="phone"
                      placeholder="Enter your phone number"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={20}
                      disabled={loading}
                      aria-invalid={Boolean(errors.phone)}
                    />
                  </div>

                  {errors.phone && (
                    <div className="reg-field-error">
                      <AlertCircle size={12} />
                      {errors.phone}
                    </div>
                  )}
                </div>

                {/* PASSWORD */}

                <div className="reg-group">
                  <label
                    className="reg-label"
                    htmlFor="register-password"
                  >
                    Password
                    <span className="reg-required">*</span>
                  </label>

                  <div className="reg-input-wrap">
                    <Lock
                      className="reg-input-icon"
                      size={16}
                    />

                    <input
                      id="register-password"
                      className={`reg-input ${
                        errors.password ? "reg-input-invalid" : ""
                      }`}
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={handleChange}
                      maxLength={128}
                      disabled={loading}
                      aria-invalid={Boolean(errors.password)}
                    />

                    <button
                      type="button"
                      className="reg-password-toggle"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      disabled={loading}
                    >
                      {showPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>

                  {errors.password ? (
                    <div className="reg-field-error">
                      <AlertCircle size={12} />
                      {errors.password}
                    </div>
                  ) : (
                    <div className="reg-password-hint">
                      Use at least 8 characters. Django's password
                      validators may require additional rules.
                    </div>
                  )}
                </div>

                {/* CONFIRM PASSWORD */}

                <div className="reg-group">
                  <label
                    className="reg-label"
                    htmlFor="register-confirm-password"
                  >
                    Confirm Password
                    <span className="reg-required">*</span>
                  </label>

                  <div className="reg-input-wrap">
                    <Lock
                      className="reg-input-icon"
                      size={16}
                    />

                    <input
                      id="register-confirm-password"
                      className={`reg-input ${
                        errors.confirm_password ? "reg-input-invalid" : ""
                      }`}
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      name="confirm_password"
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      value={formData.confirm_password}
                      onChange={handleChange}
                      maxLength={128}
                      disabled={loading}
                      aria-invalid={Boolean(errors.confirm_password)}
                    />

                    <button
                      type="button"
                      className="reg-password-toggle"
                      onClick={() =>
                        setShowConfirmPassword((previous) => !previous)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirmation password"
                          : "Show confirmation password"
                      }
                      disabled={loading}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>

                  {errors.confirm_password && (
                    <div className="reg-field-error">
                      <AlertCircle size={12} />
                      {errors.confirm_password}
                    </div>
                  )}
                </div>

                {/* ACCOUNT TYPE */}

                <div className="reg-group">
                  <label
                    className="reg-label"
                    htmlFor="register-role"
                  >
                    Account Type
                    <span className="reg-required">*</span>
                  </label>

                  <select
                    id="register-role"
                    className="reg-select"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={loading}
                    aria-invalid={Boolean(errors.role)}
                  >
                    <option value="job_seeker">Job Seeker</option>
                    <option value="recruiter">Recruiter</option>
                  </select>

                  {errors.role && (
                    <div className="reg-field-error">
                      <AlertCircle size={12} />
                      {errors.role}
                    </div>
                  )}
                </div>

                {/* SUBMIT */}

                <button
                  type="submit"
                  className="reg-submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="reg-spinner"
                      />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Create Account
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              {/* LOGIN LINK */}

              <div className="reg-footer">
                Already have an account?{" "}
                <Link to="/login">Sign In</Link>
              </div>

              <Link to="/" className="reg-back-home">
                ← Back to Home
              </Link>

              <div className="reg-security">
                <ShieldCheck size={14} />
                <span>
                  Your information is submitted to the configured
                  application server.
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}