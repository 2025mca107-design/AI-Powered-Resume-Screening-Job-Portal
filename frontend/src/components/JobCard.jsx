// ============================================================
// File: src/components/JobCard.jsx
// AI-Powered Resume Screening & Job Portal
// Responsive Black & White Job Card
// ============================================================

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Clock3,
  IndianRupee,
  Bookmark,
  BookmarkCheck,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Sparkles,
} from "lucide-react";

const JobCard = ({
  job = {},
  onApply,
  onSave,
  onViewDetails,
  isSaved: savedProp,
  showMatchScore = true,
  compact = false,
  className = "",
}) => {
  const navigate = useNavigate();

  // Support common backend field naming conventions.
  const jobId = job.id ?? job._id ?? job.job_id ?? "";
  const title = job.title ?? job.job_title ?? "Untitled Position";
  const company =
    job.company_name ??
    job.company?.name ??
    job.company ??
    job.employer_name ??
    "Company not specified";

  const location =
    job.location ??
    job.city ??
    job.job_location ??
    "Location not specified";

  const jobType =
    job.job_type ??
    job.employment_type ??
    job.type ??
    "Not specified";

  const experience =
    job.experience ??
    job.experience_required ??
    job.experience_level ??
    "";

  const salary =
    job.salary ??
    job.salary_range ??
    job.ctc ??
    "";

  const description =
    job.description ??
    job.job_description ??
    job.summary ??
    "";

  const skills = Array.isArray(job.skills)
    ? job.skills
    : Array.isArray(job.required_skills)
      ? job.required_skills
      : typeof job.skills === "string"
        ? job.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : [];

  const matchScore = Number(
    job.match_score ?? job.matchScore ?? job.ai_score ?? NaN
  );

  const postedDate =
    job.posted_date ??
    job.created_at ??
    job.postedAt ??
    "";

  const isRemote =
    Boolean(job.is_remote) ||
    String(location).toLowerCase().includes("remote") ||
    String(jobType).toLowerCase() === "remote";

  const [internalSaved, setInternalSaved] = useState(
    Boolean(savedProp ?? job.is_saved ?? job.isSaved)
  );

  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  const [applying, setApplying] = useState(false);

  // Keep the component synchronized when its parent changes saved state.
  useEffect(() => {
    if (savedProp !== undefined) {
      setInternalSaved(Boolean(savedProp));
    } else if (job.is_saved !== undefined || job.isSaved !== undefined) {
      setInternalSaved(Boolean(job.is_saved ?? job.isSaved));
    }
  }, [savedProp, job.is_saved, job.isSaved]);

  const saved = internalSaved;

  const formatSalary = (value) => {
    if (value === null || value === undefined || value === "") {
      return "Salary not disclosed";
    }

    if (typeof value === "number" && Number.isFinite(value)) {
      return `₹${value.toLocaleString("en-IN")}`;
    }

    if (typeof value === "string") {
      return value.trim() || "Salary not disclosed";
    }

    if (typeof value === "object") {
      const min = value.min ?? value.minimum;
      const max = value.max ?? value.maximum;
      const currency = value.currency || "₹";
      const period = value.period ? ` ${value.period}` : "";

      if (min != null && max != null) {
        return `${currency}${min} – ${currency}${max}${period}`;
      }

      if (min != null) return `From ${currency}${min}${period}`;
      if (max != null) return `Up to ${currency}${max}${period}`;
    }

    return "Salary not disclosed";
  };

  const formatDate = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return typeof value === "string" ? value : "";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const safeText = (value) =>
    typeof value === "string" || typeof value === "number"
      ? String(value).trim()
      : "";

  const handleSave = async () => {
    setFeedback({ type: "", message: "" });

    const nextSaved = !saved;

    try {
      if (typeof onSave === "function") {
        // The parent can persist the change to localStorage or the API.
        await onSave(job, nextSaved);
      } else {
        // Fallback for standalone use. Parent-managed data is recommended.
        const storageKey = "savedJobs";
        const raw = localStorage.getItem(storageKey);
        let savedJobs = [];

        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            savedJobs = Array.isArray(parsed) ? parsed : [];
          } catch {
            savedJobs = [];
          }
        }

        const existingIndex = savedJobs.findIndex(
          (item) =>
            String(item.id ?? item._id ?? item.job_id ?? "") ===
            String(jobId)
        );

        if (nextSaved) {
          if (existingIndex === -1) {
            savedJobs.unshift({
              ...job,
              id: jobId || `saved-${Date.now()}`,
              is_saved: true,
              saved_at: new Date().toISOString(),
            });
          }
        } else if (existingIndex !== -1) {
          savedJobs.splice(existingIndex, 1);
        }

        localStorage.setItem(storageKey, JSON.stringify(savedJobs));
      }

      setInternalSaved(nextSaved);

      setFeedback({
        type: "success",
        message: nextSaved
          ? "Job saved successfully."
          : "Job removed from saved jobs.",
      });
    } catch (error) {
      console.error("Unable to update saved job:", error);

      setFeedback({
        type: "error",
        message: "Could not update this saved job. Please try again.",
      });
    }
  };

  const handleViewDetails = () => {
    setFeedback({ type: "", message: "" });

    if (typeof onViewDetails === "function") {
      onViewDetails(job);
      return;
    }

    if (!jobId) {
      setFeedback({
        type: "error",
        message: "Job details are unavailable because this job has no ID.",
      });
      return;
    }

    navigate(`/jobs/${encodeURIComponent(String(jobId))}`);
  };

  const handleApply = async () => {
    setFeedback({ type: "", message: "" });

    if (job.is_active === false || job.is_open === false) {
      setFeedback({
        type: "error",
        message: "This job is no longer accepting applications.",
      });
      return;
    }

    if (typeof onApply === "function") {
      try {
        setApplying(true);
        await onApply(job);
      } catch (error) {
        console.error("Unable to start job application:", error);

        setFeedback({
          type: "error",
          message:
            error?.message || "Unable to start the application. Please try again.",
        });
      } finally {
        setApplying(false);
      }

      return;
    }

    if (!jobId) {
      setFeedback({
        type: "error",
        message: "Cannot apply because this job has no ID.",
      });
      return;
    }

    // Change this route if your application form uses another URL.
    navigate(`/jobs/${encodeURIComponent(String(jobId))}/apply`);
  };

  const isClosed =
    job.is_active === false ||
    job.is_open === false ||
    String(job.status ?? "").toLowerCase() === "closed";

  return (
    <article
      className={`jc-card ${compact ? "jc-card--compact" : ""} ${className}`}
    >
      <style>{`
        .jc-card {
          --jc-black: #111111;
          --jc-white: #ffffff;
          --jc-muted: #707070;
          --jc-border: #e7e7e7;
          --jc-soft: #f7f7f7;
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 24px;
          border: 1px solid var(--jc-border);
          border-radius: 16px;
          background: var(--jc-white);
          color: var(--jc-black);
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
          box-shadow: 0 3px 14px rgba(0, 0, 0, .025);
          transition: border-color 180ms ease, box-shadow 180ms ease,
            transform 180ms ease;
        }

        .jc-card *,
        .jc-card *::before,
        .jc-card *::after {
          box-sizing: border-box;
        }

        .jc-card:hover {
          border-color: #bcbcbc;
          box-shadow: 0 12px 32px rgba(0, 0, 0, .065);
          transform: translateY(-2px);
        }

        .jc-card--compact {
          padding: 18px;
          border-radius: 12px;
        }

        .jc-card__top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 14px;
        }

        .jc-card__identity {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          min-width: 0;
          flex: 1;
        }

        .jc-card__company-icon {
          display: grid;
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          place-items: center;
          border: 1px solid #e3e3e3;
          border-radius: 12px;
          background: #f5f5f5;
          color: #171717;
        }

        .jc-card__heading {
          min-width: 0;
          flex: 1;
        }

        .jc-card__title {
          margin: 1px 0 7px;
          color: #111;
          font-size: 18px;
          font-weight: 750;
          line-height: 1.4;
          letter-spacing: -.35px;
          overflow-wrap: anywhere;
        }

        .jc-card__company {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin: 0;
          color: #626262;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .jc-card__verified {
          display: inline-flex;
          color: #333;
        }

        .jc-card__save {
          display: grid;
          flex: 0 0 40px;
          width: 40px;
          height: 40px;
          place-items: center;
          border: 1px solid #e5e5e5;
          border-radius: 10px;
          background: #fff;
          color: #242424;
          cursor: pointer;
          transition: background 150ms ease, color 150ms ease,
            border-color 150ms ease;
        }

        .jc-card__save:hover,
        .jc-card__save--active {
          border-color: #111;
          background: #111;
          color: #fff;
        }

        .jc-card__save:focus-visible,
        .jc-card__button:focus-visible,
        .jc-card__details:focus-visible {
          outline: 3px solid #888;
          outline-offset: 3px;
        }

        .jc-card__badges {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-top: 19px;
        }

        .jc-card__badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          max-width: 100%;
          padding: 6px 10px;
          border: 1px solid #e5e5e5;
          border-radius: 6px;
          background: #f8f8f8;
          color: #353535;
          font-size: 11px;
          font-weight: 650;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }

        .jc-card__badge--match {
          border-color: #222;
          background: #111;
          color: #fff;
        }

        .jc-card__badge--closed {
          border-color: #d4d4d4;
          background: #ededed;
          color: #555;
        }

        .jc-card__description {
          display: -webkit-box;
          margin: 17px 0 0;
          overflow: hidden;
          color: #646464;
          font-size: 13px;
          line-height: 1.8;
          overflow-wrap: anywhere;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
        }

        .jc-card--compact .jc-card__description {
          -webkit-line-clamp: 2;
        }

        .jc-card__meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 18px;
          margin-top: 19px;
          padding-top: 17px;
          border-top: 1px solid #eeeeee;
        }

        .jc-card__meta-item {
          display: inline-flex;
          align-items: flex-start;
          gap: 7px;
          max-width: 100%;
          color: #5d5d5d;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .jc-card__meta-item svg {
          flex: 0 0 auto;
          margin-top: 2px;
          color: #252525;
        }

        .jc-card__salary {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 17px;
          color: #111;
          font-size: 15px;
          font-weight: 750;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .jc-card__salary svg {
          flex: 0 0 auto;
        }

        .jc-card__skills {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 17px;
        }

        .jc-card__skill {
          padding: 6px 9px;
          border: 1px solid #e5e5e5;
          border-radius: 6px;
          background: #fff;
          color: #505050;
          font-size: 11px;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }

        .jc-card__skill-more {
          color: #666;
          font-size: 11px;
          align-self: center;
        }

        .jc-card__footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: auto;
          padding-top: 23px;
        }

        .jc-card__posted {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #777;
          font-size: 11px;
          line-height: 1.5;
        }

        .jc-card__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          width: 100%;
        }

        .jc-card__button {
          display: inline-flex;
          flex: 1;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 43px;
          padding: 10px 14px;
          border: 1px solid #111;
          border-radius: 8px;
          background: #111;
          color: #fff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          text-align: center;
          cursor: pointer;
          transition: background 150ms ease, color 150ms ease,
            border-color 150ms ease;
        }

        .jc-card__button:hover:not(:disabled) {
          background: #333;
          border-color: #333;
        }

        .jc-card__button:disabled {
          cursor: not-allowed;
          opacity: .5;
        }

        .jc-card__details {
          display: inline-flex;
          flex: 1;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 43px;
          padding: 10px 14px;
          border: 1px solid #dedede;
          border-radius: 8px;
          background: #fff;
          color: #222;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: background 150ms ease, border-color 150ms ease;
        }

        .jc-card__details:hover {
          border-color: #111;
          background: #f4f4f4;
        }

        .jc-card__feedback {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          margin: 13px 0 0;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .jc-card__feedback svg {
          flex: 0 0 auto;
          margin-top: 2px;
        }

        .jc-card__feedback--success {
          color: #333;
        }

        .jc-card__feedback--error {
          color: #a12626;
        }

        @media (min-width: 600px) {
          .jc-card__actions {
            width: auto;
            min-width: 220px;
          }
        }

        @media (max-width: 420px) {
          .jc-card {
            padding: 17px;
          }

          .jc-card__company-icon {
            flex-basis: 42px;
            width: 42px;
            height: 42px;
          }

          .jc-card__title {
            font-size: 16px;
          }

          .jc-card__meta {
            flex-direction: column;
            gap: 10px;
          }

          .jc-card__footer {
            align-items: flex-start;
            flex-direction: column;
          }

          .jc-card__actions {
            width: 100%;
          }

          .jc-card__details,
          .jc-card__button {
            padding-inline: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .jc-card,
          .jc-card * {
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* Header */}
      <header className="jc-card__top">
        <div className="jc-card__identity">
          <div className="jc-card__company-icon" aria-hidden="true">
            <Building2 size={23} />
          </div>

          <div className="jc-card__heading">
            <h2 className="jc-card__title">{safeText(title)}</h2>

            <p className="jc-card__company">
              <span>{safeText(company)}</span>

              {job.is_verified === true && (
                <span
                  className="jc-card__verified"
                  title="Verified company"
                  aria-label="Verified company"
                >
                  <CheckCircle2 size={14} />
                </span>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          className={`jc-card__save ${saved ? "jc-card__save--active" : ""}`}
          onClick={handleSave}
          aria-label={saved ? "Remove saved job" : "Save job"}
          aria-pressed={saved}
          title={saved ? "Remove from saved jobs" : "Save this job"}
        >
          {saved ? (
            <BookmarkCheck size={18} aria-hidden="true" />
          ) : (
            <Bookmark size={18} aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Job labels */}
      <div className="jc-card__badges">
        {jobType && (
          <span className="jc-card__badge">
            <BriefcaseBusiness size={13} aria-hidden="true" />
            {safeText(jobType)}
          </span>
        )}

        {isRemote && (
          <span className="jc-card__badge">
            <MapPin size={13} aria-hidden="true" />
            Remote
          </span>
        )}

        {showMatchScore &&
          Number.isFinite(matchScore) &&
          matchScore >= 0 &&
          matchScore <= 100 && (
            <span className="jc-card__badge jc-card__badge--match">
              <Sparkles size={13} aria-hidden="true" />
              {matchScore}% Match
            </span>
          )}

        {isClosed && (
          <span className="jc-card__badge jc-card__badge--closed">
            Position Closed
          </span>
        )}
      </div>

      {/* Job description */}
      {description && (
        <p className="jc-card__description">{safeText(description)}</p>
      )}

      {/* Job details */}
      <div className="jc-card__meta">
        <span className="jc-card__meta-item">
          <MapPin size={15} aria-hidden="true" />
          {safeText(location)}
        </span>

        {experience && (
          <span className="jc-card__meta-item">
            <Clock3 size={15} aria-hidden="true" />
            {safeText(experience)}
          </span>
        )}
      </div>

      {/* Salary */}
      <div className="jc-card__salary">
        <IndianRupee size={17} aria-hidden="true" />
        <span>{formatSalary(salary)}</span>
      </div>

      {/* Required skills */}
      {skills.length > 0 && (
        <div className="jc-card__skills" aria-label="Required skills">
          {skills.slice(0, 4).map((skill, index) => (
            <span
              className="jc-card__skill"
              key={`${safeText(skill)}-${index}`}
            >
              {safeText(skill)}
            </span>
          ))}

          {skills.length > 4 && (
            <span className="jc-card__skill-more">
              +{skills.length - 4} more
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <footer className="jc-card__footer">
        {postedDate && (
          <span className="jc-card__posted">
            <CalendarDays size={13} aria-hidden="true" />
            Posted {formatDate(postedDate)}
          </span>
        )}

        <div className="jc-card__actions">
          <button
            type="button"
            className="jc-card__details"
            onClick={handleViewDetails}
          >
            View Details
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="jc-card__button"
            onClick={handleApply}
            disabled={applying || isClosed}
          >
            {applying ? "Please wait..." : isClosed ? "Closed" : "Apply Now"}
            {!applying && !isClosed && (
              <ArrowUpRight size={15} aria-hidden="true" />
            )}
          </button>
        </div>
      </footer>

      {/* Accessible action feedback */}
      {feedback.message && (
        <p
          className={`jc-card__feedback ${
            feedback.type === "error"
              ? "jc-card__feedback--error"
              : "jc-card__feedback--success"
          }`}
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {feedback.type === "error" ? (
            <CircleAlert size={15} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={15} aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </p>
      )}
    </article>
  );
};

export default JobCard;
