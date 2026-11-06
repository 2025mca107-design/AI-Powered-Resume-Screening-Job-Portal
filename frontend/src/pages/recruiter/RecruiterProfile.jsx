import React, { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const RecruiterProfile = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    designation: "",
    company_name: "",
    company_email: "",
    company_phone: "",
    company_website: "",
    industry: "",
    company_size: "",
    location: "",
    city: "",
    state: "",
    country: "",
    founded_year: "",
    bio: "",
  });

  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const normalizeObject = (data) => {
    if (!data || typeof data !== "object") {
      return {};
    }

    if (data.profile && typeof data.profile === "object") {
      return {
        ...data,
        ...data.profile,
      };
    }

    if (data.recruiter && typeof data.recruiter === "object") {
      return {
        ...data,
        ...data.recruiter,
      };
    }

    if (data.data && typeof data.data === "object" && !Array.isArray(data.data)) {
      return {
        ...data,
        ...data.data,
      };
    }

    return data;
  };

  const getValue = (source, keys, fallback = "") => {
    for (const key of keys) {
      if (
        source &&
        source[key] !== undefined &&
        source[key] !== null &&
        source[key] !== ""
      ) {
        return source[key];
      }
    }

    return fallback;
  };

  const buildProfile = (data, storedUser) => {
    const source = normalizeObject(data);
    const userSource = storedUser || {};

    return {
      first_name: getValue(
        source,
        ["first_name", "firstName"],
        getValue(userSource, ["first_name", "firstName"], "")
      ),

      last_name: getValue(
        source,
        ["last_name", "lastName"],
        getValue(userSource, ["last_name", "lastName"], "")
      ),

      email: getValue(
        source,
        ["email", "user_email"],
        getValue(userSource, ["email"], "")
      ),

      phone: getValue(
        source,
        ["phone", "mobile", "contact_number"],
        getValue(userSource, ["phone", "mobile"], "")
      ),

      designation: getValue(
        source,
        ["designation", "job_title", "position", "role"],
        ""
      ),

      company_name: getValue(
        source,
        [
          "company_name",
          "company",
          "companyName",
          "organization_name",
        ],
        ""
      ),

      company_email: getValue(
        source,
        ["company_email", "business_email"],
        ""
      ),

      company_phone: getValue(
        source,
        ["company_phone", "business_phone"],
        ""
      ),

      company_website: getValue(
        source,
        ["company_website", "website", "company_url"],
        ""
      ),

      industry: getValue(
        source,
        ["industry", "company_industry", "sector"],
        ""
      ),

      company_size: getValue(
        source,
        ["company_size", "employees", "employee_count", "size"],
        ""
      ),

      location: getValue(
        source,
        ["location", "address", "company_location"],
        ""
      ),

      city: getValue(source, ["city"], ""),

      state: getValue(source, ["state", "province"], ""),

      country: getValue(source, ["country"], ""),

      founded_year: getValue(
        source,
        ["founded_year", "year_founded", "established_year"],
        ""
      ),

      bio: getValue(
        source,
        ["bio", "about", "description", "company_description"],
        ""
      ),
    };
  };

  const fetchFirstSuccessful = async (endpoints) => {
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) {
          lastError = new Error(`${response.status} ${response.statusText}`);
          continue;
        }

        const data = await response.json();
        return {
          data,
          endpoint,
        };
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error("Unable to load recruiter profile.");
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    const storedUser = getStoredUser();
    setUser(storedUser);

    try {
      const result = await fetchFirstSuccessful([
        "/api/recruiters/profile/",
        "/api/recruiter/profile/",
        "/api/recruiters/me/",
        "/api/users/profile/",
        "/api/profile/",
      ]);

      const profileData = buildProfile(result.data, storedUser);

      setProfile(profileData);
    } catch (err) {
      console.error("Recruiter profile error:", err);

      if (storedUser) {
        setProfile(buildProfile({}, storedUser));
      } else {
        setError(
          "Unable to load your profile. Please make sure you are logged in."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const saveProfile = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      first_name: profile.first_name,
      last_name: profile.last_name,
      email: profile.email,
      phone: profile.phone,
      designation: profile.designation,
      company_name: profile.company_name,
      company_email: profile.company_email,
      company_phone: profile.company_phone,
      company_website: profile.company_website,
      industry: profile.industry,
      company_size: profile.company_size,
      location: profile.location,
      city: profile.city,
      state: profile.state,
      country: profile.country,
      founded_year: profile.founded_year,
      bio: profile.bio,
    };

    const endpoints = [
      "/api/recruiters/profile/",
      "/api/recruiter/profile/",
      "/api/recruiters/me/",
      "/api/profile/",
    ];

    let saved = false;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          continue;
        }

        let data = null;

        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (data) {
          const updatedProfile = buildProfile(data, user);
          setProfile((previous) => ({
            ...previous,
            ...updatedProfile,
          }));
        }

        saved = true;
        break;
      } catch (err) {
        console.error(`Profile update failed for ${endpoint}:`, err);
      }
    }

    if (!saved) {
      setError(
        "Profile could not be saved. Please check that the recruiter profile API is available."
      );
      setSaving(false);
      return;
    }

    try {
      const storedUser = getStoredUser();

      if (storedUser) {
        const updatedUser = {
          ...storedUser,
          first_name: profile.first_name,
          last_name: profile.last_name,
          email: profile.email,
          phone: profile.phone,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
    } catch {
      // Ignore localStorage update errors.
    }

    setSaving(false);
    setEditMode(false);
    setMessage("Profile updated successfully.");

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const cancelEdit = () => {
    setEditMode(false);
    setError("");
    setMessage("");
    loadProfile();
  };

  const getFullName = () => {
    const fullName = `${profile.first_name} ${profile.last_name}`.trim();

    if (fullName) {
      return fullName;
    }

    if (user?.username) {
      return user.username;
    }

    return "Recruiter";
  };

  const getInitials = () => {
    const name = getFullName();

    const parts = name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2);

    if (!parts.length) {
      return "R";
    }

    return parts
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const getLocation = () => {
    return [profile.city, profile.state, profile.country]
      .filter(Boolean)
      .join(", ");
  };

  const getCompanyLocation = () => {
    if (profile.location) {
      return profile.location;
    }

    return getLocation();
  };

  if (loading) {
    return (
      <div className="recruiter-profile-page">
        <style>{styles}</style>

        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <h3>Loading profile</h3>
          <p>Please wait while we load your recruiter information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="recruiter-profile-page">
      <style>{styles}</style>

      <div className="profile-container">
        {/* Page Header */}
        <div className="page-header">
          <div>
            <div className="breadcrumb">
              <span>Recruiter</span>
              <span className="breadcrumb-separator">/</span>
              <span>Profile</span>
            </div>

            <h1>My Profile</h1>

            <p>
              Manage your recruiter information and company details.
            </p>
          </div>

          <div className="header-actions">
            {!editMode ? (
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setEditMode(true);
                  setMessage("");
                  setError("");
                }}
              >
                <Edit3 size={17} />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  <X size={17} />
                  Cancel
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={saveProfile}
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Messages */}
        {message && (
          <div className="success-message">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="error-message">
            <X size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Profile Hero */}
        <section className="profile-hero card">
          <div className="profile-hero-left">
            <div className="profile-avatar">
              {getInitials()}
            </div>

            <div className="profile-identity">
              <h2>{getFullName()}</h2>

              <p className="profile-designation">
                {profile.designation || "Recruiter"}
              </p>

              <div className="identity-meta">
                {profile.company_name && (
                  <span>
                    <Building2 size={15} />
                    {profile.company_name}
                  </span>
                )}

                {getCompanyLocation() && (
                  <span>
                    <MapPin size={15} />
                    {getCompanyLocation()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="profile-status">
            <span className="status-dot"></span>
            Active Recruiter
          </div>
        </section>

        <div className="profile-layout">
          {/* Main Content */}
          <main className="profile-main">
            {/* Personal Information */}
            <section className="card section-card">
              <div className="section-header">
                <div>
                  <h3>Personal Information</h3>
                  <p>Your recruiter account details.</p>
                </div>

                <div className="section-icon">
                  <UserRound size={19} />
                </div>
              </div>

              {editMode ? (
                <div className="form-grid">
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={profile.first_name}
                      onChange={handleChange}
                      placeholder="Enter first name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={profile.last_name}
                      onChange={handleChange}
                      placeholder="Enter last name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-with-icon">
                      <Mail size={17} />
                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <div className="input-with-icon">
                      <Phone size={17} />
                      <input
                        type="tel"
                        name="phone"
                        value={profile.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>

                  <div className="form-group full-width">
                    <label>Designation</label>
                    <input
                      type="text"
                      name="designation"
                      value={profile.designation}
                      onChange={handleChange}
                      placeholder="e.g. HR Manager, Talent Acquisition Specialist"
                    />
                  </div>
                </div>
              ) : (
                <div className="details-grid">
                  <DetailItem
                    icon={<UserRound size={17} />}
                    label="Full Name"
                    value={getFullName()}
                  />

                  <DetailItem
                    icon={<Mail size={17} />}
                    label="Email Address"
                    value={profile.email}
                  />

                  <DetailItem
                    icon={<Phone size={17} />}
                    label="Phone Number"
                    value={profile.phone}
                  />

                  <DetailItem
                    icon={<ShieldCheck size={17} />}
                    label="Designation"
                    value={profile.designation}
                  />
                </div>
              )}
            </section>

            {/* Company Information */}
            <section className="card section-card">
              <div className="section-header">
                <div>
                  <h3>Company Information</h3>
                  <p>Information about the organization you represent.</p>
                </div>

                <div className="section-icon">
                  <Building2 size={19} />
                </div>
              </div>

              {editMode ? (
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Company Name</label>
                    <input
                      type="text"
                      name="company_name"
                      value={profile.company_name}
                      onChange={handleChange}
                      placeholder="Enter company name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Industry</label>
                    <input
                      type="text"
                      name="industry"
                      value={profile.industry}
                      onChange={handleChange}
                      placeholder="e.g. Information Technology"
                    />
                  </div>

                  <div className="form-group">
                    <label>Company Size</label>
                    <select
                      name="company_size"
                      value={profile.company_size}
                      onChange={handleChange}
                    >
                      <option value="">Select company size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-500">201-500 employees</option>
                      <option value="501-1000">501-1000 employees</option>
                      <option value="1000+">1000+ employees</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Founded Year</label>
                    <div className="input-with-icon">
                      <CalendarDays size={17} />
                      <input
                        type="number"
                        name="founded_year"
                        value={profile.founded_year}
                        onChange={handleChange}
                        placeholder="e.g. 2015"
                        min="1800"
                        max="2100"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Company Website</label>
                    <div className="input-with-icon">
                      <Globe2 size={17} />
                      <input
                        type="url"
                        name="company_website"
                        value={profile.company_website}
                        onChange={handleChange}
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Company Email</label>
                    <div className="input-with-icon">
                      <Mail size={17} />
                      <input
                        type="email"
                        name="company_email"
                        value={profile.company_email}
                        onChange={handleChange}
                        placeholder="company@example.com"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Company Phone</label>
                    <div className="input-with-icon">
                      <Phone size={17} />
                      <input
                        type="tel"
                        name="company_phone"
                        value={profile.company_phone}
                        onChange={handleChange}
                        placeholder="Enter company phone"
                      />
                    </div>
                  </div>

                  <div className="form-group full-width">
                    <label>Company Description</label>
                    <textarea
                      name="bio"
                      value={profile.bio}
                      onChange={handleChange}
                      placeholder="Write a short description about the company..."
                      rows="5"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="company-summary">
                    <div className="company-logo">
                      <Building2 size={28} />
                    </div>

                    <div>
                      <h4>{profile.company_name || "Company Name"}</h4>

                      <p>
                        {profile.industry ||
                          "Industry information not available"}
                      </p>
                    </div>
                  </div>

                  <div className="details-grid company-details">
                    <DetailItem
                      icon={<Building2 size={17} />}
                      label="Industry"
                      value={profile.industry}
                    />

                    <DetailItem
                      icon={<Users size={17} />}
                      label="Company Size"
                      value={profile.company_size}
                    />

                    <DetailItem
                      icon={<CalendarDays size={17} />}
                      label="Founded"
                      value={profile.founded_year}
                    />

                    <DetailItem
                      icon={<Globe2 size={17} />}
                      label="Website"
                      value={profile.company_website}
                      isLink
                    />

                    <DetailItem
                      icon={<Mail size={17} />}
                      label="Company Email"
                      value={profile.company_email}
                    />

                    <DetailItem
                      icon={<Phone size={17} />}
                      label="Company Phone"
                      value={profile.company_phone}
                    />
                  </div>

                  {profile.bio && (
                    <div className="description-box">
                      <h4>About Company</h4>
                      <p>{profile.bio}</p>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Location */}
            <section className="card section-card">
              <div className="section-header">
                <div>
                  <h3>Location</h3>
                  <p>Company location and address information.</p>
                </div>

                <div className="section-icon">
                  <MapPin size={19} />
                </div>
              </div>

              {editMode ? (
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Address / Location</label>
                    <input
                      type="text"
                      name="location"
                      value={profile.location}
                      onChange={handleChange}
                      placeholder="Enter company address"
                    />
                  </div>

                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={profile.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                    />
                  </div>

                  <div className="form-group">
                    <label>State</label>
                    <input
                      type="text"
                      name="state"
                      value={profile.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                    />
                  </div>

                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      name="country"
                      value={profile.country}
                      onChange={handleChange}
                      placeholder="Enter country"
                    />
                  </div>
                </div>
              ) : (
                <div className="location-card">
                  <div className="location-icon">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h4>{profile.location || "Location not provided"}</h4>

                    <p>
                      {getLocation() ||
                        "City, state and country information not available"}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </main>

          {/* Sidebar */}
          <aside className="profile-sidebar">
            {/* Profile Summary */}
            <section className="card sidebar-card">
              <div className="sidebar-title">
                <h3>Profile Summary</h3>
              </div>

              <div className="summary-profile">
                <div className="small-avatar">{getInitials()}</div>

                <div>
                  <strong>{getFullName()}</strong>
                  <span>
                    {profile.designation || "Recruiter"}
                  </span>
                </div>
              </div>

              <div className="summary-list">
                <SummaryRow
                  icon={<Mail size={16} />}
                  label="Email"
                  value={profile.email || "Not provided"}
                />

                <SummaryRow
                  icon={<Phone size={16} />}
                  label="Phone"
                  value={profile.phone || "Not provided"}
                />

                <SummaryRow
                  icon={<Building2 size={16} />}
                  label="Company"
                  value={profile.company_name || "Not provided"}
                />
              </div>
            </section>

            {/* Company Contact */}
            <section className="card sidebar-card">
              <div className="sidebar-title">
                <h3>Company Contact</h3>
              </div>

              <div className="contact-list">
                <ContactItem
                  icon={<Mail size={17} />}
                  label="Email"
                  value={profile.company_email}
                />

                <ContactItem
                  icon={<Phone size={17} />}
                  label="Phone"
                  value={profile.company_phone}
                />

                <ContactItem
                  icon={<Globe2 size={17} />}
                  label="Website"
                  value={profile.company_website}
                  isLink
                />
              </div>
            </section>

            {/* Account Status */}
            <section className="card sidebar-card status-card">
              <div className="account-status-icon">
                <CheckCircle2 size={22} />
              </div>

              <h3>Account Active</h3>

              <p>
                Your recruiter account is active and ready to manage
                job postings and applications.
              </p>

              <div className="status-line">
                <span className="status-indicator"></span>
                Account verified
              </div>
            </section>

            {/* Edit Hint */}
            {!editMode && (
              <button
                type="button"
                className="sidebar-edit-button"
                onClick={() => setEditMode(true)}
              >
                <Edit3 size={16} />
                Update Profile
              </button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

const DetailItem = ({
  icon,
  label,
  value,
  isLink = false,
}) => {
  const displayValue = value || "Not provided";

  return (
    <div className="detail-item">
      <div className="detail-icon">{icon}</div>

      <div className="detail-content">
        <span>{label}</span>

        {isLink && value ? (
          <a
            href={value.startsWith("http") ? value : `https://${value}`}
            target="_blank"
            rel="noreferrer"
          >
            {value}
          </a>
        ) : (
          <strong>{displayValue}</strong>
        )}
      </div>
    </div>
  );
};

const SummaryRow = ({ icon, label, value }) => {
  return (
    <div className="summary-row">
      <div className="summary-row-icon">{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
};

const ContactItem = ({
  icon,
  label,
  value,
  isLink = false,
}) => {
  if (!value) {
    return (
      <div className="contact-item">
        <div className="contact-icon">{icon}</div>

        <div>
          <span>{label}</span>
          <strong>Not provided</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-item">
      <div className="contact-icon">{icon}</div>

      <div>
        <span>{label}</span>

        {isLink ? (
          <a
            href={
              value.startsWith("http")
                ? value
                : `https://${value}`
            }
            target="_blank"
            rel="noreferrer"
          >
            {value}
          </a>
        ) : (
          <strong>{value}</strong>
        )}
      </div>
    </div>
  );
};

const styles = `
  * {
    box-sizing: border-box;
  }

  .recruiter-profile-page {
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

  .profile-container {
    width: 100%;
    max-width: 1500px;
    margin: 0 auto;
    padding: 30px;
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

  .breadcrumb-separator {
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
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  button {
    font-family: inherit;
  }

  .primary-button,
  .secondary-button {
    min-height: 42px;
    padding: 0 16px;
    border-radius: 8px;
    border: 1px solid transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 650;
    cursor: pointer;
    transition:
      background 0.2s ease,
      border-color 0.2s ease,
      transform 0.2s ease;
  }

  .primary-button {
    background: #111827;
    color: #ffffff;
    border-color: #111827;
  }

  .primary-button:hover:not(:disabled) {
    background: #000000;
    transform: translateY(-1px);
  }

  .secondary-button {
    background: #ffffff;
    color: #374151;
    border-color: #d1d5db;
  }

  .secondary-button:hover:not(:disabled) {
    background: #f9fafb;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .success-message,
  .error-message {
    min-height: 46px;
    margin-bottom: 18px;
    padding: 12px 15px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 600;
  }

  .success-message {
    color: #166534;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
  }

  .error-message {
    color: #991b1b;
    background: #fef2f2;
    border: 1px solid #fecaca;
  }

  .card {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
  }

  .profile-hero {
    min-height: 150px;
    padding: 26px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .profile-hero-left {
    display: flex;
    align-items: center;
    gap: 20px;
    min-width: 0;
  }

  .profile-avatar,
  .small-avatar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #111827;
    color: #ffffff;
    font-weight: 750;
  }

  .profile-avatar {
    width: 86px;
    height: 86px;
    border-radius: 12px;
    font-size: 26px;
    letter-spacing: 0.5px;
  }

  .profile-identity {
    min-width: 0;
  }

  .profile-identity h2 {
    margin: 0;
    color: #111827;
    font-size: 23px;
    font-weight: 750;
  }

  .profile-designation {
    margin: 5px 0 12px;
    color: #6b7280;
    font-size: 14px;
  }

  .identity-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
  }

  .identity-meta span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #6b7280;
    font-size: 13px;
  }

  .profile-status {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 11px;
    border-radius: 999px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #166534;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
  }

  .status-dot,
  .status-indicator {
    width: 7px;
    height: 7px;
    display: inline-block;
    border-radius: 50%;
    background: #16a34a;
  }

  .profile-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 20px;
    align-items: start;
  }

  .profile-main {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }

  .section-card {
    padding: 24px;
  }

  .section-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    padding-bottom: 20px;
    margin-bottom: 20px;
    border-bottom: 1px solid #f0f1f3;
  }

  .section-header h3 {
    margin: 0;
    color: #111827;
    font-size: 17px;
    font-weight: 720;
  }

  .section-header p {
    margin: 5px 0 0;
    color: #9ca3af;
    font-size: 13px;
  }

  .section-icon {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #f3f4f6;
    color: #374151;
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  .detail-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    min-width: 0;
  }

  .detail-icon {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    color: #6b7280;
  }

  .detail-content {
    min-width: 0;
  }

  .detail-content span {
    display: block;
    margin-bottom: 4px;
    color: #9ca3af;
    font-size: 12px;
    font-weight: 600;
  }

  .detail-content strong,
  .detail-content a {
    display: block;
    max-width: 100%;
    overflow-wrap: anywhere;
    color: #374151;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
  }

  .detail-content a {
    color: #111827;
  }

  .detail-content a:hover {
    text-decoration: underline;
  }

  .company-summary {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 15px;
    margin-bottom: 22px;
    border-radius: 9px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
  }

  .company-logo {
    width: 52px;
    height: 52px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    background: #111827;
    color: #ffffff;
  }

  .company-summary h4 {
    margin: 0 0 4px;
    color: #111827;
    font-size: 15px;
    font-weight: 700;
  }

  .company-summary p {
    margin: 0;
    color: #6b7280;
    font-size: 13px;
  }

  .company-details {
    margin-bottom: 22px;
  }

  .description-box {
    padding-top: 20px;
    border-top: 1px solid #f0f1f3;
  }

  .description-box h4 {
    margin: 0 0 8px;
    color: #374151;
    font-size: 14px;
    font-weight: 700;
  }

  .description-box p {
    margin: 0;
    color: #6b7280;
    font-size: 14px;
    line-height: 1.7;
  }

  .location-card {
    padding: 17px;
    display: flex;
    align-items: center;
    gap: 14px;
    border-radius: 9px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
  }

  .location-icon {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #111827;
    color: #ffffff;
  }

  .location-card h4 {
    margin: 0 0 5px;
    color: #374151;
    font-size: 14px;
    font-weight: 700;
  }

  .location-card p {
    margin: 0;
    color: #6b7280;
    font-size: 13px;
  }

  .profile-sidebar {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }

  .sidebar-card {
    padding: 20px;
  }

  .sidebar-title {
    padding-bottom: 14px;
    margin-bottom: 16px;
    border-bottom: 1px solid #f0f1f3;
  }

  .sidebar-title h3 {
    margin: 0;
    color: #111827;
    font-size: 15px;
    font-weight: 720;
  }

  .summary-profile {
    display: flex;
    align-items: center;
    gap: 11px;
    padding-bottom: 17px;
    border-bottom: 1px solid #f0f1f3;
  }

  .small-avatar {
    width: 43px;
    height: 43px;
    border-radius: 8px;
    font-size: 14px;
  }

  .summary-profile div:last-child {
    min-width: 0;
  }

  .summary-profile strong {
    display: block;
    overflow: hidden;
    color: #374151;
    font-size: 13px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .summary-profile span {
    display: block;
    margin-top: 3px;
    color: #9ca3af;
    font-size: 12px;
  }

  .summary-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-top: 17px;
  }

  .summary-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .summary-row-icon {
    width: 31px;
    height: 31px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    color: #6b7280;
  }

  .summary-row span,
  .contact-item span {
    display: block;
    margin-bottom: 3px;
    color: #9ca3af;
    font-size: 11px;
    font-weight: 600;
  }

  .summary-row strong,
  .contact-item strong,
  .contact-item a {
    display: block;
    max-width: 215px;
    overflow-wrap: anywhere;
    color: #374151;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.45;
    text-decoration: none;
  }

  .contact-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  .contact-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .contact-icon {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    color: #6b7280;
  }

  .contact-item a:hover {
    color: #111827;
    text-decoration: underline;
  }

  .status-card {
    text-align: left;
  }

  .account-status-icon {
    width: 42px;
    height: 42px;
    margin-bottom: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #15803d;
  }

  .status-card h3 {
    margin: 0;
    color: #111827;
    font-size: 15px;
    font-weight: 720;
  }

  .status-card p {
    margin: 7px 0 14px;
    color: #6b7280;
    font-size: 12px;
    line-height: 1.6;
  }

  .status-line {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #166534;
    font-size: 12px;
    font-weight: 650;
  }

  .sidebar-edit-button {
    min-height: 42px;
    width: 100%;
    padding: 0 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #ffffff;
    color: #374151;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .sidebar-edit-button:hover {
    background: #f9fafb;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .form-group {
    min-width: 0;
  }

  .form-group.full-width {
    grid-column: 1 / -1;
  }

  .form-group label {
    display: block;
    margin-bottom: 7px;
    color: #374151;
    font-size: 12px;
    font-weight: 650;
  }

  .form-group input,
  .form-group select,
  .form-group textarea {
    width: 100%;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #ffffff;
    color: #111827;
    outline: none;
    font-family: inherit;
    font-size: 13px;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }

  .form-group input,
  .form-group select {
    height: 42px;
    padding: 0 12px;
  }

  .form-group textarea {
    min-height: 120px;
    padding: 11px 12px;
    resize: vertical;
    line-height: 1.6;
  }

  .form-group input::placeholder,
  .form-group textarea::placeholder {
    color: #9ca3af;
  }

  .form-group input:focus,
  .form-group select:focus,
  .form-group textarea:focus {
    border-color: #6b7280;
    box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.06);
  }

  .input-with-icon {
    position: relative;
  }

  .input-with-icon > svg {
    position: absolute;
    top: 50%;
    left: 12px;
    z-index: 1;
    color: #9ca3af;
    pointer-events: none;
    transform: translateY(-50%);
  }

  .input-with-icon input {
    padding-left: 39px;
  }

  .profile-loading {
    min-height: 70vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 30px;
  }

  .loading-spinner {
    width: 34px;
    height: 34px;
    margin-bottom: 15px;
    border: 3px solid #e5e7eb;
    border-top-color: #111827;
    border-radius: 50%;
    animation: profileSpin 0.8s linear infinite;
  }

  .profile-loading h3 {
    margin: 0;
    color: #111827;
    font-size: 16px;
  }

  .profile-loading p {
    margin: 6px 0 0;
    color: #9ca3af;
    font-size: 13px;
  }

  @keyframes profileSpin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 1100px) {
    .profile-layout {
      grid-template-columns: minmax(0, 1fr) 280px;
    }

    .profile-container {
      padding: 24px;
    }
  }

  @media (max-width: 900px) {
    .profile-layout {
      grid-template-columns: 1fr;
    }

    .profile-sidebar {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }

    .sidebar-edit-button {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 700px) {
    .profile-container {
      padding: 18px;
    }

    .page-header {
      align-items: flex-start;
      flex-direction: column;
    }

    .header-actions {
      width: 100%;
    }

    .header-actions button {
      flex: 1;
    }

    .profile-hero {
      align-items: flex-start;
      flex-direction: column;
      padding: 20px;
    }

    .profile-hero-left {
      align-items: flex-start;
    }

    .profile-status {
      align-self: flex-start;
    }

    .details-grid,
    .form-grid,
    .profile-sidebar {
      grid-template-columns: 1fr;
    }

    .form-group.full-width {
      grid-column: auto;
    }

    .section-card {
      padding: 19px;
    }
  }

  @media (max-width: 520px) {
    .profile-container {
      padding: 14px;
    }

    .page-header h1 {
      font-size: 24px;
    }

    .profile-avatar {
      width: 66px;
      height: 66px;
      border-radius: 10px;
      font-size: 21px;
    }

    .profile-hero-left {
      gap: 13px;
    }

    .profile-identity h2 {
      font-size: 19px;
    }

    .identity-meta {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }

    .header-actions {
      flex-direction: column;
    }

    .header-actions button {
      width: 100%;
    }

    .section-header {
      gap: 12px;
    }

    .section-icon {
      width: 34px;
      height: 34px;
    }

    .company-summary {
      align-items: flex-start;
    }

    .location-card {
      align-items: flex-start;
    }
  }
`;

export default RecruiterProfile;