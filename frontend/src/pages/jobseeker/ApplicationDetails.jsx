import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Download,
  CircleAlert,
  Sparkles,
  UserRound,
  XCircle,
  Loader2,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeStatus(value) {
  const status = String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ");

  if (status.includes("shortlist") || status.includes("selected")) {
    return "Shortlisted";
  }

  if (status.includes("reject") || status.includes("declined")) {
    return "Rejected";
  }

  if (status.includes("hire")) {
    return "Hired";
  }

  if (status.includes("interview")) {
    return "Interview";
  }

  if (status.includes("withdraw")) {
    return "Withdrawn";
  }

  if (status.includes("pending")) {
    return "Pending";
  }

  if (
    status.includes("review") ||
    status.includes("submitted") ||
    status.includes("applied") ||
    status.includes("processing")
  ) {
    return "Under Review";
  }

  return value ? String(value) : "Unknown";
}

function getStatusClass(status) {
  switch (normalizeStatus(status)) {
    case "Shortlisted":
      return "ad-status-shortlisted";
    case "Rejected":
      return "ad-status-rejected";
    case "Hired":
      return "ad-status-hired";
    case "Interview":
      return "ad-status-interview";
    case "Withdrawn":
      return "ad-status-withdrawn";
    case "Pending":
      return "ad-status-pending";
    default:
      return "ad-status-review";
  }
}

function getStatusIcon(status) {
  switch (normalizeStatus(status)) {
    case "Rejected":
    case "Withdrawn":
      return <XCircle size={16} />;
    case "Shortlisted":
    case "Hired":
      return <CheckCircle2 size={16} />;
    case "Interview":
      return <CalendarDays size={16} />;
    default:
      return <Clock3 size={16} />;
  }
}

function getErrorMessage(data, fallback) {
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.message === "string") return data.message;
  if (typeof data?.error === "string") return data.error;

  if (data && typeof data === "object") {
    const messages = Object.values(data)
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .filter((value) => typeof value === "string");

    if (messages.length) return messages.join(" ");
  }

  return fallback;
}

async function readResponse(response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export default function ApplicationDetails() {
  const navigate = useNavigate();
  const params = useParams();

  const applicationId =
    params.applicationId || params.id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const accessToken =
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    "";

  const getHeaders = useCallback(
    (includeJson = true) => {
      const headers = {};

      if (includeJson) {
        headers["Content-Type"] = "application/json";
      }

      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }

      return headers;
    },
    [accessToken]
  );

  const loadApplication = useCallback(async () => {
    if (!applicationId) {
      setApplication(null);
      setError("Application ID is missing from the URL.");
      setLoading(false);
      return;
    }

    const safeId = String(applicationId);

    // Prevent path injection through malformed route parameters.
    if (!/^[a-zA-Z0-9_-]+$/.test(safeId)) {
      setApplication(null);
      setError("Invalid application ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/applications/${encodeURIComponent(safeId)}/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            `Could not load application. Server returned ${response.status}.`
          )
        );
      }

      const result =
        data?.application ||
        data?.data ||
        data?.result ||
        data;

      if (!result || typeof result !== "object") {
        throw new Error("The server returned invalid application data.");
      }

      setApplication(result);
    } catch (err) {
      console.error("Application details error:", err);
      setApplication(null);
      setError(
        err.message ||
          "Unable to load application details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [applicationId, getHeaders]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const handleResumeDownload = async () => {
    const resume = application?.resume;

    const resumeUrl =
      (typeof resume === "string" ? resume : resume?.url) ||
      application?.resume_url ||
      application?.resume_file ||
      application?.resume_file_url;

    if (!resumeUrl) {
      setError("A resume file is not attached to this application.");
      return;
    }

    let resolvedUrl;

    try {
      resolvedUrl = new URL(
        resumeUrl,
        `${API_BASE_URL}/`
      );

      if (!["http:", "https:"].includes(resolvedUrl.protocol)) {
        throw new Error("Invalid resume URL.");
      }

      // Only allow the API host or same-origin URLs for authenticated downloads.
      const apiOrigin = new URL(API_BASE_URL).origin;

      if (
        resolvedUrl.origin !== apiOrigin &&
        resolvedUrl.origin !== window.location.origin
      ) {
        throw new Error(
          "The resume URL points to an external host. Open the resume link directly if you trust it."
        );
      }
    } catch (err) {
      setError(err.message || "The resume URL is invalid.");
      return;
    }

    setDownloading(true);
    setError("");

    let blobUrl = "";

    try {
      const response = await fetch(resolvedUrl.href, {
        method: "GET",
        headers: getHeaders(false),
      });

      if (!response.ok) {
        const data = await readResponse(response);
        throw new Error(
          getErrorMessage(data, "Resume download failed.")
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error("The downloaded resume file is empty.");
      }

      blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;

      const fileName =
        (typeof resume === "object" && resume?.name) ||
        application?.resume_name ||
        "Resume.pdf";

      link.download = String(fileName).replace(/[\\/:*?"<>|]/g, "_");

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Resume download error:", err);
      setError(err.message || "Unable to download the resume.");
    } finally {
      if (blobUrl) {
        window.setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
        }, 1000);
      }

      setDownloading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!applicationId) {
      setError("Application ID is missing.");
      setShowWithdrawModal(false);
      return;
    }

    setWithdrawLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/applications/${encodeURIComponent(
          applicationId
        )}/withdraw/`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({}),
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            `Unable to withdraw application (${response.status}).`
          )
        );
      }

      const updated =
        data?.application ||
        data?.data ||
        data;

      setApplication((previous) => ({
        ...previous,
        ...(updated && typeof updated === "object" ? updated : {}),
        status: updated?.status || "Withdrawn",
      }));

      setShowWithdrawModal(false);
    } catch (err) {
      console.error("Withdraw application error:", err);
      setError(
        err.message ||
          "Unable to withdraw your application. Please try again."
      );
      setShowWithdrawModal(false);
    } finally {
      setWithdrawLoading(false);
    }
  };

  const status = normalizeStatus(application?.status);

  const rawScore =
    application?.ai_match_score ??
    application?.match_score ??
    application?.ai_score;

  const score = Number(rawScore);

  const hasScore =
    rawScore !== null &&
    rawScore !== undefined &&
    rawScore !== "" &&
    Number.isFinite(score);

  const safeScore = hasScore
    ? Math.min(100, Math.max(0, score))
    : 0;

  const job = application?.job || {};
  const candidate = application?.candidate || {};
  const resume = application?.resume || {};

  const candidateName =
    candidate?.name ||
    [candidate?.first_name, candidate?.last_name]
      .filter(Boolean)
      .join(" ") ||
    application?.candidate_name ||
    application?.full_name ||
    "Applicant";

  const candidateEmail =
    candidate?.email ||
    application?.email ||
    application?.candidate_email ||
    "";

  const candidatePhone =
    candidate?.phone ||
    application?.phone ||
    application?.candidate_phone ||
    "";

  const resumeName =
    (typeof resume === "object" && resume?.name) ||
    application?.resume_name ||
    "Resume file";

  const canWithdraw = ![
    "Withdrawn",
    "Rejected",
    "Hired",
  ].includes(status);

  if (loading) {
    return (
      <div className="ad-page">
        <style>{styles}</style>

        <div className="ad-loading">
          <Loader2 className="ad-spin" size={34} />
          <h2>Loading Application</h2>
          <p>Please wait while your application details load.</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="ad-page">
        <style>{styles}</style>

        <div className="ad-empty-card">
          <div className="ad-empty-icon">
            <CircleAlert size={28} />
          </div>

          <h1>Application Details Unavailable</h1>

          <p>{error || "We could not find this application."}</p>

          <div className="ad-empty-actions">
            <button
              type="button"
              className="ad-primary-button"
              onClick={loadApplication}
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <button
              type="button"
              className="ad-outline-button"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={16} />
              Back to Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ad-page">
      <style>{styles}</style>

      <div className="ad-container">
        {/* Page header */}
        <header className="ad-top-header">
          <button
            type="button"
            className="ad-back-button"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
            <span>Back to Applications</span>
          </button>

          <div className="ad-application-number">
            Application ID:
            <strong>
              {application?.id || applicationId || "N/A"}
            </strong>
          </div>
        </header>

        {error && (
          <div className="ad-alert" role="alert">
            <CircleAlert size={18} />
            <span>{error}</span>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              Ã—
            </button>
          </div>
        )}

        {/* Job hero */}
        <section className="ad-hero-card">
          <div className="ad-hero-left">
            <div className="ad-company-logo">
              <Building2 size={29} />
            </div>

            <div className="ad-hero-title">
              <div className="ad-eyebrow">APPLICATION DETAILS</div>

              <h1>{job?.title || "Job Position"}</h1>

              <div className="ad-company-name">
                <Building2 size={16} />
                <span>{job?.company || job?.company_name || "Company not specified"}</span>
              </div>
            </div>
          </div>

          <div className="ad-hero-right">
            <div className={`ad-status-badge ${getStatusClass(status)}`}>
              {getStatusIcon(status)}
              {status}
            </div>

            <div className="ad-applied-date">
              Applied on{" "}
              <strong>
                {formatDate(
                  application?.applied_at ||
                    application?.created_at ||
                    application?.application_date
                )}
              </strong>
            </div>
          </div>
        </section>

        <div className="ad-content-grid">
          <main className="ad-main-column">
            {/* Job information */}
            <section className="ad-card">
              <div className="ad-section-heading">
                <div className="ad-section-icon">
                  <BriefcaseBusiness size={19} />
                </div>

                <div>
                  <h2>Job Information</h2>
                  <p>Details of the position you applied for.</p>
                </div>
              </div>

              <div className="ad-job-info-grid">
                <InfoItem
                  icon={<MapPin size={18} />}
                  label="Location"
                  value={job?.location || "Not specified"}
                />

                <InfoItem
                  icon={<BriefcaseBusiness size={18} />}
                  label="Job Type"
                  value={
                    job?.job_type ||
                    job?.employment_type ||
                    "Not specified"
                  }
                />

                <InfoItem
                  icon={<UserRound size={18} />}
                  label="Experience"
                  value={
                    job?.experience ||
                    job?.experience_required ||
                    "Not specified"
                  }
                />

                <InfoItem
                  icon={<IndianRupee size={18} />}
                  label="Salary"
                  value={
                    job?.salary ||
                    job?.salary_range ||
                    "Not specified"
                  }
                />
              </div>
            </section>

            {/* Description */}
            <section className="ad-card">
              <div className="ad-section-heading">
                <div className="ad-section-icon">
                  <FileText size={19} />
                </div>

                <div>
                  <h2>Job Description</h2>
                  <p>Description provided by the recruiter.</p>
                </div>
              </div>

              <div className="ad-description">
                {job?.description || "No job description is available."}
              </div>
            </section>

            {/* AI score */}
            <section className="ad-card">
              <div className="ad-section-heading">
                <div className="ad-section-icon">
                  <Sparkles size={19} />
                </div>

                <div>
                  <h2>AI Match Analysis</h2>
                  <p>Resume compatibility with this job.</p>
                </div>
              </div>

              {hasScore ? (
                <div className="ad-score-wrapper">
                  <div
                    className="ad-score-circle"
                    style={{
                      background: `conic-gradient(#111111 ${
                        safeScore * 3.6
                      }deg, #e9e9e9 0deg)`,
                    }}
                  >
                    <div className="ad-score-inner">
                      <strong>{safeScore}%</strong>
                      <span>Match</span>
                    </div>
                  </div>

                  <div className="ad-score-content">
                    <h3>AI Resume Match Score</h3>
                    <p>
                      This score represents the match value returned by
                      the server. It is not a guarantee of recruitment.
                    </p>

                    <div
                      className="ad-progress-background"
                      role="progressbar"
                      aria-label="AI resume match score"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={safeScore}
                    >
                      <div
                        className="ad-progress-fill"
                        style={{ width: `${safeScore}%` }}
                      />
                    </div>

                    <div className="ad-progress-labels">
                      <span>Match Score</span>
                      <strong>{safeScore}%</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ad-no-score">
                  <Sparkles size={20} />
                  <div>
                    <strong>Match score not available</strong>
                    <p>The server has not provided an AI match score for this application.</p>
                  </div>
                </div>
              )}
            </section>

            {/* Timeline */}
            <section className="ad-card">
              <div className="ad-section-heading">
                <div className="ad-section-icon">
                  <Clock3 size={19} />
                </div>

                <div>
                  <h2>Application Timeline</h2>
                  <p>Current progress of your application.</p>
                </div>
              </div>

              <div className="ad-timeline">
                <TimelineItem
                  active
                  title="Application Submitted"
                  detail={formatDateTime(
                    application?.applied_at ||
                      application?.created_at ||
                      application?.application_date
                  )}
                />

                <TimelineItem
                  active={status !== "Pending" && status !== "Under Review"}
                  title="Application Review"
                  detail="The recruiter is processing your application."
                />

                <TimelineItem
                  active={["Shortlisted", "Interview", "Hired"].includes(status)}
                  title="Interview / Shortlisting"
                  detail={
                    ["Shortlisted", "Interview"].includes(status)
                      ? "Your application has progressed to the next stage."
                      : "Waiting for the recruiter decision."
                  }
                />

                <TimelineItem
                  active={["Hired", "Rejected", "Withdrawn"].includes(status)}
                  title="Final Status"
                  detail={
                    status === "Hired"
                      ? "The application status is hired."
                      : status === "Rejected"
                        ? "The application has been rejected."
                        : status === "Withdrawn"
                          ? "The application has been withdrawn."
                          : "The final decision is pending."
                  }
                />
              </div>
            </section>
          </main>

          {/* Sidebar */}
          <aside className="ad-sidebar">
            <section className="ad-side-card">
              <div className="ad-side-heading">
                <UserRound size={18} />
                <h3>Applicant</h3>
              </div>

              <div className="ad-candidate-profile">
                <div className="ad-candidate-avatar">
                  <UserRound size={24} />
                </div>

                <div>
                  <strong>{candidateName}</strong>
                  <span>Job Applicant</span>
                </div>
              </div>

              <div className="ad-contact-list">
                <ContactItem
                  icon={<Mail size={16} />}
                  value={candidateEmail || "Email not available"}
                />

                <ContactItem
                  icon={<Phone size={16} />}
                  value={candidatePhone || "Phone not available"}
                />
              </div>
            </section>

            <section className="ad-side-card">
              <div className="ad-side-heading">
                <FileText size={18} />
                <h3>Submitted Resume</h3>
              </div>

              <div className="ad-resume-box">
                <div className="ad-resume-icon">
                  <FileText size={22} />
                </div>

                <div className="ad-resume-info">
                  <strong>{resumeName}</strong>
                  <span>Attached to your application</span>
                </div>
              </div>

              <button
                type="button"
                className="ad-outline-button ad-full-button"
                onClick={handleResumeDownload}
                disabled={downloading}
              >
                {downloading ? (
                  <Loader2 size={16} className="ad-spin" />
                ) : (
                  <Download size={16} />
                )}

                {downloading ? "Downloading..." : "Download Resume"}
              </button>
            </section>

            <section className="ad-side-card">
              <div className="ad-side-heading">
                <CircleAlert size={18} />
                <h3>Application Note</h3>
              </div>

              <p className="ad-recruiter-note">
                {application?.recruiter_note ||
                  application?.note ||
                  "No additional note has been provided by the recruiter."}
              </p>
            </section>

            {job?.application_url && (
              <section className="ad-side-card">
                <div className="ad-side-heading">
                  <ExternalLink size={18} />
                  <h3>External Job Page</h3>
                </div>

                <a
                  href={job.application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ad-primary-button ad-full-button"
                >
                  Open Job Page
                  <ExternalLink size={16} />
                </a>
              </section>
            )}

            {canWithdraw && (
              <button
                type="button"
                className="ad-withdraw-button"
                onClick={() => setShowWithdrawModal(true)}
              >
                Withdraw Application
              </button>
            )}
          </aside>
        </div>
      </div>

      {/* Withdraw confirmation modal */}
      {showWithdrawModal && (
        <div
          className="ad-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !withdrawLoading
            ) {
              setShowWithdrawModal(false);
            }
          }}
        >
          <section
            className="ad-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ad-withdraw-title"
          >
            <div className="ad-modal-icon">
              <CircleAlert size={25} />
            </div>

            <h2 id="ad-withdraw-title">Withdraw Application?</h2>

            <p>
              Are you sure you want to withdraw this application?
              You may not be able to reverse this action.
            </p>

            <div className="ad-modal-actions">
              <button
                type="button"
                className="ad-outline-button"
                onClick={() => setShowWithdrawModal(false)}
                disabled={withdrawLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="ad-primary-button"
                onClick={handleWithdraw}
                disabled={withdrawLoading}
              >
                {withdrawLoading ? (
                  <>
                    <Loader2 size={16} className="ad-spin" />
                    Processing...
                  </>
                ) : (
                  "Yes, Withdraw"
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="ad-info-item">
      {icon}

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function ContactItem({ icon, value }) {
  return (
    <div className="ad-contact-item">
      {icon}
      <span>{value}</span>
    </div>
  );
}

function TimelineItem({ active, title, detail }) {
  return (
    <div className={`ad-timeline-item ${active ? "is-active" : ""}`}>
      <div className="ad-timeline-dot">
        {active ? <CheckCircle2 size={17} /> : <Clock3 size={17} />}
      </div>

      <div className="ad-timeline-content">
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
    </div>
  );
}

const styles = `
  * {
    box-sizing: border-box;
  }

  .ad-page {
    min-height: 100vh;
    padding: 30px;
    background: #f6f6f6;
    color: #111;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
  }

  .ad-container {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
  }

  .ad-top-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    margin-bottom: 22px;
  }

  .ad-back-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    border: 0;
    background: transparent;
    color: #111;
    font-size: 14px;
    font-weight: 650;
    cursor: pointer;
  }

  .ad-back-button:hover {
    opacity: .65;
  }

  .ad-application-number {
    color: #777;
    font-size: 12px;
  }

  .ad-application-number strong {
    margin-left: 6px;
    color: #111;
    overflow-wrap: anywhere;
  }

  .ad-alert {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 13px 15px;
    margin-bottom: 18px;
    border: 1px solid #d4d4d4;
    border-radius: 10px;
    background: #fff;
    color: #333;
    font-size: 13px;
    line-height: 1.6;
  }

  .ad-alert > svg {
    flex-shrink: 0;
    margin-top: 2px;
  }

  .ad-alert span {
    flex: 1;
    overflow-wrap: anywhere;
  }

  .ad-alert button {
    border: 0;
    background: transparent;
    color: #555;
    font-size: 21px;
    cursor: pointer;
  }

  .ad-hero-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 25px;
    padding: 30px;
    margin-bottom: 22px;
    border-radius: 17px;
    background: #111;
    color: #fff;
  }

  .ad-hero-left {
    display: flex;
    align-items: center;
    gap: 17px;
    min-width: 0;
  }

  .ad-company-logo {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 62px;
    height: 62px;
    min-width: 62px;
    border-radius: 13px;
    background: #fff;
    color: #111;
  }

  .ad-hero-title {
    min-width: 0;
  }

  .ad-eyebrow {
    margin-bottom: 7px;
    color: #bdbdbd;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.5px;
  }

  .ad-hero-card h1 {
    margin: 0 0 8px;
    font-size: 27px;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }

  .ad-company-name {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #d0d0d0;
    font-size: 13px;
  }

  .ad-company-name span {
    overflow-wrap: anywhere;
  }

  .ad-hero-right {
    flex-shrink: 0;
    text-align: right;
  }

  .ad-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 12px;
    margin-bottom: 8px;
    border-radius: 99px;
    font-size: 12px;
    font-weight: 750;
  }

  .ad-status-review,
  .ad-status-pending,
  .ad-status-shortlisted,
  .ad-status-hired,
  .ad-status-interview {
    background: #fff;
    color: #111;
  }

  .ad-status-rejected,
  .ad-status-withdrawn {
    background: #444;
    color: #fff;
  }

  .ad-applied-date {
    color: #bdbdbd;
    font-size: 11px;
  }

  .ad-applied-date strong {
    color: #fff;
  }

  .ad-content-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 330px;
    align-items: start;
    gap: 22px;
  }

  .ad-main-column,
  .ad-sidebar {
    min-width: 0;
  }

  .ad-card,
  .ad-side-card {
    padding: 23px;
    margin-bottom: 20px;
    border: 1px solid #e4e4e4;
    border-radius: 15px;
    background: #fff;
    box-shadow: 0 2px 7px rgba(0,0,0,.015);
  }

  .ad-section-heading {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 22px;
  }

  .ad-section-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 39px;
    height: 39px;
    min-width: 39px;
    border-radius: 10px;
    background: #f0f0f0;
  }

  .ad-section-heading h2 {
    margin: 1px 0 5px;
    font-size: 17px;
    line-height: 1.35;
  }

  .ad-section-heading p {
    margin: 0;
    color: #777;
    font-size: 12px;
    line-height: 1.5;
  }

  .ad-job-info-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 13px;
  }

  .ad-info-item {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    min-width: 0;
    padding: 14px;
    border: 1px solid #ededed;
    border-radius: 10px;
  }

  .ad-info-item > svg {
    flex-shrink: 0;
    margin-top: 2px;
    color: #555;
  }

  .ad-info-item > div {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .ad-info-item span {
    color: #858585;
    font-size: 11px;
  }

  .ad-info-item strong {
    color: #111;
    font-size: 13px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  .ad-description {
    color: #555;
    font-size: 13px;
    line-height: 1.85;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }

  .ad-score-wrapper {
    display: flex;
    align-items: center;
    gap: 24px;
  }

  .ad-score-circle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 112px;
    height: 112px;
    min-width: 112px;
    border-radius: 50%;
  }

  .ad-score-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: #fff;
  }

  .ad-score-inner strong {
    font-size: 23px;
    font-weight: 800;
  }

  .ad-score-inner span {
    margin-top: 2px;
    color: #777;
    font-size: 11px;
  }

  .ad-score-content {
    flex: 1;
    min-width: 0;
  }

  .ad-score-content h3 {
    margin: 0 0 7px;
    font-size: 15px;
  }

  .ad-score-content p {
    margin: 0 0 16px;
    color: #777;
    font-size: 12px;
    line-height: 1.65;
  }

  .ad-progress-background {
    height: 8px;
    width: 100%;
    overflow: hidden;
    border-radius: 99px;
    background: #e8e8e8;
  }

  .ad-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: #111;
    transition: width .4s ease;
  }

  .ad-progress-labels {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-top: 7px;
    color: #777;
    font-size: 11px;
  }

  .ad-progress-labels strong {
    color: #111;
  }

  .ad-no-score {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    border: 1px solid #e6e6e6;
    border-radius: 10px;
    background: #fafafa;
  }

  .ad-no-score > svg {
    flex-shrink: 0;
  }

  .ad-no-score strong {
    font-size: 13px;
  }

  .ad-no-score p {
    margin: 6px 0 0;
    color: #777;
    font-size: 12px;
    line-height: 1.6;
  }

  .ad-timeline {
    padding-left: 6px;
  }

  .ad-timeline-item {
    position: relative;
    display: flex;
    gap: 14px;
    padding-bottom: 25px;
    opacity: .48;
  }

  .ad-timeline-item:last-child {
    padding-bottom: 0;
  }

  .ad-timeline-item:not(:last-child)::before {
    position: absolute;
    top: 34px;
    bottom: 0;
    left: 16px;
    width: 1px;
    background: #ddd;
    content: "";
  }

  .ad-timeline-item.is-active {
    opacity: 1;
  }

  .ad-timeline-dot {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    min-width: 34px;
    border-radius: 50%;
    background: #eee;
  }

  .ad-timeline-item.is-active .ad-timeline-dot {
    background: #111;
    color: #fff;
  }

  .ad-timeline-content {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-top: 2px;
  }

  .ad-timeline-content strong {
    font-size: 13px;
  }

  .ad-timeline-content span {
    color: #777;
    font-size: 12px;
    line-height: 1.55;
  }

  .ad-side-heading {
    display: flex;
    align-items: center;
    gap: 9px;
    padding-bottom: 14px;
    margin-bottom: 16px;
    border-bottom: 1px solid #eee;
  }

  .ad-side-heading h3 {
    margin: 0;
    font-size: 14px;
  }

  .ad-candidate-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
  }

  .ad-candidate-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 45px;
    height: 45px;
    min-width: 45px;
    border-radius: 50%;
    background: #eee;
  }

  .ad-candidate-profile > div:last-child {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .ad-candidate-profile strong {
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  .ad-candidate-profile span {
    color: #888;
    font-size: 11px;
  }

  .ad-contact-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ad-contact-item {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    color: #666;
    font-size: 12px;
    line-height: 1.5;
  }

  .ad-contact-item svg {
    flex-shrink: 0;
    margin-top: 2px;
  }

  .ad-contact-item span {
    overflow-wrap: anywhere;
  }

  .ad-resume-box {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px;
    margin-bottom: 13px;
    border: 1px solid #eee;
    border-radius: 10px;
  }

  .ad-resume-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    min-width: 40px;
    border-radius: 8px;
    background: #f0f0f0;
  }

  .ad-resume-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .ad-resume-info strong {
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .ad-resume-info span {
    color: #888;
    font-size: 10px;
    line-height: 1.5;
  }

  .ad-outline-button,
  .ad-primary-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 41px;
    padding: 10px 14px;
    border: 1px solid #d8d8d8;
    border-radius: 8px;
    background: #fff;
    color: #111;
    font-size: 12px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: background .2s ease, border-color .2s ease;
  }

  .ad-outline-button:hover:not(:disabled) {
    border-color: #111;
    background: #f5f5f5;
  }

  .ad-primary-button {
    border-color: #111;
    background: #111;
    color: #fff;
  }

  .ad-primary-button:hover:not(:disabled) {
    background: #303030;
  }

  .ad-outline-button:disabled,
  .ad-primary-button:disabled {
    opacity: .6;
    cursor: not-allowed;
  }

  .ad-full-button {
    width: 100%;
  }

  .ad-recruiter-note {
    margin: 0;
    color: #666;
    font-size: 12px;
    line-height: 1.75;
    overflow-wrap: anywhere;
  }

  .ad-withdraw-button {
    width: 100%;
    min-height: 42px;
    padding: 11px;
    border: 1px solid #d4d4d4;
    border-radius: 9px;
    background: #fff;
    color: #555;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }

  .ad-withdraw-button:hover {
    border-color: #111;
    color: #111;
  }

  .ad-loading {
    display: flex;
    min-height: 75vh;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .ad-loading h2 {
    margin: 16px 0 7px;
    font-size: 20px;
  }

  .ad-loading p {
    margin: 0;
    color: #777;
    font-size: 13px;
  }

  .ad-spin {
    animation: ad-spin 1s linear infinite;
  }

  .ad-empty-card {
    width: 100%;
    max-width: 540px;
    margin: 12vh auto;
    padding: 36px 28px;
    border: 1px solid #e2e2e2;
    border-radius: 16px;
    background: #fff;
    text-align: center;
  }

  .ad-empty-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 58px;
    height: 58px;
    margin: 0 auto 18px;
    border-radius: 14px;
    background: #f0f0f0;
  }

  .ad-empty-card h1 {
    margin: 0 0 10px;
    font-size: 22px;
  }

  .ad-empty-card p {
    margin: 0;
    color: #666;
    font-size: 13px;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .ad-empty-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 22px;
  }

  .ad-modal-overlay {
    position: fixed;
    z-index: 1000;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0, 0, 0, .52);
  }

  .ad-modal {
    width: 100%;
    max-width: 430px;
    padding: 27px;
    border: 1px solid #eee;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 20px 60px rgba(0,0,0,.2);
  }

  .ad-modal-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    margin-bottom: 15px;
    border-radius: 12px;
    background: #eee;
  }

  .ad-modal h2 {
    margin: 0 0 9px;
    font-size: 20px;
  }

  .ad-modal p {
    margin: 0;
    color: #666;
    font-size: 13px;
    line-height: 1.7;
  }

  .ad-modal-actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 9px;
    margin-top: 24px;
  }

  @keyframes ad-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1000px) {
    .ad-content-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .ad-sidebar {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 15px;
    }

    .ad-sidebar .ad-side-card {
      margin-bottom: 0;
    }

    .ad-sidebar .ad-withdraw-button {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 700px) {
    .ad-page {
      padding: 16px;
    }

    .ad-top-header {
      align-items: flex-start;
      flex-direction: column;
    }

    .ad-hero-card {
      align-items: flex-start;
      flex-direction: column;
      padding: 22px;
    }

    .ad-hero-right {
      text-align: left;
    }

    .ad-hero-card h1 {
      font-size: 23px;
    }

    .ad-score-wrapper {
      align-items: flex-start;
      flex-direction: column;
    }

    .ad-sidebar {
      display: block;
    }

    .ad-sidebar .ad-side-card {
      margin-bottom: 15px;
    }

    .ad-job-info-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 480px) {
    .ad-page {
      padding: 11px;
    }

    .ad-hero-left {
      align-items: flex-start;
    }

    .ad-company-logo {
      width: 49px;
      height: 49px;
      min-width: 49px;
    }

    .ad-hero-card h1 {
      font-size: 20px;
    }

    .ad-card,
    .ad-side-card {
      padding: 17px;
    }

    .ad-empty-card {
      padding: 27px 18px;
    }

    .ad-empty-actions,
    .ad-modal-actions {
      flex-direction: column;
    }

    .ad-empty-actions button,
    .ad-modal-actions button {
      width: 100%;
    }
  }
`;

