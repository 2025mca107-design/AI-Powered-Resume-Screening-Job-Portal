import React, { useEffect, useState } from "react";
import {
  User,
  Lock,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Settings as SettingsIcon,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Settings = () => {
  const [user, setUser] = useState(null);

  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  });

  const [password, setPassword] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [notifications, setNotifications] = useState({
    new_users: true,
    new_jobs: true,
    new_applications: true,
    system_alerts: true,
  });

  const [security, setSecurity] = useState({
    login_alerts: true,
    session_security: true,
  });

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () =>
    localStorage.getItem("access_token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("token");

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    };
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);

        setUser(parsedUser);

        setProfile({
          first_name:
            parsedUser?.first_name || "",
          last_name:
            parsedUser?.last_name || "",
          email: parsedUser?.email || "",
          phone: parsedUser?.phone || "",
        });
      } catch (err) {
        console.error(
          "Unable to read stored user:",
          err
        );
      }
    }
  }, []);

  const updateProfile = async (event) => {
    event.preventDefault();

    setSavingProfile(true);
    setMessage("");
    setError("");

    const endpoints = [
      "/api/admin/profile/",
      "/api/job-seeker/profile/",
      "/api/profile/",
    ];

    let updated = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "PATCH",
            headers: getHeaders(),
            body: JSON.stringify(profile),
          }
        );

        if (response.ok) {
          const data = await response.json().catch(
            () => ({})
          );

          const updatedUser =
            data?.user ||
            data?.user_data ||
            data?.data ||
            {
              ...user,
              ...profile,
            };

          localStorage.setItem(
            "user",
            JSON.stringify(updatedUser)
          );

          setUser(updatedUser);

          setMessage(
            "Profile settings saved successfully."
          );

          updated = true;
          break;
        }
      } catch {
        continue;
      }
    }

    if (!updated) {
      /*
       * Keep the local profile updated even when
       * the backend profile endpoint is not available.
       */
      const localUser = {
        ...(user || {}),
        ...profile,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(localUser)
      );

      setUser(localUser);

      setMessage(
        "Profile saved locally. Backend profile API is not available."
      );
    }

    setSavingProfile(false);
  };

  const changePassword = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!password.current_password) {
      setError(
        "Please enter your current password."
      );
      return;
    }

    if (!password.new_password) {
      setError(
        "Please enter a new password."
      );
      return;
    }

    if (password.new_password.length < 6) {
      setError(
        "New password must contain at least 6 characters."
      );
      return;
    }

    if (
      password.new_password !==
      password.confirm_password
    ) {
      setError(
        "New password and confirmation password do not match."
      );
      return;
    }

    setSavingPassword(true);

    const endpoints = [
      "/api/auth/change-password/",
      "/api/admin/change-password/",
    ];

    let changed = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({
              current_password:
                password.current_password,
              new_password:
                password.new_password,
              confirm_password:
                password.confirm_password,
            }),
          }
        );

        if (response.ok) {
          changed = true;
          break;
        }
      } catch {
        continue;
      }
    }

    if (changed) {
      setMessage(
        "Password changed successfully."
      );

      setPassword({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } else {
      setError(
        "Unable to change password. Please check your current password and backend API."
      );
    }

    setSavingPassword(false);
  };

  const savePreferences = () => {
    localStorage.setItem(
      "admin_notification_preferences",
      JSON.stringify(notifications)
    );

    localStorage.setItem(
      "admin_security_preferences",
      JSON.stringify(security)
    );

    setMessage(
      "Preferences saved successfully."
    );
    setError("");
  };

  const resetPreferences = () => {
    const defaultNotifications = {
      new_users: true,
      new_jobs: true,
      new_applications: true,
      system_alerts: true,
    };

    const defaultSecurity = {
      login_alerts: true,
      session_security: true,
    };

    setNotifications(defaultNotifications);
    setSecurity(defaultSecurity);

    localStorage.setItem(
      "admin_notification_preferences",
      JSON.stringify(defaultNotifications)
    );

    localStorage.setItem(
      "admin_security_preferences",
      JSON.stringify(defaultSecurity)
    );

    setMessage(
      "Preferences restored to default."
    );
    setError("");
  };

  useEffect(() => {
    try {
      const savedNotifications =
        localStorage.getItem(
          "admin_notification_preferences"
        );

      const savedSecurity =
        localStorage.getItem(
          "admin_security_preferences"
        );

      if (savedNotifications) {
        setNotifications(
          JSON.parse(savedNotifications)
        );
      }

      if (savedSecurity) {
        setSecurity(
          JSON.parse(savedSecurity)
        );
      }
    } catch (err) {
      console.error(
        "Unable to load settings:",
        err
      );
    }
  }, []);

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .settings-page {
          min-height: 100%;
          padding: 28px;
          background: #f6f7f9;
          color: #111827;
        }

        .settings-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .settings-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .settings-header h1 {
          margin: 0 0 7px;
          color: #111827;
          font-size: 25px;
          font-weight: 700;
          letter-spacing: -0.4px;
        }

        .settings-header p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fff;
          color: #374151;
        }

        .message {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
          padding: 12px 14px;
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          background: #f0fdf4;
          color: #166534;
          font-size: 13px;
        }

        .error {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
          padding: 12px 14px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #991b1b;
          font-size: 13px;
        }

        .settings-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
        }

        .settings-card {
          border: 1px solid #e5e7eb;
          border-radius: 9px;
          background: #fff;
          box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 17px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .card-icon {
          width: 37px;
          height: 37px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #f3f4f6;
          color: #374151;
        }

        .card-header h2 {
          margin: 0 0 3px;
          color: #111827;
          font-size: 15px;
        }

        .card-header p {
          margin: 0;
          color: #9ca3af;
          font-size: 11px;
        }

        .card-body {
          padding: 20px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .form-group.full {
          grid-column: 1 / -1;
        }

        .form-group label {
          color: #374151;
          font-size: 12px;
          font-weight: 600;
        }

        .form-input {
          width: 100%;
          height: 42px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          outline: none;
          background: #fff;
          color: #111827;
          font-size: 13px;
        }

        .form-input:focus {
          border-color: #9ca3af;
          box-shadow: 0 0 0 3px rgba(107, 114, 128, 0.08);
        }

        .form-input:disabled {
          background: #f9fafb;
          color: #6b7280;
          cursor: not-allowed;
        }

        .password-wrapper {
          position: relative;
        }

        .password-wrapper .form-input {
          padding-right: 42px;
        }

        .password-toggle {
          position: absolute;
          top: 50%;
          right: 5px;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 5px;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          transform: translateY(-50%);
        }

        .password-toggle:hover {
          background: #f3f4f6;
        }

        .form-help {
          margin: 0;
          color: #9ca3af;
          font-size: 10px;
          line-height: 1.5;
        }

        .save-row {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 20px;
          padding-top: 17px;
          border-top: 1px solid #f0f1f3;
        }

        .primary-button,
        .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 38px;
          padding: 0 14px;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .primary-button {
          border: 1px solid #111827;
          background: #111827;
          color: #fff;
        }

        .primary-button:hover {
          background: #1f2937;
        }

        .primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .secondary-button {
          border: 1px solid #d1d5db;
          background: #fff;
          color: #374151;
        }

        .secondary-button:hover {
          background: #f9fafb;
        }

        .preference-list {
          display: flex;
          flex-direction: column;
        }

        .preference-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 15px 0;
          border-bottom: 1px solid #f0f1f3;
        }

        .preference-row:first-child {
          padding-top: 0;
        }

        .preference-row:last-child {
          padding-bottom: 0;
          border-bottom: 0;
        }

        .preference-info strong {
          display: block;
          margin-bottom: 4px;
          color: #374151;
          font-size: 13px;
          font-weight: 600;
        }

        .preference-info span {
          display: block;
          color: #9ca3af;
          font-size: 11px;
          line-height: 1.5;
        }

        .switch {
          position: relative;
          width: 42px;
          height: 23px;
          flex: 0 0 42px;
        }

        .switch input {
          width: 0;
          height: 0;
          opacity: 0;
        }

        .slider {
          position: absolute;
          inset: 0;
          border-radius: 99px;
          background: #d1d5db;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .slider::before {
          position: absolute;
          bottom: 3px;
          left: 3px;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          background: #fff;
          content: "";
          transition: 0.2s ease;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
        }

        .switch input:checked + .slider {
          background: #374151;
        }

        .switch input:checked + .slider::before {
          transform: translateX(19px);
        }

        .security-note {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-top: 18px;
          padding: 13px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: #f9fafb;
        }

        .security-note svg {
          flex: 0 0 auto;
          margin-top: 1px;
          color: #6b7280;
        }

        .security-note p {
          margin: 0;
          color: #6b7280;
          font-size: 11px;
          line-height: 1.6;
        }

        @media (max-width: 700px) {
          .settings-page {
            padding: 20px 15px;
          }

          .settings-header {
            align-items: flex-start;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-group.full {
            grid-column: auto;
          }
        }

        @media (max-width: 520px) {
          .settings-header {
            flex-direction: column;
          }

          .header-icon {
            display: none;
          }

          .card-body {
            padding: 16px;
          }

          .card-header {
            padding: 15px 16px;
          }

          .preference-row {
            align-items: flex-start;
          }

          .save-row {
            flex-direction: column;
          }

          .primary-button,
          .secondary-button {
            width: 100%;
          }
        }
      `}</style>

      <main className="settings-page">
        <div className="settings-container">

          <div className="settings-header">
            <div>
              <h1>Settings</h1>
              <p>
                Manage administrator profile, security,
                and platform preferences.
              </p>
            </div>

            <div className="header-icon">
              <SettingsIcon size={21} />
            </div>
          </div>

          {message && (
            <div className="message">
              <CheckCircle2 size={17} />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="settings-layout">

            {/* Profile */}
            <section className="settings-card">

              <div className="card-header">
                <div className="card-icon">
                  <User size={18} />
                </div>

                <div>
                  <h2>Administrator Profile</h2>
                  <p>
                    Update your administrator account
                    information.
                  </p>
                </div>
              </div>

              <form
                className="card-body"
                onSubmit={updateProfile}
              >
                <div className="form-grid">

                  <div className="form-group">
                    <label htmlFor="first_name">
                      First Name
                    </label>

                    <input
                      id="first_name"
                      className="form-input"
                      type="text"
                      value={profile.first_name}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          first_name:
                            event.target.value,
                        })
                      }
                      placeholder="Enter first name"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="last_name">
                      Last Name
                    </label>

                    <input
                      id="last_name"
                      className="form-input"
                      type="text"
                      value={profile.last_name}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          last_name:
                            event.target.value,
                        })
                      }
                      placeholder="Enter last name"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">
                      Email Address
                    </label>

                    <input
                      id="email"
                      className="form-input"
                      type="email"
                      value={profile.email}
                      disabled
                    />

                    <p className="form-help">
                      The email address is managed by
                      the authentication system.
                    </p>
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">
                      Phone Number
                    </label>

                    <input
                      id="phone"
                      className="form-input"
                      type="tel"
                      value={profile.phone}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          phone:
                            event.target.value,
                        })
                      }
                      placeholder="Enter phone number"
                    />
                  </div>

                </div>

                <div className="save-row">
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={savingProfile}
                  >
                    <Save size={14} />
                    {savingProfile
                      ? "Saving..."
                      : "Save Profile"}
                  </button>
                </div>
              </form>

            </section>

            {/* Password */}
            <section className="settings-card">

              <div className="card-header">
                <div className="card-icon">
                  <Lock size={18} />
                </div>

                <div>
                  <h2>Change Password</h2>
                  <p>
                    Keep your administrator account
                    secure.
                  </p>
                </div>
              </div>

              <form
                className="card-body"
                onSubmit={changePassword}
              >
                <div className="form-grid">

                  <div className="form-group full">
                    <label htmlFor="current_password">
                      Current Password
                    </label>

                    <div className="password-wrapper">
                      <input
                        id="current_password"
                        className="form-input"
                        type={
                          showCurrentPassword
                            ? "text"
                            : "password"
                        }
                        value={
                          password.current_password
                        }
                        onChange={(event) =>
                          setPassword({
                            ...password,
                            current_password:
                              event.target.value,
                          })
                        }
                        placeholder="Enter current password"
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                          setShowCurrentPassword(
                            !showCurrentPassword
                          )
                        }
                      >
                        {showCurrentPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="new_password">
                      New Password
                    </label>

                    <div className="password-wrapper">
                      <input
                        id="new_password"
                        className="form-input"
                        type={
                          showNewPassword
                            ? "text"
                            : "password"
                        }
                        value={
                          password.new_password
                        }
                        onChange={(event) =>
                          setPassword({
                            ...password,
                            new_password:
                              event.target.value,
                          })
                        }
                        placeholder="Enter new password"
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                          setShowNewPassword(
                            !showNewPassword
                          )
                        }
                      >
                        {showNewPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirm_password">
                      Confirm New Password
                    </label>

                    <div className="password-wrapper">
                      <input
                        id="confirm_password"
                        className="form-input"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        value={
                          password.confirm_password
                        }
                        onChange={(event) =>
                          setPassword({
                            ...password,
                            confirm_password:
                              event.target.value,
                          })
                        }
                        placeholder="Confirm new password"
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                </div>

                <div className="security-note">
                  <ShieldCheck size={16} />

                  <p>
                    Use a strong password with at least
                    6 characters. Avoid using easily
                    guessed personal information.
                  </p>
                </div>

                <div className="save-row">
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={savingPassword}
                  >
                    <Lock size={14} />
                    {savingPassword
                      ? "Updating..."
                      : "Change Password"}
                  </button>
                </div>
              </form>

            </section>

            {/* Notifications */}
            <section className="settings-card">

              <div className="card-header">
                <div className="card-icon">
                  <Bell size={18} />
                </div>

                <div>
                  <h2>Notification Preferences</h2>
                  <p>
                    Choose which platform events you
                    want to monitor.
                  </p>
                </div>
              </div>

              <div className="card-body">

                <div className="preference-list">

                  <div className="preference-row">
                    <div className="preference-info">
                      <strong>
                        New Users
                      </strong>

                      <span>
                        Receive alerts when a new user
                        registers.
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={
                          notifications.new_users
                        }
                        onChange={(event) =>
                          setNotifications({
                            ...notifications,
                            new_users:
                              event.target.checked,
                          })
                        }
                      />
                      <span className="slider" />
                    </label>
                  </div>

                  <div className="preference-row">
                    <div className="preference-info">
                      <strong>
                        New Jobs
                      </strong>

                      <span>
                        Receive alerts when recruiters
                        post jobs.
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={
                          notifications.new_jobs
                        }
                        onChange={(event) =>
                          setNotifications({
                            ...notifications,
                            new_jobs:
                              event.target.checked,
                          })
                        }
                      />
                      <span className="slider" />
                    </label>
                  </div>

                  <div className="preference-row">
                    <div className="preference-info">
                      <strong>
                        New Applications
                      </strong>

                      <span>
                        Receive alerts about candidate
                        applications.
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={
                          notifications.new_applications
                        }
                        onChange={(event) =>
                          setNotifications({
                            ...notifications,
                            new_applications:
                              event.target.checked,
                          })
                        }
                      />
                      <span className="slider" />
                    </label>
                  </div>

                  <div className="preference-row">
                    <div className="preference-info">
                      <strong>
                        System Alerts
                      </strong>

                      <span>
                        Receive important platform and
                        system alerts.
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={
                          notifications.system_alerts
                        }
                        onChange={(event) =>
                          setNotifications({
                            ...notifications,
                            system_alerts:
                              event.target.checked,
                          })
                        }
                      />
                      <span className="slider" />
                    </label>
                  </div>

                </div>

              </div>
            </section>

            {/* Security */}
            <section className="settings-card">

              <div className="card-header">
                <div className="card-icon">
                  <ShieldCheck size={18} />
                </div>

                <div>
                  <h2>Security Preferences</h2>
                  <p>
                    Configure additional administrator
                    security options.
                  </p>
                </div>
              </div>

              <div className="card-body">

                <div className="preference-list">

                  <div className="preference-row">
                    <div className="preference-info">
                      <strong>
                        Login Alerts
                      </strong>

                      <span>
                        Notify the administrator about
                        account login activity.
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={
                          security.login_alerts
                        }
                        onChange={(event) =>
                          setSecurity({
                            ...security,
                            login_alerts:
                              event.target.checked,
                          })
                        }
                      />

                      <span className="slider" />
                    </label>
                  </div>

                  <div className="preference-row">
                    <div className="preference-info">
                      <strong>
                        Session Security
                      </strong>

                      <span>
                        Keep authentication protection
                        enabled for administrator
                        sessions.
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={
                          security.session_security
                        }
                        onChange={(event) =>
                          setSecurity({
                            ...security,
                            session_security:
                              event.target.checked,
                          })
                        }
                      />

                      <span className="slider" />
                    </label>
                  </div>

                </div>

                <div className="save-row">

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={resetPreferences}
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>

                  <button
                    type="button"
                    className="primary-button"
                    onClick={savePreferences}
                  >
                    <Save size={14} />
                    Save Preferences
                  </button>

                </div>

              </div>

            </section>

          </div>
        </div>
      </main>
    </>
  );
};

export default Settings;