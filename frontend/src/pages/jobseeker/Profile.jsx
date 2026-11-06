import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  GraduationCap,
  BriefcaseBusiness,
  Building2,
  Save,
  Pencil,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileText,
  Award,
  Globe,
  ShieldCheck,
  ExternalLink,
  MapPinned,
  Clock3,
} from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
const PROFILE_ENDPOINT = `${API_BASE_URL}/job-seeker/profile/`;

const DEFAULT_PROFILE = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  location: "",
  city: "",
  state: "",
  country: "India",
  education: "",
  degree: "",
  university: "",
  graduation_year: "",
  experience: "",
  experience_years: "",
  current_job_title: "",
  current_company: "",
  skills: "",
  bio: "",
  linkedin: "",
  github: "",
  portfolio: "",
  resume_url: "",
};

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d()\s.-]+$/;

const EXPERIENCE_OPTIONS = [
  { value: "", label: "Select experience level" },
  { value: "Fresher", label: "Fresher" },
  { value: "0-1 Years", label: "0â€“1 years" },
  { value: "1-3 Years", label: "1â€“3 years" },
  { value: "3-5 Years", label: "3â€“5 years" },
  { value: "5+ Years", label: "5+ years" },
];

const GENDER_OPTIONS = [
  { value: "", label: "Select gender" },
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "Other", label: "Other" },
  { value: "Prefer not to say", label: "Prefer not to say" },
];

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const getToken = () =>
  localStorage.getItem("access_token") ||
  localStorage.getItem("token") ||
  "";

const getHeaders = () => {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const asText = (value) => {
  if (value === null || value === undefined) return "";

  if (
    typeof value === "string" ||
    typeof value === "number"
  ) {
    return String(value);
  }

  return "";
};

const normalizeProfile = (responseData = {}) => {
  const root =
    responseData?.profile ??
    responseData?.data?.profile ??
    responseData?.data ??
    responseData?.user ??
    responseData ??
    {};

  const data =
    root && typeof root === "object" && !Array.isArray(root)
      ? root
      : {};

  const storedUser = readStoredUser();

  const name = asText(
    data.name ?? storedUser.name
  )
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const rawSkills = data.skills ?? "";

  return {
    ...DEFAULT_PROFILE,

    first_name: asText(
      data.first_name ??
      data.firstName ??
      storedUser.first_name ??
      name[0]
    ),

    last_name: asText(
      data.last_name ??
      data.lastName ??
      storedUser.last_name ??
      name.slice(1).join(" ")
    ),

    email: asText(data.email ?? storedUser.email),

    phone: asText(
      data.phone ??
      data.mobile ??
      data.phone_number
    ),

    date_of_birth: asText(
      data.date_of_birth ?? data.dateOfBirth
    ).slice(0, 10),

    gender: asText(data.gender),

    location: asText(
      data.location ?? data.address
    ),

    city: asText(data.city),
    state: asText(data.state),
    country: asText(data.country) || "India",

    education: asText(data.education),

    degree: asText(
      data.degree ?? data.qualification
    ),

    university: asText(
      data.university ?? data.institution
    ),

    graduation_year: asText(
      data.graduation_year ?? data.graduationYear
    ),

    experience: asText(
      data.experience ?? data.experience_level
    ),

    experience_years: asText(
      data.experience_years ?? data.experienceYears
    ),

    current_job_title: asText(
      data.current_job_title ?? data.job_title
    ),

    current_company: asText(
      data.current_company ?? data.company
    ),

    skills: Array.isArray(rawSkills)
      ? rawSkills.map(asText).filter(Boolean).join(", ")
      : asText(rawSkills),

    bio: asText(
      data.bio ?? data.about ?? data.summary
    ),

    linkedin: asText(
      data.linkedin ?? data.linkedin_url
    ),

    github: asText(
      data.github ?? data.github_url
    ),

    portfolio: asText(
      data.portfolio ?? data.portfolio_url
    ),

    resume_url: asText(
      data.resume_url ?? data.resume
    ),
  };
};

const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      "The server returned an invalid response. Check your Django API."
    );
  }
};

const flattenError = (value) => {
  if (Array.isArray(value)) {
    return value.map(flattenError).filter(Boolean).join(", ");
  }

  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => {
        const message = flattenError(item);
        return message
          ? `${key.replaceAll("_", " ")}: ${message}`
          : "";
      })
      .filter(Boolean)
      .join(" Â· ");
  }

  return typeof value === "string" ||
    typeof value === "number"
    ? String(value)
    : "";
};

const getServerError = (data, status) => {
  if (data?.detail) return flattenError(data.detail);
  if (data?.message) return flattenError(data.message);

  const validationMessage = flattenError(data);

  if (validationMessage) return validationMessage;

  if (status === 400) {
    return "Invalid information. Please check your submitted fields.";
  }

  if (status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 403) {
    return "You do not have permission to update this profile.";
  }

  if (status === 404) {
    return "Profile API not found. Check your Django URL configuration.";
  }

  if (status === 405) {
    return "This HTTP method is not supported by your profile API.";
  }

  if (status >= 500) {
    return "A server error occurred. Please try again later.";
  }

  return `Request failed with HTTP status ${status}.`;
};

const cleanSkills = (value) => {
  const seen = new Set();

  return String(value || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter((skill) => {
      const key = skill.toLowerCase();

      if (!key || seen.has(key)) return false;

      seen.add(key);
      return true;
    });
};

const validateProfile = (data) => {
  const errors = {};

  const firstName = data.first_name.trim();
  const lastName = data.last_name.trim();
  const email = data.email.trim();
  const phone = data.phone.trim();

  // First name
  if (!firstName) {
    errors.first_name = "First name is required.";
  } else if (
    firstName.length < 2 ||
    firstName.length > 60
  ) {
    errors.first_name = "Use between 2 and 60 characters.";
  } else if (!NAME_PATTERN.test(firstName)) {
    errors.first_name = "Enter a valid first name.";
  }

  // Last name
  if (!lastName) {
    errors.last_name = "Last name is required.";
  } else if (lastName.length > 60) {
    errors.last_name = "Maximum 60 characters allowed.";
  } else if (!NAME_PATTERN.test(lastName)) {
    errors.last_name = "Enter a valid last name.";
  }

  // Email
  if (!email) {
    errors.email = "Email address is required.";
  } else if (
    email.length > 254 ||
    !EMAIL_PATTERN.test(email)
  ) {
    errors.email = "Enter a valid email address.";
  }

  // Phone
  if (phone) {
    const digits = phone.replace(/\D/g, "");

    if (
      !PHONE_PATTERN.test(phone) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      errors.phone = "Enter a valid phone number.";
    }
  }

  // Date of birth
  if (data.date_of_birth) {
    const dob = new Date(
      `${data.date_of_birth}T00:00:00`
    );

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (
      Number.isNaN(dob.getTime()) ||
      dob > today
    ) {
      errors.date_of_birth =
        "Date of birth cannot be in the future.";
    }
  }

  // Graduation year
  if (data.graduation_year !== "") {
    const year = Number(data.graduation_year);
    const currentYear = new Date().getFullYear();

    if (
      !Number.isInteger(year) ||
      year < 1950 ||
      year > currentYear + 10
    ) {
      errors.graduation_year =
        `Enter a year between 1950 and ${currentYear + 10}.`;
    }
  }

  // Experience
  if (data.experience_years !== "") {
    const years = Number(data.experience_years);

    if (
      !Number.isFinite(years) ||
      years < 0 ||
      years > 50
    ) {
      errors.experience_years =
        "Experience must be between 0 and 50 years.";
    }
  }

  // Professional URLs
  for (const field of [
    "linkedin",
    "github",
    "portfolio",
  ]) {
    const value = data[field].trim();

    if (!value) continue;

    try {
      const url = new URL(value);

      if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname.includes(".") ||
        !url.hostname.split(".").every(Boolean)
      ) {
        throw new Error("Invalid URL");
      }
    } catch {
      errors[field] =
        "Enter a complete valid URL beginning with https://.";
    }
  }

  // Bio and skills
  if (data.bio.length > 1500) {
    errors.bio =
      "Professional summary must be 1,500 characters or fewer.";
  }

  if (data.skills.length > 1000) {
    errors.skills =
      "Skills must be 1,000 characters or fewer.";
  }

  // Optional text limits
  const textLimits = {
    location: 200,
    city: 100,
    state: 100,
    country: 100,
    education: 150,
    degree: 150,
    university: 200,
    current_job_title: 150,
    current_company: 150,
  };

  Object.entries(textLimits).forEach(([field, limit]) => {
    if (data[field].length > limit) {
      errors[field] =
        `Maximum ${limit} characters allowed.`;
    }
  });

  return errors;
};

const Profile = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [formData, setFormData] = useState(DEFAULT_PROFILE);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      try {
        if (!getToken()) {
          throw new Error(
            "You are not signed in. Please sign in to view your profile."
          );
        }

        const response = await fetch(PROFILE_ENDPOINT, {
          method: "GET",
          headers: getHeaders(),
        });

        const data = await parseResponse(response);

        if (!response.ok) {
          throw new Error(
            getServerError(data, response.status)
          );
        }

        const normalized = normalizeProfile(data);

        setProfile(normalized);
        setFormData(normalized);
        setHasLoaded(true);
        setEditing(false);
        setErrors({});

        try {
          const storedUser = readStoredUser();

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...storedUser,
              first_name: normalized.first_name,
              last_name: normalized.last_name,
              name: `${normalized.first_name} ${normalized.last_name}`.trim(),
              email: normalized.email,
            })
          );
        } catch {
          // Profile loading should not fail because of localStorage.
        }
      } catch (err) {
        console.error("Unable to load profile:", err);

        setError(
          err.message ||
            "Unable to load your profile. Please try again."
        );

        setHasLoaded(false);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));

    setError("");
    setSuccess("");
  };

  const handleEdit = () => {
    setFormData({ ...profile });
    setEditing(true);
    setErrors({});
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setErrors({});
    setError("");
    setSuccess("");
    setEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    const validationErrors = validateProfile(formData);

    setErrors(validationErrors);
    setError("");
    setSuccess("");

    if (Object.keys(validationErrors).length > 0) {
      setError(
        "Please correct the highlighted fields before saving."
      );

      requestAnimationFrame(() => {
        document
          .querySelector(".field-error")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
      });

      return;
    }

    if (!getToken()) {
      setError(
        "Your session is missing. Please sign in again."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...formData,

        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),

        location: formData.location.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        country: formData.country.trim(),

        education: formData.education.trim(),
        degree: formData.degree.trim(),
        university: formData.university.trim(),

        current_job_title:
          formData.current_job_title.trim(),

        current_company:
          formData.current_company.trim(),

        skills: cleanSkills(formData.skills),
        bio: formData.bio.trim(),

        linkedin: formData.linkedin.trim(),
        github: formData.github.trim(),
        portfolio: formData.portfolio.trim(),

        graduation_year: formData.graduation_year
          ? Number(formData.graduation_year)
          : null,

        experience_years:
          formData.experience_years !== ""
            ? Number(formData.experience_years)
            : null,
      };

      const response = await fetch(PROFILE_ENDPOINT, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          getServerError(data, response.status)
        );
      }

      /*
       * Some APIs return the complete updated profile.
       * Others return only a success message or an empty body.
       * Preserve the submitted values when no updated profile
       * is returned by the server.
       */
      const returnedProfile =
        data?.profile ??
        data?.data?.profile ??
        data?.data ??
        data?.user ??
        null;

      const returnedHasProfileFields =
        returnedProfile &&
        typeof returnedProfile === "object" &&
        Object.keys(DEFAULT_PROFILE).some(
          (key) => key in returnedProfile
        );

      const updated = returnedHasProfileFields
        ? normalizeProfile({
            ...payload,
            ...returnedProfile,
          })
        : normalizeProfile(payload);

      setProfile(updated);
      setFormData(updated);
      setErrors({});
      setEditing(false);
      setSuccess("Your profile was saved successfully.");

      try {
        const storedUser = readStoredUser();

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedUser,
            first_name: updated.first_name,
            last_name: updated.last_name,
            name: `${updated.first_name} ${updated.last_name}`.trim(),
            email: updated.email,
          })
        );
      } catch {
        // The server save is independent of localStorage.
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error("Unable to save profile:", err);

      setError(
        err.message ||
          "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const skills = useMemo(
    () => cleanSkills(profile.skills),
    [profile.skills]
  );

  const formSkills = useMemo(
    () => cleanSkills(formData.skills),
    [formData.skills]
  );

  const profileCompletion = useMemo(() => {
    const fields = [
      profile.first_name,
      profile.last_name,
      profile.email,
      profile.phone,
      profile.location,
      profile.education,
      profile.degree,
      profile.university,
      profile.graduation_year,
      profile.experience,
      profile.skills,
      profile.bio,
    ];

    const completed = fields.filter((value) =>
      String(value ?? "").trim()
    ).length;

    return Math.round(
      (completed / fields.length) * 100
    );
  }, [profile]);

  const fullName =
    `${profile.first_name} ${profile.last_name}`.trim() ||
    "Job Seeker";

  const initials =
    `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase() ||
    "JS";

  const field = (
    name,
    label,
    type = "text",
    options = {}
  ) => {
    const {
      placeholder = "",
      icon: Icon,
      required = false,
      wide = false,
      choices = [],
      ...rest
    } = options;

    const hasError = Boolean(errors[name]);
    const value = formData[name] ?? "";

    return (
      <div
        className={`form-group ${wide ? "full-width" : ""}`}
        key={name}
      >
        <label htmlFor={name}>
          {label}
          {required && (
            <span className="required-mark"> *</span>
          )}
        </label>

        <div
          className={`input-wrap ${
            Icon && type !== "textarea" ? "with-icon" : ""
          }`}
        >
          {Icon && type !== "textarea" && (
            <Icon size={16} aria-hidden="true" />
          )}

          {type === "textarea" ? (
            <textarea
              id={name}
              name={name}
              value={value}
              onChange={handleChange}
              disabled={!editing || saving}
              placeholder={placeholder}
              aria-invalid={hasError}
              aria-describedby={
                hasError ? `${name}-error` : undefined
              }
              rows={5}
              maxLength={
                name === "bio" ? 1500 : undefined
              }
              {...rest}
            />
          ) : type === "select" ? (
            <select
              id={name}
              name={name}
              value={value}
              onChange={handleChange}
              disabled={!editing || saving}
              aria-invalid={hasError}
              aria-describedby={
                hasError ? `${name}-error` : undefined
              }
            >
              {choices.map((choice) => (
                <option
                  key={choice.value}
                  value={choice.value}
                >
                  {choice.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={name}
              name={name}
              type={type}
              value={value}
              onChange={handleChange}
              disabled={!editing || saving}
              placeholder={placeholder}
              required={required}
              min={
                name === "graduation_year"
                  ? 1950
                  : name === "experience_years"
                    ? 0
                    : undefined
              }
              max={
                name === "graduation_year"
                  ? new Date().getFullYear() + 10
                  : name === "experience_years"
                    ? 50
                    : undefined
              }
              step={
                name === "experience_years"
                  ? "0.5"
                  : undefined
              }
              aria-invalid={hasError}
              aria-describedby={
                hasError ? `${name}-error` : undefined
              }
              {...rest}
            />
          )}
        </div>

        {hasError && (
          <small
            className="field-error"
            id={`${name}-error`}
          >
            {errors[name]}
          </small>
        )}

        {name === "bio" && (
          <small className="character-count">
            {value.length}/1500 characters
          </small>
        )}
      </div>
    );
  };

  return (
    <div className="profile-page">
      <style>{profileStyles}</style>

      <header className="profile-header">
        <div className="header-inner">
          <div className="page-heading">
            <div className="heading-icon">
              <UserRound size={24} />
            </div>

            <div>
              <div className="breadcrumb">
                Job Seeker <span>/</span> Profile
              </div>

              <h1>My Profile</h1>

              <p>
                Manage your personal information, education
                and professional details.
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="button button-light"
              onClick={() => loadProfile(true)}
              disabled={
                loading || refreshing || saving
              }
            >
              <RefreshCw
                size={16}
                className={refreshing ? "spin" : ""}
              />
              Refresh
            </button>

            {!editing ? (
              <button
                type="button"
                className="button button-dark"
                onClick={handleEdit}
                disabled={loading || !hasLoaded}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                className="button button-light"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="profile-container">
        {success && (
          <div
            className="notice notice-success"
            role="status"
          >
            <CheckCircle2 size={18} />

            <span>{success}</span>

            <button
              type="button"
              aria-label="Dismiss success message"
              onClick={() => setSuccess("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div
            className="notice notice-error"
            role="alert"
          >
            <AlertCircle size={18} />

            <span>{error}</span>

            <button
              type="button"
              aria-label="Dismiss error message"
              onClick={() => setError("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-card">
            <div className="spinner" />

            <h2>Loading profile...</h2>

            <p>
              Please wait while your profile is retrieved.
            </p>
          </div>
        ) : !hasLoaded ? (
          <div className="empty-card">
            <UserRound size={36} />

            <h2>Profile could not be loaded</h2>

            <p>
              Check your sign-in status and Django server,
              then try again.
            </p>

            <button
              type="button"
              className="button button-dark"
              onClick={() => loadProfile()}
              disabled={refreshing}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : (
          <>
            <section className="top-grid">
              <div className="card overview-card">
                <div className="avatar">{initials}</div>

                <div className="overview-details">
                  <h2>{fullName}</h2>

                  <p className="role">
                    {profile.current_job_title ||
                      profile.degree ||
                      "Job Seeker"}
                  </p>

                  <div className="metadata">
                    {profile.location && (
                      <span>
                        <MapPin size={14} />
                        {profile.location}
                      </span>
                    )}

                    {profile.email && (
                      <span>
                        <Mail size={14} />
                        {profile.email}
                      </span>
                    )}

                    {profile.experience && (
                      <span>
                        <BriefcaseBusiness size={14} />
                        {profile.experience}
                      </span>
                    )}
                  </div>

                  <span className="active-status">
                    <ShieldCheck size={14} />
                    Profile loaded
                  </span>
                </div>

                <div className="completion">
                  <div className="completion-heading">
                    <span>Profile completion</span>
                    <strong>{profileCompletion}%</strong>
                  </div>

                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label="Profile completion"
                    aria-valuenow={profileCompletion}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="progress-fill"
                      style={{
                        width: `${profileCompletion}%`,
                      }}
                    />
                  </div>

                  <p>
                    Complete more details to help recruiters
                    understand your experience.
                  </p>
                </div>
              </div>

              <div className="card quick-card">
                <div className="section-heading compact-heading">
                  <div className="section-icon">
                    <Award size={19} />
                  </div>

                  <div>
                    <h2>Quick Information</h2>
                    <p>A summary of your profile</p>
                  </div>
                </div>

                <div className="quick-list">
                  <div className="quick-row">
                    <GraduationCap size={18} />

                    <div>
                      <span>Education</span>
                      <strong>
                        {profile.degree ||
                          profile.education ||
                          "Not added"}
                      </strong>
                    </div>
                  </div>

                  <div className="quick-row">
                    <BriefcaseBusiness size={18} />

                    <div>
                      <span>Experience</span>
                      <strong>
                        {profile.experience || "Not added"}
                      </strong>
                    </div>
                  </div>

                  <div className="quick-row">
                    <Award size={18} />

                    <div>
                      <span>Skills</span>
                      <strong>
                        {skills.length} skill
                        {skills.length === 1 ? "" : "s"}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <form
              className="profile-form"
              onSubmit={handleSave}
              noValidate
            >
              <section className="card form-section">
                <div className="section-heading">
                  <div className="section-icon">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <h2>Personal Information</h2>
                    <p>Your basic personal details.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {field(
                    "first_name",
                    "First name",
                    "text",
                    {
                      required: true,
                      placeholder: "Enter first name",
                      autoComplete: "given-name",
                    }
                  )}

                  {field(
                    "last_name",
                    "Last name",
                    "text",
                    {
                      required: true,
                      placeholder: "Enter last name",
                      autoComplete: "family-name",
                    }
                  )}

                  {field(
                    "email",
                    "Email address",
                    "email",
                    {
                      required: true,
                      placeholder: "you@example.com",
                      icon: Mail,
                      autoComplete: "email",
                    }
                  )}

                  {field(
                    "phone",
                    "Phone number",
                    "tel",
                    {
                      placeholder: "+91 XXXXX XXXXX",
                      icon: Phone,
                      autoComplete: "tel",
                    }
                  )}

                  {field(
                    "date_of_birth",
                    "Date of birth",
                    "date",
                    {
                      icon: CalendarDays,
                      max: new Date()
                        .toISOString()
                        .slice(0, 10),
                    }
                  )}

                  {field(
                    "gender",
                    "Gender",
                    "select",
                    {
                      choices: GENDER_OPTIONS,
                    }
                  )}
                </div>
              </section>

              <section className="card form-section">
                <div className="section-heading">
                  <div className="section-icon">
                    <MapPinned size={19} />
                  </div>

                  <div>
                    <h2>Location</h2>
                    <p>
                      Help recruiters understand your preferred
                      location.
                    </p>
                  </div>
                </div>

                <div className="form-grid">
                  {field(
                    "location",
                    "Address / location",
                    "text",
                    {
                      wide: true,
                      placeholder: "Enter your location",
                      icon: MapPin,
                      autoComplete: "street-address",
                    }
                  )}

                  {field("city", "City", "text", {
                    placeholder: "Enter city",
                    autoComplete: "address-level2",
                  })}

                  {field("state", "State", "text", {
                    placeholder: "Enter state",
                    autoComplete: "address-level1",
                  })}

                  {field("country", "Country", "text", {
                    placeholder: "Enter country",
                    autoComplete: "country-name",
                  })}
                </div>
              </section>

              <section className="card form-section">
                <div className="section-heading">
                  <div className="section-icon">
                    <GraduationCap size={19} />
                  </div>

                  <div>
                    <h2>Education</h2>
                    <p>Your academic background.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {field(
                    "education",
                    "Education",
                    "text",
                    {
                      placeholder:
                        "e.g. Master of Computer Applications",
                    }
                  )}

                  {field(
                    "degree",
                    "Degree / qualification",
                    "text",
                    {
                      placeholder: "e.g. MCA",
                    }
                  )}

                  {field(
                    "university",
                    "University / institution",
                    "text",
                    {
                      placeholder: "Enter institution",
                    }
                  )}

                  {field(
                    "graduation_year",
                    "Graduation year",
                    "number",
                    {
                      placeholder: String(
                        new Date().getFullYear()
                      ),
                      inputMode: "numeric",
                    }
                  )}
                </div>
              </section>

              <section className="card form-section">
                <div className="section-heading">
                  <div className="section-icon">
                    <BriefcaseBusiness size={19} />
                  </div>

                  <div>
                    <h2>Professional Information</h2>
                    <p>
                      Your experience and career details.
                    </p>
                  </div>
                </div>

                <div className="form-grid">
                  {field(
                    "experience",
                    "Experience level",
                    "select",
                    {
                      choices: EXPERIENCE_OPTIONS,
                    }
                  )}

                  {field(
                    "experience_years",
                    "Experience years",
                    "number",
                    {
                      placeholder: "0",
                      min: 0,
                      max: 50,
                      step: "0.5",
                    }
                  )}

                  {field(
                    "current_job_title",
                    "Current job title",
                    "text",
                    {
                      placeholder: "e.g. Software Developer",
                    }
                  )}

                  {field(
                    "current_company",
                    "Current company",
                    "text",
                    {
                      placeholder: "Enter company name",
                      icon: Building2,
                    }
                  )}

                  {field(
                    "skills",
                    "Skills (comma separated)",
                    "text",
                    {
                      wide: true,
                      placeholder:
                        "React, JavaScript, Python, Django",
                      icon: Award,
                      maxLength: 1000,
                    }
                  )}

                  {field(
                    "bio",
                    "Professional summary",
                    "textarea",
                    {
                      wide: true,
                      placeholder:
                        "Write a concise professional summary...",
                    }
                  )}
                </div>

                {editing && (
                  <p className="helper-text">
                    Separate skills with commas. Duplicate
                    skills are automatically removed when saved.
                  </p>
                )}
              </section>

              <section className="card form-section">
                <div className="section-heading">
                  <div className="section-icon">
                    <Globe size={19} />
                  </div>

                  <div>
                    <h2>Professional Links</h2>
                    <p>
                      Share your professional profiles and
                      portfolio.
                    </p>
                  </div>
                </div>

                <div className="form-grid">
                  {field(
                    "linkedin",
                    "LinkedIn URL",
                    "url",
                    {
                      placeholder:
                        "https://linkedin.com/in/username",
                      icon: Globe,
                      autoComplete: "url",
                    }
                  )}

                  {field(
                    "github",
                    "GitHub URL",
                    "url",
                    {
                      placeholder:
                        "https://github.com/username",
                      icon: Globe,
                      autoComplete: "url",
                    }
                  )}

                  {field(
                    "portfolio",
                    "Portfolio URL",
                    "url",
                    {
                      wide: true,
                      placeholder:
                        "https://yourportfolio.com",
                      icon: ExternalLink,
                      autoComplete: "url",
                    }
                  )}
                </div>
              </section>

              <section className="card skills-section">
                <div className="section-heading">
                  <div className="section-icon">
                    <Award size={19} />
                  </div>

                  <div>
                    <h2>Skills Preview</h2>
                    <p>
                      {editing
                        ? "Preview your current form skills."
                        : "Skills currently saved on your profile."}
                    </p>
                  </div>
                </div>

                <div className="skill-list">
                  {(editing ? formSkills : skills).length ? (
                    (editing ? formSkills : skills).map(
                      (skill) => (
                        <span
                          className="skill-chip"
                          key={skill.toLowerCase()}
                        >
                          {skill}
                        </span>
                      )
                    )
                  ) : (
                    <p className="muted">
                      No skills added yet.
                    </p>
                  )}
                </div>
              </section>

              <section className="card resume-section">
                <div className="resume-icon">
                  <FileText size={23} />
                </div>

                <div className="resume-copy">
                  <h2>Resume</h2>

                  <p>
                    Keep your resume updated for better job
                    matching.
                  </p>

                  {profile.resume_url && (
                    <a
                      href={profile.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View current resume
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  className="button button-light"
                  onClick={() =>
                    navigate("/job-seeker/resume")
                  }
                >
                  Manage Resume
                </button>
              </section>

              {editing && (
                <div className="save-bar">
                  <div>
                    <strong>
                      Ready to save your changes?
                    </strong>

                    <span>
                      Your changes will be sent to the
                      Django profile API.
                    </span>
                  </div>

                  <div className="save-actions">
                    <button
                      type="button"
                      className="button button-light"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="button button-dark"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <RefreshCw
                            size={16}
                            className="spin"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Profile
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </>
        )}
      </main>
    </div>
  );
};

export default Profile;

const profileStyles = `
.profile-page {
  min-height: 100vh;
  background: #f6f6f6;
  color: #151515;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
}

.profile-page,
.profile-page *,
.profile-page *::before,
.profile-page *::after {
  box-sizing: border-box;
}

.profile-page button,
.profile-page input,
.profile-page textarea,
.profile-page select {
  font: inherit;
}

.profile-page button {
  -webkit-tap-highlight-color: transparent;
}

.profile-page button:focus-visible,
.profile-page a:focus-visible {
  outline: 3px solid #999;
  outline-offset: 3px;
}

.profile-header {
  background: #fff;
  border-bottom: 1px solid #e5e5e5;
}

.header-inner {
  max-width: 1440px;
  margin: auto;
  padding: 26px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.page-heading {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  min-width: 0;
}

.heading-icon {
  width: 49px;
  height: 49px;
  border-radius: 12px;
  background: #111;
  color: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.breadcrumb {
  color: #777;
  font-size: 12px;
  margin-bottom: 5px;
}

.breadcrumb span {
  margin: 0 7px;
  color: #aaa;
}

.page-heading h1 {
  font-size: 27px;
  line-height: 1.2;
  margin: 0;
  font-weight: 750;
  letter-spacing: -.5px;
}

.page-heading p {
  margin: 7px 0 0;
  color: #747474;
  font-size: 13px;
  line-height: 1.6;
}

.header-actions {
  display: flex;
  gap: 9px;
  flex-shrink: 0;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 15px;
  border-radius: 8px;
  border: 1px solid transparent;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition: background .18s, border-color .18s;
}

.button:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.button-dark {
  background: #111;
  border-color: #111;
  color: #fff;
}

.button-dark:hover:not(:disabled) {
  background: #333;
  border-color: #333;
}

.button-light {
  background: #fff;
  border-color: #ddd;
  color: #222;
}

.button-light:hover:not(:disabled) {
  border-color: #111;
  background: #fafafa;
}

.profile-container {
  max-width: 1440px;
  margin: auto;
  padding: 26px 32px 60px;
}

.notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 14px;
  border: 1px solid #ddd;
  border-radius: 9px;
  background: #fff;
  margin-bottom: 16px;
  font-size: 13px;
  line-height: 1.6;
}

.notice > svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.notice span {
  flex: 1;
  overflow-wrap: anywhere;
}

.notice button {
  display: grid;
  place-items: center;
  padding: 2px;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: inherit;
}

.notice-success {
  color: #222;
  border-left: 4px solid #222;
}

.notice-error {
  color: #333;
  border-left: 4px solid #777;
}

.top-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, .8fr);
  gap: 18px;
  margin-bottom: 18px;
}

.card {
  min-width: 0;
  background: #fff;
  border: 1px solid #e3e3e3;
  border-radius: 12px;
}

.overview-card {
  display: flex;
  align-items: flex-start;
  gap: 17px;
  padding: 23px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 16px;
  background: #111;
  color: #fff;
  font-size: 24px;
  font-weight: 750;
  flex-shrink: 0;
}

.overview-details {
  flex: 1;
  min-width: 0;
}

.overview-details h2 {
  font-size: 21px;
  line-height: 1.3;
  margin: 1px 0 4px;
  overflow-wrap: anywhere;
}

.role {
  color: #666;
  margin: 0 0 12px;
  font-size: 13px;
}

.metadata {
  display: flex;
  flex-wrap: wrap;
  gap: 9px 14px;
}

.metadata span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #666;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.metadata svg {
  flex-shrink: 0;
}

.active-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 12px;
  border: 1px solid #ddd;
  border-radius: 20px;
  padding: 5px 8px;
  color: #444;
  font-size: 10px;
  font-weight: 650;
}

.completion {
  width: 205px;
  flex-shrink: 0;
  border-left: 1px solid #eee;
  padding-left: 17px;
}

.completion-heading {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
}

.completion-heading span {
  color: #666;
  font-size: 11px;
}

.completion-heading strong {
  font-size: 13px;
}

.progress-track {
  height: 7px;
  background: #eee;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #111;
  border-radius: inherit;
  transition: width .25s ease;
}

.completion p {
  color: #888;
  font-size: 10px;
  line-height: 1.6;
  margin: 8px 0 0;
}

.quick-card {
  padding: 21px;
}

.section-heading {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-bottom: 20px;
}

.compact-heading {
  margin-bottom: 17px;
}

.section-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #eee;
  color: #333;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.section-heading h2 {
  font-size: 15px;
  font-weight: 720;
  margin: 1px 0 4px;
  line-height: 1.4;
}

.section-heading p {
  color: #858585;
  font-size: 11px;
  margin: 0;
  line-height: 1.6;
}

.quick-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.quick-row {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #444;
  min-width: 0;
}

.quick-row > svg {
  flex-shrink: 0;
}

.quick-row > div {
  min-width: 0;
}

.quick-row span {
  display: block;
  color: #888;
  font-size: 10px;
  margin-bottom: 3px;
}

.quick-row strong {
  display: block;
  color: #222;
  font-size: 12px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-section,
.skills-section {
  padding: 23px;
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
  color: #333;
  font-size: 12px;
  font-weight: 650;
}

.required-mark {
  color: #555;
}

.input-wrap {
  position: relative;
  min-width: 0;
}

.input-wrap > svg {
  position: absolute;
  left: 12px;
  top: 13px;
  color: #888;
  pointer-events: none;
}

.input-wrap.with-icon input {
  padding-left: 37px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  min-width: 0;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: #171717;
  font-family: inherit;
  font-size: 13px;
  transition: border-color .18s, box-shadow .18s;
}

.form-group input,
.form-group select {
  height: 43px;
  padding: 0 11px;
}

.form-group textarea {
  min-height: 120px;
  padding: 11px 12px;
  resize: vertical;
  line-height: 1.6;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #111;
  box-shadow: 0 0 0 3px #11111112;
}

.form-group input:disabled,
.form-group select:disabled,
.form-group textarea:disabled {
  background: #fafafa;
  color: #555;
  cursor: default;
  opacity: 1;
}

.form-group [aria-invalid="true"] {
  border-color: #555;
}

.field-error {
  display: block;
  margin-top: 6px;
  color: #333;
  font-size: 11px;
  line-height: 1.5;
}

.character-count {
  display: block;
  margin-top: 5px;
  color: #888;
  font-size: 10px;
  text-align: right;
}

.helper-text {
  color: #777;
  font-size: 11px;
  line-height: 1.6;
  margin: 14px 0 0;
}

.skill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-chip {
  border: 1px solid #ddd;
  background: #fafafa;
  border-radius: 20px;
  padding: 7px 11px;
  color: #333;
  font-size: 11px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.muted {
  color: #888;
  font-size: 12px;
  margin: 0;
}

.resume-section {
  padding: 19px;
  display: flex;
  align-items: center;
  gap: 13px;
}

.resume-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  background: #eee;
  color: #333;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.resume-copy {
  flex: 1;
  min-width: 0;
}

.resume-copy h2 {
  font-size: 14px;
  margin: 0 0 5px;
}

.resume-copy p {
  color: #777;
  font-size: 11px;
  margin: 0;
  line-height: 1.6;
}

.resume-copy a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  color: #111;
  font-size: 11px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.save-bar {
  position: sticky;
  bottom: 12px;
  z-index: 5;
  padding: 15px 18px;
  border-radius: 11px;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  box-shadow: 0 8px 30px #0002;
}

.save-bar strong,
.save-bar span {
  display: block;
}

.save-bar strong {
  font-size: 12px;
  margin-bottom: 4px;
}

.save-bar span {
  color: #bbb;
  font-size: 10px;
  line-height: 1.6;
}

.save-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.save-bar .button-light {
  background: transparent;
  color: #fff;
  border-color: #555;
}

.save-bar .button-light:hover:not(:disabled) {
  border-color: #fff;
}

.save-bar .button-dark {
  background: #fff;
  border-color: #fff;
  color: #111;
}

.save-bar .button-dark:hover:not(:disabled) {
  background: #eee;
}

.loading-card,
.empty-card {
  min-height: 310px;
  padding: 30px;
  background: #fff;
  border: 1px solid #e3e3e3;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.spinner {
  width: 35px;
  height: 35px;
  border: 3px solid #e5e5e5;
  border-top-color: #111;
  border-radius: 50%;
  animation: profileSpin .8s linear infinite;
  margin-bottom: 14px;
}

.loading-card h2,
.empty-card h2 {
  margin: 0;
  font-size: 16px;
}

.loading-card p,
.empty-card p {
  color: #888;
  font-size: 12px;
  line-height: 1.7;
  margin: 7px 0 16px;
}

.empty-card > svg {
  margin-bottom: 14px;
}

.spin {
  animation: profileSpin .8s linear infinite;
}

@keyframes profileSpin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1080px) {
  .top-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 850px) {
  .header-inner {
    padding: 22px 20px;
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions .button {
    flex: 1;
  }

  .profile-container {
    padding: 22px 20px 45px;
  }

  .overview-card {
    flex-wrap: wrap;
  }

  .completion {
    width: 100%;
    border-left: 0;
    border-top: 1px solid #eee;
    padding: 16px 0 0;
  }
}

@media (max-width: 600px) {
  .header-inner {
    padding: 18px 14px;
  }

  .page-heading {
    gap: 10px;
  }

  .heading-icon {
    width: 42px;
    height: 42px;
  }

  .page-heading h1 {
    font-size: 23px;
  }

  .page-heading p {
    font-size: 12px;
  }

  .header-actions {
    flex-direction: column;
  }

  .header-actions .button {
    width: 100%;
  }

  .profile-container {
    padding: 16px 12px 35px;
  }

  .overview-card {
    flex-direction: column;
    padding: 18px;
  }

  .overview-details {
    width: 100%;
  }

  .avatar {
    width: 68px;
    height: 68px;
  }

  .form-section,
  .skills-section {
    padding: 17px;
  }

  .form-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 15px;
  }

  .form-group.full-width {
    grid-column: auto;
  }

  .resume-section {
    flex-wrap: wrap;
  }

  .resume-copy {
    flex-basis: calc(100% - 60px);
  }

  .resume-section > .button {
    width: 100%;
  }

  .save-bar {
    flex-direction: column;
    align-items: stretch;
    bottom: 7px;
    gap: 12px;
  }

  .save-actions {
    width: 100%;
  }

  .save-actions .button {
    flex: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .profile-page *,
  .profile-page *::before,
  .profile-page *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
