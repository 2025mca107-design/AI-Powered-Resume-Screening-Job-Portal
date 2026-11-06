import React, { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Globe2,
  Lock,
  Mail,
  Moon,
  Save,
  ShieldCheck,
  Smartphone,
  UserRound,
  X,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const RecruiterSettings = () => {
  const [activeSection, setActiveSection] = useState("general");

  const [settings, setSettings] = useState({
    language: "English",
    timezone: "Asia/Kolkata",
    email_notifications: true,
    application_notifications: true,
    job_notifications: true,
    marketing_emails: false,
    browser_notifications: true,
    dark_mode: false,
    profile_visibility: true,
  });

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () => {
    return localStorage.getItem("access_token");
  };

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const getStoredSettings = () => {
    try {
      const stored = localStorage.getItem("recruiter_settings");

      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const storedSettings = getStoredSettings();

    if (storedSettings) {
      setSettings((previous) => ({
        ...previous,
        ...storedSettings,
      }));
    }

    loadSettings();
  }, []);

  const loadSettings = async () => {
    const endpoints = [
      "/api/recruiters/settings/",
      "/api/recruiter/settings/",
      "/api/users/settings/",
      "/api/settings/",
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) {
          continue;
        }

        const data = await response.json();

        const serverSettings =
          data?.settings && typeof data.settings === "object"
            ? data.settings
            : data?.data && typeof data.data === "object"
              ? data.data
              : data;

        if (serverSettings && typeof serverSettings === "object") {
          setSettings((previous) => ({
            ...previous,
            ...serverSettings,
          }));
        }

        break;
      } catch (err) {
        console.error(`Settings load failed for ${endpoint}:`, err);
      }
    }
  };

  const updateSetting = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const saveSettings = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      localStorage.setItem(
        "recruiter_settings",
        JSON.stringify(settings)
      );
    } catch {
      // Continue with API save.
    }

    const endpoints = [
      "/api/recruiters/settings/",
      "/api/recruiter/settings/",
      "/api/users/settings/",
      "/api/settings/",
    ];

    let saved = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify(settings),
        });

        if (response.ok) {
          saved = true;
          break;
        }
      } catch (err) {
        console.error(`Settings update failed for ${endpoint}:`, err);
      }
    }

    if (saved) {
      setMessage("Settings saved successfully.");
    } else {
      setMessage(
        "Settings saved on this device. The server settings endpoint is not available."
      );
    }

    setLoading(false);

    setTimeout(() => {
      setMessage("");
    }, 3500);
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const changePassword = async () => {
    setMessage("");
    setError("");

    if (!passwords.current_password) {
      setError("Please enter your current password.");
      return;
    }

    if (!passwords.new_password) {
      setError("Please enter a new password.");
      return;
    }

    if (passwords.new_password.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.new_password !== passwords.confirm_password) {
      setError("New password and confirmation password do not match.");
      return;
    }

    setPasswordLoading(true);

    const payload = {
      current_password: passwords.current_password,
      old_password: passwords.current_password,
      new_password: passwords.new_password,
      confirm_password: passwords.confirm_password,
    };

    const endpoints = [
      "/api/auth/change-password/",
      "/api/recruiters/change-password/",
      "/api/recruiter/change-password/",
      "/api/users/change-password/",
    ];

    let changed = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          continue;
        }

        changed = true;
        break;
      } catch (err) {
        console.error(
          `Password update failed for ${endpoint}:`,
          err
        );
      }
    }

    if (!changed) {
      setError(
        "Password could not be changed. Please check your current password and make sure the authentication API is available."
      );
      setPasswordLoading(false);
      return;
    }

    setPasswords({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });

    setMessage("Password changed successfully.");
    setPasswordLoading(false);

    setTimeout(() => {
      setMessage("");
    }, 3500);
  };

  const renderGeneralSettings = () => (
    <div className="settings-content">
      <div className="settings-section-heading">
        <div>
          <h2>General Settings</h2>
          <p>Manage your language and regional preferences.</p>
        </div>

        <div className="heading-icon">
          <Globe2 size={19} />
        </div>
      </div>

      <div className="settings-form">
        <div className="form-row">
          <div className="form-field">
            <label>Language</label>

            <select
              value={settings.language}
              onChange={(e) =>
                updateSetting("language", e.target.value)
              }
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Gujarati">Gujarati</option>
            </select>

            <span className="field-help">
              Select the language used throughout the portal.
            </span>
          </div>

          <div className="form-field">
            <label>Time Zone</label>

            <select
              value={settings.timezone}
              onChange={(e) =>
                updateSetting("timezone", e.target.value)
              }
            >
              <option value="Asia/Kolkata">
                India Standard Time (IST)
              </option>
              <option value="Asia/Dubai">
                Gulf Standard Time (GST)
              </option>
              <option value="Europe/London">
                Greenwich Mean Time (GMT)
              </option>
              <option value="America/New_York">
                Eastern Time (ET)
              </option>
              <option value="America/Los_Angeles">
                Pacific Time (PT)
              </option>
            </select>

            <span className="field-help">
              Used when displaying dates and scheduled activities.
            </span>
          </div>
        </div>
      </div>

      <div className="preference-divider"></div>

      <div className="subsection-heading">
        <h3>Display Preferences</h3>
        <p>Choose how the recruiter portal behaves on your device.</p>
      </div>

      <SettingToggle
        icon={<Moon size={18} />}
        title="Dark Mode"
        description="Use a darker interface throughout the portal."
        checked={settings.dark_mode}
        onChange={(value) => updateSetting("dark_mode", value)}
      />

      <SettingToggle
        icon={<UserRound size={18} />}
        title="Profile Visibility"
        description="Allow your recruiter profile information to be visible where applicable."
        checked={settings.profile_visibility}
        onChange={(value) =>
          updateSetting("profile_visibility", value)
        }
      />
    </div>
  );

  const renderNotifications = () => (
    <div className="settings-content">
      <div className="settings-section-heading">
        <div>
          <h2>Notifications</h2>
          <p>Control which notifications you want to receive.</p>
        </div>

        <div className="heading-icon">
          <Bell size={19} />
        </div>
      </div>

      <div className="notification-group">
        <h3>Email Notifications</h3>

        <SettingToggle
          icon={<Mail size={18} />}
          title="Email Notifications"
          description="Receive important account and recruiter updates by email."
          checked={settings.email_notifications}
          onChange={(value) =>
            updateSetting("email_notifications", value)
          }
        />

        <SettingToggle
          icon={<UserRound size={18} />}
          title="New Application Alerts"
          description="Get notified when candidates apply for your job postings."
          checked={settings.application_notifications}
          onChange={(value) =>
            updateSetting("application_notifications", value)
          }
        />

        <SettingToggle
          icon={<CheckCircle2 size={18} />}
          title="Job Posting Updates"
          description="Receive updates related to your posted jobs."
          checked={settings.job_notifications}
          onChange={(value) =>
            updateSetting("job_notifications", value)
          }
        />

        <SettingToggle
          icon={<Mail size={18} />}
          title="Marketing Emails"
          description="Receive product announcements, tips and optional promotional emails."
          checked={settings.marketing_emails}
          onChange={(value) =>
            updateSetting("marketing_emails", value)
          }
        />
      </div>

      <div className="preference-divider"></div>

      <div className="notification-group">
        <h3>Browser Notifications</h3>

        <SettingToggle
          icon={<Bell size={18} />}
          title="Browser Notifications"
          description="Allow the portal to show notifications in your browser."
          checked={settings.browser_notifications}
          onChange={(value) =>
            updateSetting("browser_notifications", value)
          }
        />
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="settings-content">
      <div className="settings-section-heading">
        <div>
          <h2>Security</h2>
          <p>Keep your recruiter account secure.</p>
        </div>

        <div className="heading-icon">
          <ShieldCheck size={19} />
        </div>
      </div>

      <div className="security-notice">
        <div className="notice-icon">
          <ShieldCheck size={19} />
        </div>

        <div>
          <strong>Protect your account</strong>
          <p>
            Use a strong password that you do not reuse on other
            websites.
          </p>
        </div>
      </div>

      <div className="password-section">
        <div className="subsection-heading">
          <h3>Change Password</h3>
          <p>Update your account password regularly.</p>
        </div>

        <div className="password-form">
          <div className="form-field">
            <label>Current Password</label>

            <div className="password-input">
              <Lock size={17} />

              <input
                type="password"
                name="current_password"
                value={passwords.current_password}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>New Password</label>

              <div className="password-input">
                <Lock size={17} />

                <input
                  type="password"
                  name="new_password"
                  value={passwords.new_password}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Confirm New Password</label>

              <div className="password-input">
                <Lock size={17} />

                <input
                  type="password"
                  name="confirm_password"
                  value={passwords.confirm_password}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                />
              </div>
            </div>
          </div>

          <div className="password-rules">
            <span>Password requirements:</span>

            <div className="rule">
              <Check size={14} />
              At least 8 characters
            </div>

            <div className="rule">
              <Check size={14} />
              Use a combination of letters and numbers
            </div>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={changePassword}
            disabled={passwordLoading}
          >
            <Lock size={16} />

            {passwordLoading
              ? "Updating..."
              : "Update Password"}
          </button>
        </div>
      </div>

      <div className="preference-divider"></div>

      <div className="security-item">
        <div className="security-item-icon">
          <Smartphone size={18} />
        </div>

        <div className="security-item-content">
          <h3>Active Sessions</h3>
          <p>
            Your current browser session is active. Sign out from
            your account when using a shared computer.
          </p>
        </div>

        <span className="active-badge">Current</span>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="settings-content">
      <div className="settings-section-heading">
        <div>
          <h2>Privacy</h2>
          <p>Manage how your information is used across the portal.</p>
        </div>

        <div className="heading-icon">
          <ShieldCheck size={19} />
        </div>
      </div>

      <div className="privacy-list">
        <PrivacyItem
          title="Recruiter Profile"
          description="Your recruiter profile may be used to identify your account when managing jobs and applications."
        />

        <PrivacyItem
          title="Company Information"
          description="Company details are displayed with relevant job postings and recruiter activities."
        />

        <PrivacyItem
          title="Application Data"
          description="Candidate application information is available to authorized recruiters for recruitment activities."
        />
      </div>

      <div className="privacy-note">
        <ShieldCheck size={18} />

        <p>
          Keep your account credentials private and do not share
          your access token or password with anyone.
        </p>
      </div>
    </div>
  );

  const menuItems = [
    {
      id: "general",
      label: "General",
      description: "Language and preferences",
      icon: <Globe2 size={18} />,
    },
    {
      id: "notifications",
      label: "Notifications",
      description: "Email and browser alerts",
      icon: <Bell size={18} />,
    },
    {
      id: "security",
      label: "Security",
      description: "Password and account security",
      icon: <ShieldCheck size={18} />,
    },
    {
      id: "privacy",
      label: "Privacy",
      description: "Data and visibility",
      icon: <Lock size={18} />,
    },
  ];

  return (
    <div className="recruiter-settings-page">
      <style>{styles}</style>

      <div className="settings-container">
        {/* Header */}
        <div className="page-header">
          <div>
            <div className="breadcrumb">
              <span>Recruiter</span>
              <span className="separator">/</span>
              <span>Settings</span>
            </div>

            <h1>Settings</h1>

            <p>
              Manage your account preferences, notifications and
              security settings.
            </p>
          </div>

          {activeSection !== "security" && (
            <button
              type="button"
              className="primary-button"
              onClick={saveSettings}
              disabled={loading}
            >
              <Save size={16} />

              {loading ? "Saving..." : "Save Changes"}
            </button>
          )}
        </div>

        {/* Messages */}
        {message && (
          <div className="success-message">
            <CheckCircle2 size={18} />
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Close message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="error-message">
            <X size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Close error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Settings Layout */}
        <div className="settings-layout">
          {/* Sidebar */}
          <aside className="settings-sidebar card">
            <div className="sidebar-heading">
              <h3>Account Settings</h3>
              <p>Manage your preferences</p>
            </div>

            <nav className="settings-nav">
              {menuItems.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`settings-nav-item ${
                    activeSection === item.id ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMessage("");
                    setError("");
                  }}
                >
                  <div className="nav-icon">{item.icon}</div>

                  <div className="nav-text">
                    <strong>{item.label}</strong>
                    <span>{item.description}</span>
                  </div>

                  <ChevronRight size={16} />
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <main className="settings-main card">
            {activeSection === "general" &&
              renderGeneralSettings()}

            {activeSection === "notifications" &&
              renderNotifications()}

            {activeSection === "security" &&
              renderSecurity()}

            {activeSection === "privacy" &&
              renderPrivacy()}
          </main>
        </div>
      </div>
    </div>
  );
};

const SettingToggle = ({
  icon,
  title,
  description,
  checked,
  onChange,
}) => {
  return (
    <div className="setting-toggle">
      <div className="toggle-left">
        <div className="toggle-icon">{icon}</div>

        <div className="toggle-content">
          <h4>{title}</h4>
          <p>{description}</p>
        </div>
      </div>

      <button
        type="button"
        className={`toggle ${checked ? "checked" : ""}`}
        onClick={() => onChange(!checked)}
        aria-label={`Toggle ${title}`}
        aria-pressed={checked}
      >
        <span className="toggle-knob"></span>
      </button>
    </div>
  );
};

const PrivacyItem = ({ title, description }) => {
  return (
    <div className="privacy-item">
      <div className="privacy-item-icon">
        <ShieldCheck size={18} />
      </div>

      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
};

const styles = `
  * {
    box-sizing: border-box;
  }

  .recruiter-settings-page {
    min-height: 100vh;
    background: #f6f7f9;
    color: #111827;
    font-family:
      Inter,
      ui-sans-serif,
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;
  }

  .settings-container {
    width: 100%;
    max-width: 1450px;
    margin: 0 auto;
    padding: 30px;
  }

  .card {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
  }

  .page-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 24px;
  }

  .breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
    color: #9ca3af;
    font-size: 13px;
    font-weight: 500;
  }

  .separator {
    color: #d1d5db;
  }

  .page-header h1 {
    margin: 0;
    color: #111827;
    font-size: 29px;
    line-height: 1.2;
    font-weight: 750;
    letter-spacing: -0.5px;
  }

  .page-header p {
    margin: 8px 0 0;
    color: #6b7280;
    font-size: 14px;
    line-height: 1.5;
  }

  button {
    font-family: inherit;
  }

  .primary-button {
    min-height: 42px;
    padding: 0 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid #111827;
    border-radius: 8px;
    background: #111827;
    color: #ffffff;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition:
      background 0.2s ease,
      transform 0.2s ease;
  }

  .primary-button:hover:not(:disabled) {
    background: #000000;
    transform: translateY(-1px);
  }

  .primary-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .success-message,
  .error-message {
    min-height: 46px;
    margin-bottom: 18px;
    padding: 11px 14px;
    display: flex;
    align-items: center;
    gap: 9px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
  }

  .success-message {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #166534;
  }

  .error-message {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #991b1b;
  }

  .success-message span,
  .error-message span {
    flex: 1;
  }

  .success-message button,
  .error-message button {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .success-message button:hover,
  .error-message button:hover {
    background: rgba(0, 0, 0, 0.04);
  }

  .settings-layout {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 20px;
    align-items: start;
  }

  .settings-sidebar {
    padding: 18px;
  }

  .sidebar-heading {
    padding: 4px 6px 17px;
    border-bottom: 1px solid #f0f1f3;
  }

  .sidebar-heading h3 {
    margin: 0;
    color: #111827;
    font-size: 15px;
    font-weight: 720;
  }

  .sidebar-heading p {
    margin: 5px 0 0;
    color: #9ca3af;
    font-size: 12px;
  }

  .settings-nav {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-top: 12px;
  }

  .settings-nav-item {
    width: 100%;
    min-height: 62px;
    padding: 9px 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: #6b7280;
    text-align: left;
    cursor: pointer;
    transition:
      background 0.2s ease,
      color 0.2s ease,
      border-color 0.2s ease;
  }

  .settings-nav-item:hover {
    background: #f9fafb;
    color: #374151;
  }

  .settings-nav-item.active {
    background: #111827;
    border-color: #111827;
    color: #ffffff;
  }

  .nav-icon {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: #f3f4f6;
    color: #6b7280;
  }

  .settings-nav-item.active .nav-icon {
    background: #ffffff;
    color: #111827;
  }

  .nav-text {
    flex: 1;
    min-width: 0;
  }

  .nav-text strong {
    display: block;
    margin-bottom: 3px;
    color: inherit;
    font-size: 13px;
    font-weight: 680;
  }

  .nav-text span {
    display: block;
    color: #9ca3af;
    font-size: 11px;
    line-height: 1.35;
  }

  .settings-nav-item.active .nav-text span {
    color: #d1d5db;
  }

  .settings-main {
    min-width: 0;
    overflow: hidden;
  }

  .settings-content {
    padding: 26px;
  }

  .settings-section-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #f0f1f3;
  }

  .settings-section-heading h2 {
    margin: 0;
    color: #111827;
    font-size: 18px;
    font-weight: 730;
  }

  .settings-section-heading p {
    margin: 6px 0 0;
    color: #9ca3af;
    font-size: 13px;
    line-height: 1.5;
  }

  .heading-icon {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #f3f4f6;
    color: #374151;
  }

  .settings-form {
    padding-top: 23px;
  }

  .form-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .form-field {
    min-width: 0;
  }

  .form-field label {
    display: block;
    margin-bottom: 7px;
    color: #374151;
    font-size: 12px;
    font-weight: 650;
  }

  .form-field input,
  .form-field select {
    width: 100%;
    height: 42px;
    padding: 0 12px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    outline: none;
    background: #ffffff;
    color: #111827;
    font-family: inherit;
    font-size: 13px;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }

  .form-field input::placeholder {
    color: #9ca3af;
  }

  .form-field input:focus,
  .form-field select:focus {
    border-color: #6b7280;
    box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.06);
  }

  .field-help {
    display: block;
    margin-top: 6px;
    color: #9ca3af;
    font-size: 11px;
    line-height: 1.45;
  }

  .preference-divider {
    height: 1px;
    margin: 26px 0;
    background: #f0f1f3;
  }

  .subsection-heading {
    margin-bottom: 16px;
  }

  .subsection-heading h3 {
    margin: 0;
    color: #374151;
    font-size: 14px;
    font-weight: 700;
  }

  .subsection-heading p {
    margin: 5px 0 0;
    color: #9ca3af;
    font-size: 12px;
  }

  .setting-toggle {
    min-height: 76px;
    padding: 14px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    border-bottom: 1px solid #f3f4f6;
  }

  .setting-toggle:last-child {
    border-bottom: 0;
  }

  .toggle-left {
    min-width: 0;
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .toggle-icon {
    width: 35px;
    height: 35px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    color: #6b7280;
  }

  .toggle-content {
    min-width: 0;
  }

  .toggle-content h4 {
    margin: 0;
    color: #374151;
    font-size: 13px;
    font-weight: 680;
  }

  .toggle-content p {
    max-width: 650px;
    margin: 4px 0 0;
    color: #9ca3af;
    font-size: 12px;
    line-height: 1.55;
  }

  .toggle {
    position: relative;
    width: 43px;
    height: 24px;
    flex-shrink: 0;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: #d1d5db;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .toggle.checked {
    background: #111827;
  }

  .toggle-knob {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    transition: transform 0.2s ease;
  }

  .toggle.checked .toggle-knob {
    transform: translateX(19px);
  }

  .notification-group {
    padding-top: 23px;
  }

  .notification-group h3 {
    margin: 0 0 5px;
    color: #374151;
    font-size: 14px;
    font-weight: 700;
  }

  .security-notice {
    margin-top: 22px;
    padding: 15px;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    border: 1px solid #e5e7eb;
    border-radius: 9px;
    background: #f9fafb;
  }

  .notice-icon {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    color: #374151;
  }

  .security-notice strong {
    display: block;
    color: #374151;
    font-size: 13px;
  }

  .security-notice p {
    margin: 4px 0 0;
    color: #6b7280;
    font-size: 12px;
    line-height: 1.5;
  }

  .password-section {
    padding-top: 25px;
  }

  .password-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .password-input {
    position: relative;
  }

  .password-input > svg {
    position: absolute;
    top: 50%;
    left: 12px;
    z-index: 1;
    color: #9ca3af;
    transform: translateY(-50%);
    pointer-events: none;
  }

  .password-input input {
    padding-left: 39px;
  }

  .password-rules {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    padding: 12px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #f9fafb;
    color: #6b7280;
    font-size: 11px;
  }

  .password-rules > span {
    color: #374151;
    font-weight: 650;
  }

  .rule {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .rule svg {
    color: #15803d;
  }

  .security-item {
    padding: 16px 0;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .security-item-icon {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    color: #6b7280;
  }

  .security-item-content {
    flex: 1;
    min-width: 0;
  }

  .security-item-content h3 {
    margin: 0;
    color: #374151;
    font-size: 13px;
    font-weight: 700;
  }

  .security-item-content p {
    margin: 4px 0 0;
    color: #9ca3af;
    font-size: 12px;
    line-height: 1.5;
  }

  .active-badge {
    padding: 6px 9px;
    border-radius: 999px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #166534;
    font-size: 11px;
    font-weight: 700;
  }

  .privacy-list {
    padding-top: 22px;
  }

  .privacy-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 17px 0;
    border-bottom: 1px solid #f0f1f3;
  }

  .privacy-item:last-child {
    border-bottom: 0;
  }

  .privacy-item-icon {
    width: 37px;
    height: 37px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    color: #6b7280;
  }

  .privacy-item h3 {
    margin: 0;
    color: #374151;
    font-size: 13px;
    font-weight: 700;
  }

  .privacy-item p {
    max-width: 700px;
    margin: 5px 0 0;
    color: #6b7280;
    font-size: 12px;
    line-height: 1.6;
  }

  .privacy-note {
    margin-top: 23px;
    padding: 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #f9fafb;
    color: #6b7280;
  }

  .privacy-note svg {
    flex-shrink: 0;
    color: #374151;
  }

  .privacy-note p {
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
  }

  @media (max-width: 1000px) {
    .settings-layout {
      grid-template-columns: 230px minmax(0, 1fr);
    }

    .settings-container {
      padding: 24px;
    }

    .settings-content {
      padding: 22px;
    }
  }

  @media (max-width: 800px) {
    .settings-layout {
      grid-template-columns: 1fr;
    }

    .settings-nav {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .settings-nav-item {
      min-height: 58px;
    }
  }

  @media (max-width: 650px) {
    .settings-container {
      padding: 18px;
    }

    .page-header {
      align-items: flex-start;
      flex-direction: column;
    }

    .page-header .primary-button {
      width: 100%;
    }

    .form-row {
      grid-template-columns: 1fr;
    }

    .settings-nav {
      grid-template-columns: 1fr;
    }

    .settings-content {
      padding: 19px;
    }
  }

  @media (max-width: 480px) {
    .settings-container {
      padding: 14px;
    }

    .page-header h1 {
      font-size: 24px;
    }

    .settings-section-heading {
      gap: 12px;
    }

    .heading-icon {
      width: 35px;
      height: 35px;
    }

    .setting-toggle {
      align-items: flex-start;
    }

    .toggle-left {
      gap: 9px;
    }

    .toggle-content p {
      font-size: 11px;
    }

    .security-item {
      align-items: flex-start;
    }

    .active-badge {
      margin-left: auto;
    }
  }
`;

export default RecruiterSettings;