// File: frontend/src/components/ResumeCard.jsx

import React, { useMemo, useState } from "react";
import {
  FileText,
  File,
  FileCheck2,
  Download,
  Eye,
  Trash2,
  CalendarDays,
  UserRound,
  BriefcaseBusiness,
  Sparkles,
  Clock3,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  X,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

/* ==========================================================
   RESUME CARD
   AI-Powered Resume Screening & Job Portal
   - Responsive black-and-white design
   - Resume metadata and AI match score
   - View, download, and delete actions
   - Input validation and error handling
   - Optional parent callbacks for API integration
   - CSS included in this file
========================================================== */

const RESUME_CARD_CSS = `
  .rc-card,
  .rc-card * {
    box-sizing: border-box;
  }

  .rc-card {
    --rc-black: #111111;
    --rc-text: #292929;
    --rc-muted: #737373;
    --rc-border: #e7e7e7;
    --rc-surface: #f7f7f7;
    --rc-white: #ffffff;

    width: 100%;
    min-width: 0;
    padding: 22px;
    border: 1px solid var(--rc-border);
    border-radius: 15px;
    background: var(--rc-white);
    color: var(--rc-text);
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI",
      Roboto, Helvetica, Arial, sans-serif;
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.025);
    transition: border-color 180ms ease, box-shadow 180ms ease;
  }

  .rc-card:hover {
    border-color: #cccccc;
    box-shadow: 0 9px 26px rgba(0, 0, 0, 0.055);
  }

  .rc-card__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
  }

  .rc-card__identity {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    min-width: 0;
    flex: 1;
  }

  .rc-card__file-icon {
    width: 51px;
    height: 55px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #dedede;
    border-radius: 11px;
    background: #f5f5f5;
    color: var(--rc-black);
  }

  .rc-card__heading {
    min-width: 0;
    flex: 1;
  }

  .rc-card__name {
    margin: 1px 0 7px;
    color: var(--rc-black);
    font-size: 16px;
    line-height: 1.45;
    font-weight: 800;
    overflow-wrap: anywhere;
  }

  .rc-card__filename {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    color: var(--rc-muted);
    font-size: 12px;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .rc-card__filename-text {
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .rc-card__format {
    padding: 3px 6px;
    border: 1px solid #e5e5e5;
    border-radius: 5px;
    background: #fafafa;
    color: #555555;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .rc-card__menu-wrap {
    position: relative;
    flex-shrink: 0;
  }

  .rc-card__icon-button {
    width: 35px;
    height: 35px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: #666666;
    cursor: pointer;
    transition: background 150ms ease, color 150ms ease;
  }

  .rc-card__icon-button:hover {
    border-color: var(--rc-border);
    background: #f5f5f5;
    color: var(--rc-black);
  }

  .rc-card__icon-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .rc-card__menu {
    position: absolute;
    top: calc(100% + 5px);
    right: 0;
    z-index: 20;
    width: 175px;
    padding: 6px;
    border: 1px solid var(--rc-border);
    border-radius: 10px;
    background: #ffffff;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  }

  .rc-card__menu-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: #333333;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
  }

  .rc-card__menu-item:hover {
    background: #f4f4f4;
  }

  .rc-card__menu-item--danger {
    color: #a32323;
  }

  .rc-card__divider {
    height: 1px;
    margin: 5px 0;
    background: #eeeeee;
  }

  .rc-card__status-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 19px;
  }

  .rc-card__badge {
    min-height: 26px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px;
    border: 1px solid #e4e4e4;
    border-radius: 7px;
    background: #f7f7f7;
    color: #454545;
    font-size: 10px;
    font-weight: 750;
    line-height: 1.4;
    text-transform: capitalize;
  }

  .rc-card__badge--success {
    border-color: #d7e5d9;
    background: #f5faf5;
    color: #275b35;
  }

  .rc-card__badge--warning {
    border-color: #e9dfc9;
    background: #fcf9f1;
    color: #76551b;
  }

  .rc-card__badge--danger {
    border-color: #ead5d5;
    background: #fff7f7;
    color: #922c2c;
  }

  .rc-card__badge--neutral {
    border-color: #e5e5e5;
    background: #f6f6f6;
    color: #555555;
  }

  .rc-card__match {
    margin-top: 21px;
    padding: 15px;
    border: 1px solid var(--rc-border);
    border-radius: 11px;
    background: #fcfcfc;
  }

  .rc-card__match-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 11px;
  }

  .rc-card__match-label {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #555555;
    font-size: 11px;
    font-weight: 700;
  }

  .rc-card__match-value {
    color: var(--rc-black);
    font-size: 20px;
    font-weight: 850;
    letter-spacing: -0.6px;
    white-space: nowrap;
  }

  .rc-card__progress {
    width: 100%;
    height: 6px;
    overflow: hidden;
    border-radius: 20px;
    background: #e9e9e9;
  }

  .rc-card__progress-bar {
    height: 100%;
    border-radius: inherit;
    background: #171717;
    transition: width 250ms ease;
  }

  .rc-card__match-caption {
    margin: 9px 0 0;
    color: var(--rc-muted);
    font-size: 10px;
    line-height: 1.6;
  }

  .rc-card__details {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 15px;
    padding: 18px 0;
    border-bottom: 1px solid var(--rc-border);
  }

  .rc-card__detail {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    min-width: 0;
  }

  .rc-card__detail-icon {
    flex-shrink: 0;
    margin-top: 2px;
    color: #777777;
  }

  .rc-card__detail-content {
    min-width: 0;
  }

  .rc-card__detail-label {
    display: block;
    margin-bottom: 5px;
    color: var(--rc-muted);
    font-size: 10px;
    font-weight: 600;
  }

  .rc-card__detail-value {
    display: block;
    color: #303030;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }

  .rc-card__skills {
    padding-top: 16px;
  }

  .rc-card__section-title {
    margin: 0 0 10px;
    color: #5c5c5c;
    font-size: 11px;
    font-weight: 750;
  }

  .rc-card__skill-list {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .rc-card__skill {
    max-width: 100%;
    padding: 6px 9px;
    border: 1px solid #e5e5e5;
    border-radius: 6px;
    background: #ffffff;
    color: #414141;
    font-size: 10px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .rc-card__skill--more {
    background: #f4f4f4;
    color: #555555;
  }

  .rc-card__actions {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-top: 20px;
  }

  .rc-card__button {
    min-height: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 0 12px;
    border: 1px solid #111111;
    border-radius: 8px;
    background: #111111;
    color: #ffffff;
    font: inherit;
    font-size: 11px;
    font-weight: 750;
    text-decoration: none;
    cursor: pointer;
    transition: background 150ms ease, color 150ms ease;
  }

  .rc-card__button:hover {
    background: #333333;
  }

  .rc-card__button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .rc-card__button--secondary {
    flex: 1;
    border-color: #dedede;
    background: #ffffff;
    color: #222222;
  }

  .rc-card__button--secondary:hover {
    background: #f4f4f4;
  }

  .rc-card__button--icon {
    width: 40px;
    flex-shrink: 0;
    padding: 0;
    border-color: #dedede;
    background: #ffffff;
    color: #333333;
  }

  .rc-card__button--icon:hover {
    background: #f4f4f4;
  }

  .rc-card__message {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 11px;
    margin-top: 14px;
    border: 1px solid #e8d3d3;
    border-radius: 8px;
    background: #fff8f8;
    color: #8f2828;
    font-size: 11px;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .rc-card__message--success {
    border-color: #d5e5d8;
    background: #f6fbf6;
    color: #275b35;
  }

  .rc-card__message-icon {
    flex-shrink: 0;
    margin-top: 1px;
  }

  .rc-card__confirm {
    padding: 14px;
    margin-top: 15px;
    border: 1px solid #e6d3d3;
    border-radius: 10px;
    background: #fffafa;
  }

  .rc-card__confirm-title {
    margin: 0;
    color: #812828;
    font-size: 12px;
    font-weight: 800;
  }

  .rc-card__confirm-description {
    margin: 7px 0 12px;
    color: #6d5151;
    font-size: 11px;
    line-height: 1.6;
  }

  .rc-card__confirm-actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
  }

  .rc-card__confirm-button {
    min-height: 34px;
    padding: 0 11px;
    border: 1px solid #dedede;
    border-radius: 7px;
    background: #ffffff;
    color: #333333;
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }

  .rc-card__confirm-button--danger {
    border-color: #a32323;
    background: #a32323;
    color: #ffffff;
  }

  .rc-card__confirm-button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .rc-card__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (max-width: 540px) {
    .rc-card {
      padding: 16px;
      border-radius: 12px;
    }

    .rc-card__identity {
      gap: 10px;
    }

    .rc-card__file-icon {
      width: 43px;
      height: 47px;
    }

    .rc-card__name {
      font-size: 14px;
    }

    .rc-card__details {
      gap: 14px 10px;
    }

    .rc-card__actions {
      flex-wrap: wrap;
    }

    .rc-card__button--secondary {
      min-width: 0;
    }
  }

  @media (max-width: 360px) {
    .rc-card__details {
      grid-template-columns: 1fr;
    }

    .rc-card__actions {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 40px;
    }

    .rc-card__actions .rc-card__button--secondary {
      grid-column: 1 / -1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rc-card,
    .rc-card *,
    .rc-card *::before,
    .rc-card *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

function getResumeId(resume) {
  return resume?.id ?? resume?._id ?? resume?.resume_id ?? "";
}

function getResumeName(resume) {
  return (
    resume?.candidate_name ||
    resume?.full_name ||
    resume?.name ||
    resume?.user?.name ||
    "Unnamed Candidate"
  );
}

function getResumeFilename(resume) {
  return (
    resume?.filename ||
    resume?.file_name ||
    resume?.original_filename ||
    resume?.file?.name ||
    resume?.resume_file?.split("/")?.pop() ||
    "resume.pdf"
  );
}

function getFileExtension(filename) {
  const match = String(filename).match(/\.([a-z0-9]+)$/i);
  return match ? match[1].toUpperCase() : "FILE";
}

function getStatus(status) {
  const normalized = String(status || "pending")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (
    ["shortlisted", "approved", "selected", "accepted"].includes(
      normalized
    )
  ) {
    return {
      label: normalized.replace(/_/g, " "),
      type: "success",
    };
  }

  if (
    ["rejected", "declined", "failed"].includes(normalized)
  ) {
    return {
      label: normalized.replace(/_/g, " "),
      type: "danger",
    };
  }

  if (
    [
      "pending",
      "under_review",
      "processing",
      "in_review",
    ].includes(normalized)
  ) {
    return {
      label: normalized.replace(/_/g, " "),
      type: "warning",
    };
  }

  return {
    label: normalized.replace(/_/g, " ") || "pending",
    type: "neutral",
  };
}

function formatDate(value) {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function normalizeSkills(value) {
  if (Array.isArray(value)) {
    return value
      .map((skill) =>
        typeof skill === "string"
          ? skill.trim()
          : skill?.name || skill?.skill || ""
      )
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/[,|]/)
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  return [];
}

function getValidMatchScore(resume) {
  const raw =
    resume?.match_score ??
    resume?.ai_score ??
    resume?.match_percentage ??
    resume?.score;

  if (raw === null || raw === undefined || raw === "") {
    return null;
  }

  const score = Number(raw);

  if (!Number.isFinite(score) || score < 0 || score > 100) {
    return null;
  }

  return score;
}

function getSafeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const parsed = new URL(value, window.location.origin);

    if (!["http:", "https:", "blob:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
}

export default function ResumeCard({
  resume,
  onView,
  onDownload,
  onDelete,
  onRetry,
  showMatchScore = true,
  showSkills = true,
  compact = false,
  className = "",
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busyAction, setBusyAction] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const validResume = resume && typeof resume === "object";
  const resumeId = validResume ? getResumeId(resume) : "";
  const candidateName = validResume
    ? getResumeName(resume)
    : "Resume unavailable";
  const filename = validResume
    ? getResumeFilename(resume)
    : "resume.pdf";

  const status = getStatus(resume?.status);
  const matchScore = getValidMatchScore(resume);

  const skills = useMemo(
    () =>
      normalizeSkills(
        resume?.skills ||
          resume?.extracted_skills ||
          resume?.technical_skills
      ),
    [
      resume?.skills,
      resume?.extracted_skills,
      resume?.technical_skills,
    ]
  );

  const fileUrl = getSafeHttpUrl(
    resume?.file_url ||
      resume?.download_url ||
      resume?.resume_url ||
      resume?.url ||
      resume?.file
  );

  const uploadedAt =
    resume?.uploaded_at ||
    resume?.created_at ||
    resume?.upload_date ||
    resume?.updated_at;

  const jobTitle =
    resume?.job_title ||
    resume?.position ||
    resume?.applied_job?.title ||
    resume?.job?.title ||
    "";

  const experience =
    resume?.experience ||
    resume?.years_of_experience ||
    resume?.experience_years;

  const experienceLabel =
    experience !== undefined &&
    experience !== null &&
    String(experience).trim() !== ""
      ? typeof experience === "number"
        ? `${experience} ${experience === 1 ? "year" : "years"}`
        : String(experience)
      : "Not provided";

  const rootClass = [
    "rc-card",
    compact ? "rc-card--compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  async function runAction(action, callback, fallback) {
    setError("");
    setSuccess("");
    setMenuOpen(false);
    setBusyAction(action);

    try {
      if (typeof callback === "function") {
        await callback(resume);
      } else if (typeof fallback === "function") {
        await fallback();
      } else {
        throw new Error(
          `The ${action} action is not configured. Connect the appropriate callback.`
        );
      }

      if (action !== "delete") {
        setSuccess(
          action === "download"
            ? "Download started."
            : action === "view"
              ? "Resume opened."
              : "Action completed."
        );
      }

      if (action === "delete") {
        setConfirmDelete(false);
      }
    } catch (err) {
      console.error(`Resume ${action} failed:`, err);
      setError(
        err?.message ||
          `Unable to ${action} this resume. Please try again.`
      );
    } finally {
      setBusyAction("");
    }
  }

  async function defaultView() {
    if (!fileUrl) {
      throw new Error("No valid resume file URL is available.");
    }

    const openedWindow = window.open(
      fileUrl,
      "_blank",
      "noopener,noreferrer"
    );

    if (!openedWindow) {
      throw new Error(
        "The browser blocked the resume window. Allow pop-ups and try again."
      );
    }
  }

  async function defaultDownload() {
    if (!fileUrl) {
      throw new Error("No valid resume download URL is available.");
    }

    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function handleView() {
    runAction("view", onView, defaultView);
  }

  function handleDownload() {
    runAction("download", onDownload, defaultDownload);
  }

  function handleDelete() {
    if (typeof onDelete !== "function") {
      setError(
        "Delete is not configured. Connect onDelete to your backend API."
      );
      setConfirmDelete(false);
      return;
    }

    if (!resumeId) {
      setError("Cannot delete this resume because its ID is missing.");
      setConfirmDelete(false);
      return;
    }

    runAction("delete", onDelete);
  }

  function handleRetry() {
    if (typeof onRetry !== "function") {
      setError("Retry is not configured for this resume.");
      return;
    }

    runAction("retry", onRetry);
  }

  if (!validResume) {
    return (
      <>
        <style>{RESUME_CARD_CSS}</style>
        <section className="rc-card" role="alert">
          <div className="rc-card__message">
            <AlertCircle size={17} className="rc-card__message-icon" />
            Invalid resume data. Please check the API response or
            component props.
          </div>
        </section>
      </>
    );
  }

  const isBusy = Boolean(busyAction);

  return (
    <>
      <style>{RESUME_CARD_CSS}</style>

      <article className={rootClass}>
        {/* Header */}
        <header className="rc-card__header">
          <div className="rc-card__identity">
            <div className="rc-card__file-icon" aria-hidden="true">
              <FileText size={27} strokeWidth={1.7} />
            </div>

            <div className="rc-card__heading">
              <h3 className="rc-card__name">{candidateName}</h3>

              <div className="rc-card__filename">
                <File size={13} aria-hidden="true" />
                <span className="rc-card__filename-text">
                  {filename}
                </span>
                <span className="rc-card__format">
                  {getFileExtension(filename)}
                </span>
              </div>
            </div>
          </div>

          <div className="rc-card__menu-wrap">
            <button
              type="button"
              className="rc-card__icon-button"
              aria-label="Open resume actions"
              aria-expanded={menuOpen}
              disabled={isBusy}
              onClick={() => {
                setMenuOpen((previous) => !previous);
                setError("");
                setSuccess("");
              }}
            >
              <MoreVertical size={19} aria-hidden="true" />
            </button>

            {menuOpen && (
              <div className="rc-card__menu">
                <button
                  type="button"
                  className="rc-card__menu-item"
                  onClick={handleView}
                  disabled={isBusy}
                >
                  <Eye size={15} />
                  View resume
                </button>

                <button
                  type="button"
                  className="rc-card__menu-item"
                  onClick={handleDownload}
                  disabled={isBusy}
                >
                  <Download size={15} />
                  Download
                </button>

                <div className="rc-card__divider" />

                <button
                  type="button"
                  className="rc-card__menu-item rc-card__menu-item--danger"
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmDelete(true);
                    setError("");
                    setSuccess("");
                  }}
                  disabled={isBusy}
                >
                  <Trash2 size={15} />
                  Delete resume
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Status */}
        <div className="rc-card__status-row">
          <span
            className={`rc-card__badge rc-card__badge--${status.type}`}
          >
            {status.type === "success" ? (
              <CheckCircle2 size={12} />
            ) : status.type === "warning" ? (
              <Clock3 size={12} />
            ) : status.type === "danger" ? (
              <AlertCircle size={12} />
            ) : (
              <FileCheck2 size={12} />
            )}

            {status.label}
          </span>

          {resume?.processing_status && (
            <span className="rc-card__badge rc-card__badge--neutral">
              {String(resume.processing_status).replace(/_/g, " ")}
            </span>
          )}
        </div>

        {/* AI match score */}
        {showMatchScore && (
          <section
            className="rc-card__match"
            aria-label="AI resume match score"
          >
            <div className="rc-card__match-top">
              <span className="rc-card__match-label">
                <Sparkles size={14} aria-hidden="true" />
                AI Match Score
              </span>

              <span className="rc-card__match-value">
                {matchScore === null ? "N/A" : `${matchScore}%`}
              </span>
            </div>

            <div
              className="rc-card__progress"
              role="progressbar"
              aria-label="AI match score"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={matchScore ?? 0}
              aria-valuetext={
                matchScore === null
                  ? "AI match score not available"
                  : `${matchScore}% match`
              }
            >
              <div
                className="rc-card__progress-bar"
                style={{ width: `${matchScore ?? 0}%` }}
              />
            </div>

            <p className="rc-card__match-caption">
              {matchScore === null
                ? "A valid AI score has not been provided."
                : "AI-generated score based on the available matching data."}
            </p>
          </section>
        )}

        {/* Resume metadata */}
        {!compact && (
          <section
            className="rc-card__details"
            aria-label="Resume details"
          >
            <div className="rc-card__detail">
              <CalendarDays
                className="rc-card__detail-icon"
                size={15}
                aria-hidden="true"
              />
              <div className="rc-card__detail-content">
                <span className="rc-card__detail-label">
                  Uploaded on
                </span>
                <span className="rc-card__detail-value">
                  {formatDate(uploadedAt)}
                </span>
              </div>
            </div>

            <div className="rc-card__detail">
              <UserRound
                className="rc-card__detail-icon"
                size={15}
                aria-hidden="true"
              />
              <div className="rc-card__detail-content">
                <span className="rc-card__detail-label">
                  Experience
                </span>
                <span className="rc-card__detail-value">
                  {experienceLabel}
                </span>
              </div>
            </div>

            {jobTitle && (
              <div className="rc-card__detail">
                <BriefcaseBusiness
                  className="rc-card__detail-icon"
                  size={15}
                  aria-hidden="true"
                />
                <div className="rc-card__detail-content">
                  <span className="rc-card__detail-label">
                    Applied position
                  </span>
                  <span className="rc-card__detail-value">
                    {jobTitle}
                  </span>
                </div>
              </div>
            )}

            {resume?.email && (
              <div className="rc-card__detail">
                <UserRound
                  className="rc-card__detail-icon"
                  size={15}
                  aria-hidden="true"
                />
                <div className="rc-card__detail-content">
                  <span className="rc-card__detail-label">
                    Email
                  </span>
                  <span className="rc-card__detail-value">
                    {resume.email}
                  </span>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Skills */}
        {showSkills && skills.length > 0 && (
          <section className="rc-card__skills">
            <h4 className="rc-card__section-title">
              Extracted Skills
            </h4>

            <div className="rc-card__skill-list">
              {skills.slice(0, 6).map((skill, index) => (
                <span
                  className="rc-card__skill"
                  key={`${skill}-${index}`}
                >
                  {skill}
                </span>
              ))}

              {skills.length > 6 && (
                <span className="rc-card__skill rc-card__skill--more">
                  +{skills.length - 6} more
                </span>
              )}
            </div>
          </section>
        )}

        {/* Actions */}
        <div className="rc-card__actions">
          <button
            type="button"
            className="rc-card__button rc-card__button--secondary"
            onClick={handleView}
            disabled={isBusy}
          >
            {busyAction === "view" ? (
              <RefreshCw size={15} />
            ) : (
              <Eye size={15} />
            )}
            {busyAction === "view" ? "Opening..." : "View Resume"}
            {busyAction !== "view" && (
              <ExternalLink size={13} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="rc-card__button rc-card__button--icon"
            aria-label="Download resume"
            title="Download resume"
            onClick={handleDownload}
            disabled={isBusy}
          >
            {busyAction === "download" ? (
              <RefreshCw size={16} />
            ) : (
              <Download size={16} />
            )}
          </button>
        </div>

        {/* Optional retry for failed processing */}
        {String(resume?.processing_status || "").toLowerCase() ===
          "failed" &&
          typeof onRetry === "function" && (
            <button
              type="button"
              className="rc-card__button rc-card__button--secondary"
              style={{ width: "100%", marginTop: 10 }}
              onClick={handleRetry}
              disabled={isBusy}
            >
              <RefreshCw size={15} />
              {busyAction === "retry"
                ? "Retrying..."
                : "Retry Processing"}
            </button>
          )}

        {/* Accessible action feedback */}
        {error && (
          <div className="rc-card__message" role="alert">
            <AlertCircle
              size={16}
              className="rc-card__message-icon"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {success && !error && (
          <div
            className="rc-card__message rc-card__message--success"
            role="status"
            aria-live="polite"
          >
            <CheckCircle2
              size={16}
              className="rc-card__message-icon"
              aria-hidden="true"
            />
            <span>{success}</span>
          </div>
        )}

        {/* Delete confirmation */}
        {confirmDelete && (
          <section
            className="rc-card__confirm"
            aria-label="Confirm resume deletion"
          >
            <h4 className="rc-card__confirm-title">
              Delete this resume?
            </h4>

            <p className="rc-card__confirm-description">
              This action may permanently remove the resume from your
              account. Continue only if you are sure.
            </p>

            <div className="rc-card__confirm-actions">
              <button
                type="button"
                className="rc-card__confirm-button"
                onClick={() => setConfirmDelete(false)}
                disabled={isBusy}
              >
                Cancel
              </button>

              <button
                type="button"
                className="rc-card__confirm-button rc-card__confirm-button--danger"
                onClick={handleDelete}
                disabled={isBusy}
              >
                {busyAction === "delete"
                  ? "Deleting..."
                  : "Yes, delete"}
              </button>
            </div>
          </section>
        )}
      </article>
    </>
  );
}
