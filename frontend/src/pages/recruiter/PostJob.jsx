import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  IndianRupee,
  MapPin,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import api from "../../api/axios";

const PostJob = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    jobType: "Full Time",
    experience: "",
    salary: "",
    vacancies: "1",
    deadline: "",
    description: "",
    responsibilities: "",
    requirements: "",
    education: "",
    skills: [],
    skillInput: "",
    status: "Active",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddSkill = () => {
    const skill = formData.skillInput.trim();

    if (!skill) return;

    const alreadyExists = formData.skills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    );

    if (alreadyExists) {
      setFormData((prev) => ({
        ...prev,
        skillInput: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
      skillInput: "",
    }));
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      handleAddSkill();
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      company: "",
      location: "",
      jobType: "Full Time",
      experience: "",
      salary: "",
      vacancies: "1",
      deadline: "",
      description: "",
      responsibilities: "",
      requirements: "",
      education: "",
      skills: [],
      skillInput: "",
      status: "Active",
    });

    setMessage("");
    setError("");
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      return "Please enter the job title.";
    }

    if (!formData.company.trim()) {
      return "Please enter the company name.";
    }

    if (!formData.location.trim()) {
      return "Please enter the job location.";
    }

    if (!formData.experience.trim()) {
      return "Please enter the required experience.";
    }

    if (!formData.description.trim()) {
      return "Please enter the job description.";
    }

    if (!formData.requirements.trim()) {
      return "Please enter the job requirements.";
    }

    if (formData.skills.length === 0) {
      return "Please add at least one required skill.";
    }

    return "";
  };

  const createJob = async (payload) => {
    const { company_name, ...jobData } = payload;
    await api.post("/recruiters/company/save/", {
      company_name,
    });
    const response = await api.post("/recruiters/jobs/create/", jobData);
    return response.data;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      return;
    }

    setLoading(true);

    const payload = {
      title: formData.title.trim(),
      job_title: formData.title.trim(),

      company_name: formData.company.trim(),

      location: formData.location.trim(),

      job_type: formData.jobType,
      work_mode: "onsite",
      experience_required: formData.experience.trim(),
      openings: Number(formData.vacancies) || 1,
      application_deadline: formData.deadline || null,

      description: [
        formData.description.trim(),
        formData.responsibilities.trim(),
        formData.requirements.trim(),
      ]
        .filter(Boolean)
        .join("\n\n"),
      education_required: formData.education.trim(),
      required_skills: formData.skills,
      status: formData.status.toLowerCase(),
    };

    try {
      await createJob(payload);

      setMessage("Job posted successfully.");

      setTimeout(() => {
        navigate("/recruiter/jobs");
      }, 900);
    } catch (err) {
      setError(
        err?.message ||
          "Unable to post the job. Please check your backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .post-job-page {
          width: 100%;
          min-height: 100%;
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

        .page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .header-left {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .back-button {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #ffffff;
          color: #374151;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .back-button:hover {
          background: #f3f4f6;
          border-color: #d1d5db;
        }

        .page-title {
          margin: 0;
          font-size: 27px;
          line-height: 1.2;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .page-subtitle {
          margin: 7px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .secondary-button,
        .primary-button {
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 0 15px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .secondary-button {
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #374151;
        }

        .secondary-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .primary-button {
          border: 1px solid #111827;
          background: #111827;
          color: #ffffff;
        }

        .primary-button:hover {
          background: #000000;
        }

        .primary-button:disabled,
        .secondary-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .message-box {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 15px;
          margin-bottom: 18px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.5;
        }

        .message-box.success {
          border: 1px solid #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }

        .message-box.error {
          border: 1px solid #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .form-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 20px;
          align-items: start;
        }

        .form-card,
        .side-card {
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
        }

        .form-card {
          overflow: hidden;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 18px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .section-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: #f3f4f6;
          color: #374151;
        }

        .section-title {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
        }

        .section-description {
          margin: 3px 0 0;
          color: #9ca3af;
          font-size: 11px;
        }

        .section-body {
          padding: 20px;
        }

        .form-section + .form-section {
          border-top: 1px solid #e5e7eb;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px 16px;
        }

        .form-group {
          min-width: 0;
        }

        .form-group.full {
          grid-column: 1 / -1;
        }

        .form-label {
          display: block;
          margin-bottom: 7px;
          color: #374151;
          font-size: 12px;
          font-weight: 650;
        }

        .required {
          color: #991b1b;
          margin-left: 2px;
        }

        .form-input,
        .form-select,
        .form-textarea {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          outline: none;
          background: #ffffff;
          color: #111827;
          font-family: inherit;
          font-size: 13px;
          transition: 0.2s ease;
        }

        .form-input,
        .form-select {
          height: 42px;
          padding: 0 12px;
        }

        .form-textarea {
          min-height: 125px;
          padding: 11px 12px;
          resize: vertical;
          line-height: 1.6;
        }

        .form-input:focus,
        .form-select:focus,
        .form-textarea:focus {
          border-color: #6b7280;
          box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.06);
        }

        .form-input::placeholder,
        .form-textarea::placeholder {
          color: #9ca3af;
        }

        .select-wrapper {
          position: relative;
        }

        .select-wrapper .form-select {
          appearance: none;
          padding-right: 38px;
        }

        .select-arrow {
          position: absolute;
          top: 50%;
          right: 12px;
          transform: translateY(-50%);
          pointer-events: none;
          color: #6b7280;
        }

        .input-with-icon {
          position: relative;
        }

        .input-with-icon > svg {
          position: absolute;
          top: 50%;
          left: 12px;
          transform: translateY(-50%);
          color: #9ca3af;
          pointer-events: none;
        }

        .input-with-icon .form-input {
          padding-left: 39px;
        }

        .textarea-help {
          margin-top: 6px;
          color: #9ca3af;
          font-size: 11px;
          line-height: 1.5;
        }

        .skills-input {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .skills-input .form-input {
          flex: 1;
        }

        .add-skill-button {
          height: 42px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #f9fafb;
          color: #374151;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .add-skill-button:hover {
          background: #f3f4f6;
        }

        .skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 10px;
        }

        .skill-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 8px 6px 10px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          background: #f9fafb;
          color: #374151;
          font-size: 11px;
          font-weight: 600;
        }

        .remove-skill {
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 4px;
          background: transparent;
          color: #9ca3af;
          cursor: pointer;
        }

        .remove-skill:hover {
          background: #e5e7eb;
          color: #111827;
        }

        .side-column {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .side-card {
          padding: 18px;
        }

        .side-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 15px;
          color: #111827;
          font-size: 14px;
          font-weight: 700;
        }

        .preview-card {
          overflow: hidden;
          padding: 0;
        }

        .preview-header {
          padding: 18px;
          border-bottom: 1px solid #e5e7eb;
        }

        .preview-label {
          margin-bottom: 9px;
          color: #9ca3af;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .preview-title {
          margin: 0;
          color: #111827;
          font-size: 17px;
          line-height: 1.35;
          font-weight: 700;
          word-break: break-word;
        }

        .preview-company {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 8px;
          color: #6b7280;
          font-size: 12px;
        }

        .preview-body {
          padding: 18px;
        }

        .preview-meta {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .preview-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #6b7280;
          font-size: 12px;
        }

        .preview-meta-item svg {
          color: #9ca3af;
          flex-shrink: 0;
        }

        .preview-divider {
          height: 1px;
          margin: 16px 0;
          background: #e5e7eb;
        }

        .preview-description {
          color: #6b7280;
          font-size: 12px;
          line-height: 1.65;
          display: -webkit-box;
          -webkit-line-clamp: 5;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .preview-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 12px;
        }

        .preview-skill {
          padding: 5px 7px;
          border-radius: 5px;
          background: #f3f4f6;
          color: #4b5563;
          font-size: 10px;
          font-weight: 600;
        }

        .status-options {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .status-option {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 11px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .status-option:hover {
          background: #f9fafb;
        }

        .status-option.active {
          border-color: #9ca3af;
          background: #f9fafb;
        }

        .status-option input {
          margin-top: 2px;
          accent-color: #111827;
        }

        .status-option-content strong {
          display: block;
          color: #374151;
          font-size: 12px;
        }

        .status-option-content span {
          display: block;
          margin-top: 2px;
          color: #9ca3af;
          font-size: 10px;
          line-height: 1.4;
        }

        .tips-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .tip-item {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #6b7280;
          font-size: 11px;
          line-height: 1.55;
        }

        .tip-check {
          flex-shrink: 0;
          margin-top: 1px;
          color: #166534;
        }

        .bottom-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          padding: 17px 20px;
          border-top: 1px solid #e5e7eb;
          background: #fafafa;
        }

        @media (max-width: 1000px) {
          .form-layout {
            grid-template-columns: 1fr;
          }

          .side-column {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .preview-card {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 750px) {
          .page-header {
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions button {
            flex: 1;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-group.full {
            grid-column: auto;
          }

          .side-column {
            display: flex;
          }
        }

        @media (max-width: 520px) {
          .page-title {
            font-size: 23px;
          }

          .section-header,
          .section-body {
            padding: 15px;
          }

          .header-left {
            gap: 10px;
          }

          .header-actions {
            flex-direction: column;
          }

          .header-actions button {
            width: 100%;
          }

          .skills-input {
            align-items: stretch;
            flex-direction: column;
          }

          .add-skill-button {
            width: 100%;
          }

          .bottom-actions {
            flex-direction: column-reverse;
          }

          .bottom-actions button {
            width: 100%;
          }
        }
      `}</style>

      <div className="page-header">
        <div className="header-left">
          <button
            type="button"
            className="back-button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <h1 className="page-title">Post a Job</h1>
            <p className="page-subtitle">
              Create a clear and detailed job listing to attract suitable
              candidates.
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={resetForm}
            disabled={loading}
          >
            <Trash2 size={15} />
            Clear
          </button>
        </div>
      </div>

      {message && (
        <div className="message-box success">
          <CheckCircle2 size={17} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="message-box error">
          <X size={17} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-layout">
          <div className="form-card">
            <section className="form-section">
              <div className="section-header">
                <div className="section-icon">
                  <BriefcaseBusiness size={17} />
                </div>

                <div>
                  <h2 className="section-title">Basic Job Information</h2>
                  <p className="section-description">
                    Add the main details of the position.
                  </p>
                </div>
              </div>

              <div className="section-body">
                <div className="form-grid">
                  <div className="form-group full">
                    <label className="form-label">
                      Job Title <span className="required">*</span>
                    </label>

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="e.g. Frontend Developer"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Company Name <span className="required">*</span>
                    </label>

                    <div className="input-with-icon">
                      <Building2 size={16} />

                      <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Enter company name"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Location <span className="required">*</span>
                    </label>

                    <div className="input-with-icon">
                      <MapPin size={16} />

                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g. Surat, Gujarat"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Job Type</label>

                    <div className="select-wrapper">
                      <select
                        name="jobType"
                        value={formData.jobType}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Remote">Remote</option>
                      </select>

                      <ChevronDown
                        className="select-arrow"
                        size={16}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Experience <span className="required">*</span>
                    </label>

                    <div className="select-wrapper">
                      <select
                        name="experience"
                        value={formData.experience}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">Select experience</option>
                        <option value="Fresher">Fresher</option>
                        <option value="0-1 Years">0-1 Years</option>
                        <option value="1-2 Years">1-2 Years</option>
                        <option value="2-3 Years">2-3 Years</option>
                        <option value="3-5 Years">3-5 Years</option>
                        <option value="5-8 Years">5-8 Years</option>
                        <option value="8+ Years">8+ Years</option>
                      </select>

                      <ChevronDown
                        className="select-arrow"
                        size={16}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Salary Range</label>

                    <div className="input-with-icon">
                      <IndianRupee size={15} />

                      <input
                        type="text"
                        name="salary"
                        value={formData.salary}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g. ₹3 - ₹5 LPA"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Number of Vacancies</label>

                    <input
                      type="number"
                      min="1"
                      name="vacancies"
                      value={formData.vacancies}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="1"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Application Deadline</label>

                    <input
                      type="date"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Education</label>

                    <input
                      type="text"
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="e.g. BCA / MCA / B.Tech"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="form-section">
              <div className="section-header">
                <div className="section-icon">
                  <FileText size={17} />
                </div>

                <div>
                  <h2 className="section-title">Job Description</h2>
                  <p className="section-description">
                    Explain the role and responsibilities clearly.
                  </p>
                </div>
              </div>

              <div className="section-body">
                <div className="form-grid">
                  <div className="form-group full">
                    <label className="form-label">
                      Job Description <span className="required">*</span>
                    </label>

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      className="form-textarea"
                      placeholder="Describe the role, purpose of the position and what the selected candidate will work on..."
                    />

                    <div className="textarea-help">
                      Keep the description clear, specific and easy for
                      candidates to understand.
                    </div>
                  </div>

                  <div className="form-group full">
                    <label className="form-label">
                      Key Responsibilities
                    </label>

                    <textarea
                      name="responsibilities"
                      value={formData.responsibilities}
                      onChange={handleChange}
                      className="form-textarea"
                      placeholder={
                        "Example:\n• Develop and maintain web applications\n• Work with the development team\n• Fix bugs and improve application performance"
                      }
                    />
                  </div>

                  <div className="form-group full">
                    <label className="form-label">
                      Requirements <span className="required">*</span>
                    </label>

                    <textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleChange}
                      className="form-textarea"
                      placeholder={
                        "Example:\n• Good knowledge of React\n• Understanding of REST APIs\n• Strong problem-solving skills"
                      }
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="form-section">
              <div className="section-header">
                <div className="section-icon">
                  <Plus size={17} />
                </div>

                <div>
                  <h2 className="section-title">Required Skills</h2>
                  <p className="section-description">
                    Add skills that candidates should have for this position.
                  </p>
                </div>
              </div>

              <div className="section-body">
                <div className="form-group">
                  <label className="form-label">
                    Skills <span className="required">*</span>
                  </label>

                  <div className="skills-input">
                    <input
                      type="text"
                      name="skillInput"
                      value={formData.skillInput}
                      onChange={handleChange}
                      onKeyDown={handleSkillKeyDown}
                      className="form-input"
                      placeholder="Type a skill and press Enter"
                    />

                    <button
                      type="button"
                      className="add-skill-button"
                      onClick={handleAddSkill}
                    >
                      <Plus size={14} />
                      Add Skill
                    </button>
                  </div>

                  {formData.skills.length > 0 && (
                    <div className="skills-list">
                      {formData.skills.map((skill) => (
                        <span className="skill-tag" key={skill}>
                          {skill}

                          <button
                            type="button"
                            className="remove-skill"
                            onClick={() => removeSkill(skill)}
                            aria-label={`Remove ${skill}`}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="textarea-help">
                    Suggested examples: React, JavaScript, Python, Django,
                    MongoDB, SQL, Git, HTML, CSS.
                  </div>
                </div>
              </div>
            </section>

            <div className="bottom-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                <Save size={15} />

                {loading ? "Posting Job..." : "Publish Job"}
              </button>
            </div>
          </div>

          <aside className="side-column">
            <div className="side-card preview-card">
              <div className="preview-header">
                <div className="preview-label">Live Preview</div>

                <h3 className="preview-title">
                  {formData.title || "Your Job Title"}
                </h3>

                <div className="preview-company">
                  <Building2 size={14} />
                  {formData.company || "Company Name"}
                </div>
              </div>

              <div className="preview-body">
                <div className="preview-meta">
                  <div className="preview-meta-item">
                    <MapPin size={14} />
                    {formData.location || "Job Location"}
                  </div>

                  <div className="preview-meta-item">
                    <BriefcaseBusiness size={14} />
                    {formData.jobType}
                  </div>

                  <div className="preview-meta-item">
                    <IndianRupee size={14} />
                    {formData.salary || "Salary not specified"}
                  </div>
                </div>

                <div className="preview-divider" />

                <div className="preview-description">
                  {formData.description ||
                    "Your job description will appear here after you start entering the job details."}
                </div>

                {formData.skills.length > 0 && (
                  <div className="preview-skills">
                    {formData.skills.slice(0, 6).map((skill) => (
                      <span className="preview-skill" key={skill}>
                        {skill}
                      </span>
                    ))}

                    {formData.skills.length > 6 && (
                      <span className="preview-skill">
                        +{formData.skills.length - 6}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="side-card">
              <h3 className="side-card-title">
                <CheckCircle2 size={16} />
                Publishing Status
              </h3>

              <div className="status-options">
                <label
                  className={`status-option ${
                    formData.status === "Active" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value="Active"
                    checked={formData.status === "Active"}
                    onChange={handleChange}
                  />

                  <span className="status-option-content">
                    <strong>Publish Immediately</strong>
                    <span>
                      Make this job visible to candidates after publishing.
                    </span>
                  </span>
                </label>

                <label
                  className={`status-option ${
                    formData.status === "Draft" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value="Draft"
                    checked={formData.status === "Draft"}
                    onChange={handleChange}
                  />

                  <span className="status-option-content">
                    <strong>Save as Draft</strong>
                    <span>
                      Keep the job private and finish it later.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <div className="side-card">
              <h3 className="side-card-title">
                <FileText size={16} />
                Posting Tips
              </h3>

              <ul className="tips-list">
                <li className="tip-item">
                  <CheckCircle2 className="tip-check" size={14} />
                  Use a specific job title that candidates can easily
                  understand.
                </li>

                <li className="tip-item">
                  <CheckCircle2 className="tip-check" size={14} />
                  Clearly mention responsibilities and required skills.
                </li>

                <li className="tip-item">
                  <CheckCircle2 className="tip-check" size={14} />
                  Include experience and education requirements where
                  applicable.
                </li>

                <li className="tip-item">
                  <CheckCircle2 className="tip-check" size={14} />
                  Keep salary and application deadline information accurate.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
};

export default PostJob;