import React, { useState } from "react";
import {
  Building2,
  MapPin,
  Mail,
  Phone,
  Globe,
  Edit3,
  Save,
  X,
  Users,
  BriefcaseBusiness,
  CalendarDays,
  Award,
  CheckCircle2,
  Camera,
  ExternalLink,
  ShieldCheck,
  UserRound,
  FileText,
} from "lucide-react";

const CompanyProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [saveMessage, setSaveMessage] = useState("");

  const [company, setCompany] = useState({
    companyName: "TechNova Solutions Pvt. Ltd.",
    tagline: "Building digital solutions for tomorrow.",
    industry: "Information Technology",
    companySize: "51-200 Employees",
    foundedYear: "2018",
    website: "https://www.technova.example",
    email: "hr@technova.example",
    phone: "+91 98765 43210",
    address: "SG Highway, Ahmedabad, Gujarat, India",
    city: "Ahmedabad",
    state: "Gujarat",
    country: "India",
    pincode: "380054",

    description:
      "TechNova Solutions is a technology-driven company focused on developing modern software products, web applications and AI-powered business solutions. Our team works with modern technologies to build scalable and reliable digital platforms.",

    mission:
      "To create meaningful technology solutions that help organizations grow, automate processes and deliver better digital experiences.",

    vision:
      "To become a trusted technology partner for businesses through innovation, quality and continuous improvement.",

    linkedin: "https://linkedin.com/company/technova",
    facebook: "https://facebook.com/technova",
    instagram: "https://instagram.com/technova",

    hrName: "Priya Shah",
    hrEmail: "priya.shah@technova.example",
    hrPhone: "+91 98765 11111",

    totalEmployees: "120+",
    activeJobs: 18,
    hiredCandidates: 76,
    yearsExperience: 8,
  });

  const [formData, setFormData] = useState(company);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    setSaveMessage("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = "Company name is required.";
    }

    if (!formData.industry.trim()) {
      newErrors.industry = "Industry is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Company email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[+]?[\d\s-]{10,15}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid phone number.";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Company address is required.";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required.";
    }

    if (!formData.state.trim()) {
      newErrors.state = "State is required.";
    }

    if (!formData.country.trim()) {
      newErrors.country = "Country is required.";
    }

    if (!formData.pincode.trim()) {
      newErrors.pincode = "Pincode is required.";
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Pincode must contain 6 digits.";
    }

    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website = "Website must start with http:// or https://";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    setCompany(formData);
    setIsEditing(false);
    setSaveMessage("Company profile updated successfully.");

    setTimeout(() => {
      setSaveMessage("");
    }, 3500);
  };

  const handleCancel = () => {
    setFormData(company);
    setErrors({});
    setIsEditing(false);
    setSaveMessage("");
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Logo image must be smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setLogoPreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const displayCompany = isEditing ? formData : company;

  return (
    <div className="company-profile-page">
      {/* ================= HEADER ================= */}

      <header className="company-header">
        <div>
          <div className="breadcrumb">
            Recruiter
            <span>/</span>
            Company Profile
          </div>

          <h1>Company Profile</h1>

          <p>
            Manage your company information and recruitment profile.
          </p>
        </div>

        <div className="header-actions">
          {isEditing ? (
            <>
              <button
                className="cancel-button"
                onClick={handleCancel}
              >
                <X size={17} />
                Cancel
              </button>

              <button
                className="save-button"
                onClick={handleSave}
              >
                <Save size={17} />
                Save Changes
              </button>
            </>
          ) : (
            <button
              className="edit-button"
              onClick={() => {
                setFormData(company);
                setIsEditing(true);
              }}
            >
              <Edit3 size={17} />
              Edit Profile
            </button>
          )}
        </div>
      </header>

      {/* ================= SUCCESS MESSAGE ================= */}

      {saveMessage && (
        <div className="success-message">
          <CheckCircle2 size={18} />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* ================= MAIN ================= */}

      <main className="company-container">
        {/* ================= COMPANY HERO ================= */}

        <section className="company-hero">
          <div className="company-brand">
            <div className="company-logo-wrapper">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Company Logo"
                  className="company-logo-image"
                />
              ) : (
                <div className="company-logo">
                  {getInitials(displayCompany.companyName)}
                </div>
              )}

              {isEditing && (
                <label className="logo-upload-button">
                  <Camera size={15} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                  />
                </label>
              )}
            </div>

            <div className="company-title">
              <div className="company-name-row">
                <h2>{displayCompany.companyName}</h2>

                <span className="verified-badge">
                  <ShieldCheck size={14} />
                  Verified
                </span>
              </div>

              <p className="company-tagline">
                {displayCompany.tagline}
              </p>

              <div className="company-meta">
                <span>
                  <Building2 size={14} />
                  {displayCompany.industry}
                </span>

                <span>
                  <Users size={14} />
                  {displayCompany.companySize}
                </span>

                <span>
                  <MapPin size={14} />
                  {displayCompany.city}, {displayCompany.state}
                </span>

                <span>
                  <CalendarDays size={14} />
                  Founded {displayCompany.foundedYear}
                </span>
              </div>
            </div>
          </div>

          <div className="hero-website">
            <Globe size={17} />

            <a
              href={displayCompany.website}
              target="_blank"
              rel="noreferrer"
            >
              Visit Website
              <ExternalLink size={13} />
            </a>
          </div>
        </section>

        {/* ================= STATS ================= */}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={20} />
            </div>

            <div>
              <span>Total Employees</span>
              <strong>{company.totalEmployees}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <span>Active Jobs</span>
              <strong>{company.activeJobs}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <UserRound size={20} />
            </div>

            <div>
              <span>Candidates Hired</span>
              <strong>{company.hiredCandidates}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Award size={20} />
            </div>

            <div>
              <span>Years Experience</span>
              <strong>{company.yearsExperience}+</strong>
            </div>
          </div>
        </section>

        {/* ================= CONTENT GRID ================= */}

        <div className="content-grid">
          <div className="main-column">
            {/* ================= ABOUT ================= */}

            <section className="profile-card">
              <div className="section-heading">
                <div>
                  <h3>About Company</h3>
                  <p>Company overview and business information</p>
                </div>

                <Building2 size={19} />
              </div>

              {isEditing ? (
                <div className="form-group">
                  <label>Company Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="7"
                    placeholder="Describe your company..."
                  />

                  <small>
                    {formData.description.length}/1000 characters
                  </small>
                </div>
              ) : (
                <p className="description-text">
                  {company.description}
                </p>
              )}
            </section>

            {/* ================= MISSION & VISION ================= */}

            <section className="profile-card">
              <div className="section-heading">
                <div>
                  <h3>Mission & Vision</h3>
                  <p>What drives your organization</p>
                </div>

                <Award size={19} />
              </div>

              <div className="mission-grid">
                <div className="mission-box">
                  <div className="mission-number">01</div>

                  <div>
                    <h4>Our Mission</h4>

                    {isEditing ? (
                      <textarea
                        name="mission"
                        value={formData.mission}
                        onChange={handleChange}
                        rows="5"
                      />
                    ) : (
                      <p>{company.mission}</p>
                    )}
                  </div>
                </div>

                <div className="mission-box">
                  <div className="mission-number">02</div>

                  <div>
                    <h4>Our Vision</h4>

                    {isEditing ? (
                      <textarea
                        name="vision"
                        value={formData.vision}
                        onChange={handleChange}
                        rows="5"
                      />
                    ) : (
                      <p>{company.vision}</p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* ================= COMPANY DETAILS ================= */}

            <section className="profile-card">
              <div className="section-heading">
                <div>
                  <h3>Company Information</h3>
                  <p>General company information</p>
                </div>

                <FileText size={19} />
              </div>

              <div className="form-grid">
                <FormField
                  label="Company Name"
                  name="companyName"
                  value={formData.companyName}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.companyName}
                />

                <FormField
                  label="Industry"
                  name="industry"
                  value={formData.industry}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.industry}
                />

                <FormField
                  label="Company Size"
                  name="companySize"
                  value={formData.companySize}
                  isEditing={isEditing}
                  onChange={handleChange}
                />

                <FormField
                  label="Founded Year"
                  name="foundedYear"
                  value={formData.foundedYear}
                  isEditing={isEditing}
                  onChange={handleChange}
                />

                <FormField
                  label="Company Email"
                  name="email"
                  value={formData.email}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.email}
                  type="email"
                />

                <FormField
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.phone}
                />

                <FormField
                  label="Website"
                  name="website"
                  value={formData.website}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.website}
                  className="full-width"
                />
              </div>
            </section>

            {/* ================= LOCATION ================= */}

            <section className="profile-card">
              <div className="section-heading">
                <div>
                  <h3>Office Location</h3>
                  <p>Registered company location</p>
                </div>

                <MapPin size={19} />
              </div>

              <div className="form-grid">
                <FormField
                  label="Address"
                  name="address"
                  value={formData.address}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.address}
                  className="full-width"
                />

                <FormField
                  label="City"
                  name="city"
                  value={formData.city}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.city}
                />

                <FormField
                  label="State"
                  name="state"
                  value={formData.state}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.state}
                />

                <FormField
                  label="Country"
                  name="country"
                  value={formData.country}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.country}
                />

                <FormField
                  label="Pincode"
                  name="pincode"
                  value={formData.pincode}
                  isEditing={isEditing}
                  onChange={handleChange}
                  error={errors.pincode}
                />
              </div>
            </section>

            {/* ================= SOCIAL LINKS ================= */}

            <section className="profile-card">
              <div className="section-heading">
                <div>
                  <h3>Social Media</h3>
                  <p>Company social media profiles</p>
                </div>

                <Globe size={19} />
              </div>

              <div className="social-list">
                <SocialField
                  icon={<BriefcaseBusiness size={18} />}
                  label="LinkedIn"
                  name="linkedin"
                  value={formData.linkedin}
                  isEditing={isEditing}
                  onChange={handleChange}
                />

                <SocialField
                  icon={<Users size={18} />}
                  label="Facebook"
                  name="facebook"
                  value={formData.facebook}
                  isEditing={isEditing}
                  onChange={handleChange}
                />

                <SocialField
                  icon={<Camera size={18} />}
                  label="Instagram"
                  name="instagram"
                  value={formData.instagram}
                  isEditing={isEditing}
                  onChange={handleChange}
                />
              </div>
            </section>
          </div>

          {/* ================= SIDEBAR ================= */}

          <aside className="sidebar">
            {/* CONTACT */}

            <section className="sidebar-card">
              <div className="sidebar-heading">
                <h3>Recruitment Contact</h3>
                <UserRound size={18} />
              </div>

              <div className="recruiter-profile">
                <div className="recruiter-avatar">
                  {getInitials(company.hrName)}
                </div>

                <div>
                  <strong>{company.hrName}</strong>
                  <span>HR / Recruitment Manager</span>
                </div>
              </div>

              <div className="contact-list">
                <a href={`mailto:${company.hrEmail}`}>
                  <Mail size={16} />
                  {company.hrEmail}
                </a>

                <a href={`tel:${company.hrPhone}`}>
                  <Phone size={16} />
                  {company.hrPhone}
                </a>
              </div>
            </section>

            {/* COMPANY CONTACT */}

            <section className="sidebar-card">
              <div className="sidebar-heading">
                <h3>Contact Information</h3>
                <Phone size={18} />
              </div>

              <div className="contact-info-item">
                <div className="contact-icon">
                  <Mail size={16} />
                </div>

                <div>
                  <span>Email</span>
                  <strong>{company.email}</strong>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-icon">
                  <Phone size={16} />
                </div>

                <div>
                  <span>Phone</span>
                  <strong>{company.phone}</strong>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-icon">
                  <MapPin size={16} />
                </div>

                <div>
                  <span>Location</span>
                  <strong>
                    {company.city}, {company.state}
                  </strong>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-icon">
                  <Globe size={16} />
                </div>

                <div>
                  <span>Website</span>
                  <strong className="break-text">
                    {company.website}
                  </strong>
                </div>
              </div>
            </section>

            {/* RECRUITMENT SUMMARY */}

            <section className="sidebar-card">
              <div className="sidebar-heading">
                <h3>Recruitment Summary</h3>
                <BriefcaseBusiness size={18} />
              </div>

              <div className="summary-row">
                <span>Active Jobs</span>
                <strong>{company.activeJobs}</strong>
              </div>

              <div className="summary-row">
                <span>Candidates Hired</span>
                <strong>{company.hiredCandidates}</strong>
              </div>

              <div className="summary-row">
                <span>Employees</span>
                <strong>{company.totalEmployees}</strong>
              </div>

              <div className="summary-row">
                <span>Experience</span>
                <strong>{company.yearsExperience}+ Years</strong>
              </div>
            </section>

            {/* VERIFICATION */}

            <section className="verification-card">
              <div className="verification-icon">
                <ShieldCheck size={21} />
              </div>

              <div>
                <strong>Verified Company</strong>

                <p>
                  Company information has been verified by the portal
                  administrator.
                </p>
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* ================= STYLES ================= */}

      <style>{`
        * {
          box-sizing: border-box;
        }

        .company-profile-page {
          min-height: 100vh;
          background: #f7f7f7;
          color: #111111;
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Arial,
            sans-serif;
        }

        button,
        input,
        textarea {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        /* HEADER */

        .company-header {
          background: #ffffff;
          border-bottom: 1px solid #e4e4e4;
          min-height: 94px;
          padding: 20px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .breadcrumb {
          display: flex;
          gap: 8px;
          align-items: center;
          color: #858585;
          font-size: 11px;
          margin-bottom: 6px;
        }

        .company-header h1 {
          margin: 0;
          font-size: 25px;
          letter-spacing: -0.6px;
        }

        .company-header p {
          margin: 5px 0 0;
          color: #777777;
          font-size: 12px;
        }

        .header-actions {
          display: flex;
          gap: 9px;
        }

        .edit-button,
        .save-button,
        .cancel-button {
          min-height: 40px;
          padding: 0 16px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
        }

        .edit-button,
        .save-button {
          background: #111111;
          border: 1px solid #111111;
          color: #ffffff;
        }

        .edit-button:hover,
        .save-button:hover {
          background: #2d2d2d;
        }

        .cancel-button {
          background: #ffffff;
          border: 1px solid #dcdcdc;
          color: #333333;
        }

        .cancel-button:hover {
          border-color: #111111;
        }

        /* SUCCESS */

        .success-message {
          width: min(1480px, calc(100% - 48px));
          margin: 18px auto 0;
          padding: 12px 15px;
          border: 1px solid #d8d8d8;
          background: #ffffff;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 12px;
          font-weight: 600;
        }

        /* MAIN */

        .company-container {
          width: min(1480px, calc(100% - 48px));
          margin: 0 auto;
          padding: 28px 0 60px;
        }

        /* HERO */

        .company-hero {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 15px;
          padding: 25px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 18px;
        }

        .company-brand {
          display: flex;
          align-items: center;
          gap: 18px;
          min-width: 0;
        }

        .company-logo-wrapper {
          position: relative;
          flex-shrink: 0;
        }

        .company-logo,
        .company-logo-image {
          width: 86px;
          height: 86px;
          border-radius: 15px;
        }

        .company-logo {
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          font-weight: 700;
        }

        .company-logo-image {
          object-fit: cover;
          border: 1px solid #dddddd;
        }

        .logo-upload-button {
          position: absolute;
          right: -7px;
          bottom: -7px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #ffffff;
          border: 1px solid #d5d5d5;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .logo-upload-button:hover {
          background: #111111;
          color: #ffffff;
        }

        .logo-upload-button input {
          display: none;
        }

        .company-title {
          min-width: 0;
        }

        .company-name-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .company-name-row h2 {
          margin: 0;
          font-size: 23px;
          letter-spacing: -0.4px;
        }

        .verified-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #dddddd;
          padding: 5px 9px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 700;
        }

        .company-tagline {
          color: #666666;
          font-size: 13px;
          margin: 7px 0 13px;
        }

        .company-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 17px;
        }

        .company-meta span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #777777;
          font-size: 11px;
        }

        .hero-website {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .hero-website a {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #111111;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
        }

        .hero-website a:hover {
          text-decoration: underline;
        }

        /* STATS */

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .stat-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 12px;
          padding: 17px;
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-card span {
          display: block;
          color: #888888;
          font-size: 10px;
          margin-bottom: 5px;
        }

        .stat-card strong {
          font-size: 20px;
          letter-spacing: -0.3px;
        }

        /* CONTENT */

        .content-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 18px;
          align-items: start;
        }

        .profile-card,
        .sidebar-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 14px;
          padding: 21px;
          margin-bottom: 18px;
        }

        .section-heading,
        .sidebar-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .section-heading h3,
        .sidebar-heading h3 {
          margin: 0;
          font-size: 16px;
        }

        .section-heading p {
          margin: 5px 0 0;
          color: #888888;
          font-size: 11px;
        }

        .section-heading > svg,
        .sidebar-heading > svg {
          color: #777777;
        }

        .description-text {
          margin: 0;
          color: #555555;
          line-height: 1.75;
          font-size: 13px;
        }

        /* MISSION */

        .mission-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }

        .mission-box {
          border: 1px solid #e4e4e4;
          border-radius: 11px;
          padding: 16px;
          display: flex;
          gap: 13px;
        }

        .mission-number {
          width: 35px;
          height: 35px;
          min-width: 35px;
          border-radius: 8px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
        }

        .mission-box h4 {
          margin: 0 0 7px;
          font-size: 13px;
        }

        .mission-box p {
          margin: 0;
          color: #666666;
          font-size: 11px;
          line-height: 1.65;
        }

        /* FORMS */

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .form-field {
          min-width: 0;
        }

        .form-field.full-width {
          grid-column: 1 / -1;
        }

        .form-field label,
        .form-group label {
          display: block;
          margin-bottom: 7px;
          color: #444444;
          font-size: 11px;
          font-weight: 700;
        }

        .field-value {
          min-height: 40px;
          border: 1px solid #eeeeee;
          background: #fafafa;
          border-radius: 8px;
          padding: 10px 11px;
          color: #333333;
          font-size: 12px;
          display: flex;
          align-items: center;
          word-break: break-word;
        }

        .form-field input,
        .form-group textarea,
        .mission-box textarea {
          width: 100%;
          border: 1px solid #dddddd;
          border-radius: 8px;
          padding: 10px 11px;
          outline: none;
          background: #ffffff;
          color: #111111;
          font-size: 12px;
          resize: vertical;
        }

        .form-field input {
          min-height: 40px;
        }

        .form-field input:focus,
        .form-group textarea:focus,
        .mission-box textarea:focus {
          border-color: #111111;
        }

        .error-text {
          display: block;
          color: #555555;
          margin-top: 5px;
          font-size: 10px;
        }

        .form-group small {
          display: block;
          text-align: right;
          color: #999999;
          font-size: 10px;
          margin-top: 5px;
        }

        /* SOCIAL */

        .social-list {
          display: grid;
          gap: 11px;
        }

        .social-field {
          display: flex;
          align-items: center;
          gap: 11px;
          border: 1px solid #e3e3e3;
          border-radius: 10px;
          padding: 11px;
        }

        .social-icon {
          width: 37px;
          height: 37px;
          border-radius: 8px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .social-content {
          flex: 1;
          min-width: 0;
        }

        .social-content label {
          display: block;
          color: #888888;
          font-size: 10px;
          margin-bottom: 4px;
        }

        .social-content input,
        .social-content a {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #333333;
          font-size: 11px;
          text-decoration: none;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .social-content a:hover {
          text-decoration: underline;
        }

        /* SIDEBAR */

        .sidebar {
          position: sticky;
          top: 18px;
        }

        .sidebar-card {
          padding: 18px;
        }

        .sidebar-heading {
          padding-bottom: 13px;
          border-bottom: 1px solid #eeeeee;
          margin-bottom: 16px;
        }

        .recruiter-profile {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 17px;
        }

        .recruiter-avatar {
          width: 45px;
          height: 45px;
          min-width: 45px;
          background: #111111;
          color: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
        }

        .recruiter-profile strong {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .recruiter-profile span {
          display: block;
          color: #888888;
          font-size: 10px;
        }

        .contact-list {
          display: grid;
          gap: 9px;
        }

        .contact-list a {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #555555;
          text-decoration: none;
          font-size: 10px;
          word-break: break-word;
        }

        .contact-list a:hover {
          color: #111111;
        }

        .contact-info-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 9px 0;
        }

        .contact-icon {
          width: 32px;
          height: 32px;
          border: 1px solid #e2e2e2;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .contact-info-item span {
          display: block;
          color: #999999;
          font-size: 9px;
          margin-bottom: 4px;
        }

        .contact-info-item strong {
          display: block;
          color: #333333;
          font-size: 10px;
          line-height: 1.5;
        }

        .break-text {
          word-break: break-word;
        }

        /* SUMMARY */

        .summary-row {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 10px 0;
          border-bottom: 1px solid #eeeeee;
        }

        .summary-row:last-child {
          border-bottom: 0;
          padding-bottom: 0;
        }

        .summary-row span {
          color: #888888;
          font-size: 10px;
        }

        .summary-row strong {
          font-size: 11px;
          text-align: right;
        }

        /* VERIFICATION */

        .verification-card {
          background: #111111;
          color: #ffffff;
          border-radius: 14px;
          padding: 17px;
          display: flex;
          gap: 11px;
        }

        .verification-icon {
          width: 39px;
          height: 39px;
          min-width: 39px;
          border: 1px solid #555555;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .verification-card strong {
          display: block;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .verification-card p {
          color: #bdbdbd;
          font-size: 10px;
          line-height: 1.5;
          margin: 0;
        }

        /* RESPONSIVE */

        @media (max-width: 1150px) {
          .content-grid {
            grid-template-columns: 1fr;
          }

          .sidebar {
            position: static;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 18px;
          }

          .sidebar-card {
            margin-bottom: 0;
          }

          .verification-card {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 900px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .company-hero {
            align-items: flex-start;
            flex-direction: column;
          }

          .hero-website {
            align-self: flex-start;
          }

          .mission-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 700px) {
          .company-header {
            padding: 18px 16px;
            align-items: flex-start;
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions button {
            flex: 1;
          }

          .company-container {
            width: calc(100% - 24px);
            padding-top: 18px;
          }

          .success-message {
            width: calc(100% - 24px);
          }

          .company-brand {
            align-items: flex-start;
          }

          .company-logo,
          .company-logo-image {
            width: 68px;
            height: 68px;
          }

          .company-name-row h2 {
            font-size: 19px;
          }

          .company-meta {
            flex-direction: column;
            gap: 7px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .sidebar {
            grid-template-columns: 1fr;
          }

          .verification-card {
            grid-column: auto;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-field.full-width {
            grid-column: auto;
          }
        }

        @media (max-width: 480px) {
          .company-hero,
          .profile-card,
          .sidebar-card {
            padding: 15px;
          }

          .company-brand {
            flex-direction: column;
          }

          .hero-website {
            width: 100%;
          }

          .hero-website a {
            width: 100%;
            justify-content: center;
            border: 1px solid #dddddd;
            border-radius: 8px;
            padding: 9px;
          }

          .header-actions {
            flex-direction: column;
          }

          .header-actions button {
            width: 100%;
          }

          .mission-box {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

/* ================= FORM FIELD ================= */

const FormField = ({
  label,
  name,
  value,
  isEditing,
  onChange,
  error,
  type = "text",
  className = "",
}) => {
  return (
    <div className={`form-field ${className}`}>
      <label>{label}</label>

      {isEditing ? (
        <>
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={`Enter ${label.toLowerCase()}`}
          />

          {error && <small className="error-text">{error}</small>}
        </>
      ) : (
        <div className="field-value">{value || "Not provided"}</div>
      )}
    </div>
  );
};

/* ================= SOCIAL FIELD ================= */

const SocialField = ({
  icon,
  label,
  name,
  value,
  isEditing,
  onChange,
}) => {
  return (
    <div className="social-field">
      <div className="social-icon">{icon}</div>

      <div className="social-content">
        <label>{label}</label>

        {isEditing ? (
          <input
            type="url"
            name={name}
            value={value}
            onChange={onChange}
            placeholder={`Enter ${label} URL`}
          />
        ) : (
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
          >
            {value}
          </a>
        )}
      </div>

      {!isEditing && <ExternalLink size={14} />}
    </div>
  );
};

export default CompanyProfile;