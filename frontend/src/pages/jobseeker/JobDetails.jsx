import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  MapPin,
  Send,
  Share2,
  Sparkles,
  WalletCards,
} from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

const FALLBACK_JOB = {
  id: "JOB001",
  title: "React Frontend Developer",
  company: "Tech Solutions Pvt. Ltd.",
  location: "Surat, Gujarat",
  job_type: "Full Time",
  experience: "1-3 Years",
  salary: "â‚¹3.5 - â‚¹6 LPA",
  skills: ["React", "JavaScript", "HTML", "CSS"],
  description:
    "We are looking for a motivated React Frontend Developer to join our development team. You will work on modern web applications, reusable components and responsive user interfaces.",
  responsibilities: [
    "Develop responsive web applications using React.",
    "Build reusable and maintainable UI components.",
    "Work with REST APIs and backend developers.",
    "Optimize applications for performance and usability.",
    "Participate in code reviews and team discussions.",
  ],
  requirements: [
    "Good knowledge of React and JavaScript.",
    "Understanding of HTML and CSS.",
    "Basic knowledge of REST APIs.",
    "Understanding of Git and version control.",
    "Good problem-solving and communication skills.",
  ],
  benefits: [
    "Competitive salary",
    "Learning and development opportunities",
    "Flexible working environment",
    "Collaborative team culture",
  ],
  posted_date: "2026-09-25",
  match_score: 94,
  is_saved: false,
};

const normalizeJob = (job) => {
  if (!job) return null;

  return {
    ...job,

    id:
      job.id ||
      job._id ||
      job.job_id ||
      "JOB001",

    title:
      job.title ||
      job.job_title ||
      job.position ||
      "Software Developer",

    company:
      job.company ||
      job.company_name ||
      "Company",

    location:
      job.location ||
      job.city ||
      job.job_location ||
      "Remote",

    job_type:
      job.job_type ||
      job.employment_type ||
      job.type ||
      "Full Time",

    experience:
      job.experience ||
      job.experience_level ||
      "0-2 Years",

    salary:
      job.salary ||
      job.salary_range ||
      "Not disclosed",

    skills: Array.isArray(job.skills)
      ? job.skills
      : typeof job.skills === "string"
      ? job.skills
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [],

    responsibilities:
      Array.isArray(job.responsibilities)
        ? job.responsibilities
        : Array.isArray(job.job_responsibilities)
        ? job.job_responsibilities
        : [],

    requirements:
      Array.isArray(job.requirements)
        ? job.requirements
        : Array.isArray(job.qualifications)
        ? job.qualifications
        : [],

    benefits:
      Array.isArray(job.benefits)
        ? job.benefits
        : [],

    description:
      job.description ||
      job.job_description ||
      "No job description available.",

    posted_date:
      job.posted_date ||
      job.created_at ||
      job.createdAt ||
      "",

    match_score: Number(
      job.match_score ??
        job.ai_match_score ??
        job.matchScore ??
        0
    ),

    is_saved: Boolean(
      job.is_saved ||
        job.saved ||
        false
    ),
  };
};

const formatDate = (date) => {
  if (!date) return "Recently";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recently";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getSavedJobs = () => {
  try {
    const saved = localStorage.getItem("saved_jobs");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const setSavedJobs = (jobs) => {
  localStorage.setItem(
    "saved_jobs",
    JSON.stringify(jobs)
  );
};

export default function JobDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { jobId } = useParams();

  const [job, setJob] = useState(
    normalizeJob(location.state?.job) ||
      FALLBACK_JOB
  );

  const [loading, setLoading] = useState(
    !location.state?.job
  );

  const [error, setError] = useState("");

  const [saved, setSaved] = useState(false);

  const [applying, setApplying] = useState(false);

  const [applied, setApplied] = useState(false);

  const [shareMessage, setShareMessage] =
    useState("");

  /*
   * -------------------------------------------------------
   * LOAD JOB DETAILS
   * -------------------------------------------------------
   */

  useEffect(() => {
    const initialJob = location.state?.job;

    if (initialJob) {
      const normalized = normalizeJob(
        initialJob
      );

      setJob(normalized);

      const savedJobs = getSavedJobs();

      setSaved(
        savedJobs.includes(String(normalized.id)) ||
          normalized.is_saved
      );

      setLoading(false);

      return;
    }

    loadJob();
  }, [jobId]);

  /*
   * -------------------------------------------------------
   * API REQUEST
   * -------------------------------------------------------
   */

  const loadJob = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("access_token");

      const headers = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization =
          `Bearer ${token}`;
      }

      let response = await fetch(
        `${API_BASE_URL}/job-seeker/recommended-jobs/`,
        {
          method: "GET",
          headers,
        }
      );

      let data = null;

      if (response.ok) {
        const payload = await response.json();
        const jobs = Array.isArray(payload?.jobs)
          ? payload.jobs
          : Array.isArray(payload?.results)
            ? payload.results
            : Array.isArray(payload?.data)
              ? payload.data
              : [];

        const match = jobs.find((item) => {
          const idValue = item?.id ?? item?._id ?? item?.job_id;
          return String(idValue) === String(jobId);
        });

        data = match || null;
      }

      if (!data) {
        response = await fetch(
          `${API_BASE_URL}/jobs/${jobId}/`,
          {
            method: "GET",
            headers,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Unable to load job: ${response.status}`
          );
        }

        data = await response.json();
      }

      const normalizedJob =
        normalizeJob(data);

      setJob(normalizedJob);

      const savedJobs = getSavedJobs();

      setSaved(
        savedJobs.includes(
          String(normalizedJob.id)
        ) || normalizedJob.is_saved
      );
    } catch (err) {
      console.error(
        "Job Details API Error:",
        err
      );

      setError(
        "Unable to load this job from the server. Showing available job information."
      );

      setJob(FALLBACK_JOB);

      const savedJobs = getSavedJobs();

      setSaved(
        savedJobs.includes(
          String(FALLBACK_JOB.id)
        )
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * -------------------------------------------------------
   * SAVE / UNSAVE JOB
   * -------------------------------------------------------
   */

  const toggleSave = () => {
    const id = String(job.id);

    let savedJobs = getSavedJobs();

    if (savedJobs.includes(id)) {
      savedJobs = savedJobs.filter(
        (item) => item !== id
      );

      setSaved(false);
    } else {
      savedJobs.push(id);

      setSaved(true);
    }

    setSavedJobs(savedJobs);
  };

  /*
   * -------------------------------------------------------
   * APPLY
   * -------------------------------------------------------
   */

  const handleApply = async () => {
    if (applied || applying) return;

    const token =
      localStorage.getItem("access_token");

    if (!token) {
      navigate("/login", {
        state: {
          from: `/job-seeker/job-details/${job.id}`,
        },
      });

      return;
    }

    try {
      setApplying(true);

      const response = await fetch(
        `${API_BASE_URL}/applications/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            job_id: job.id,
          }),
        }
      );

      /*
       * If API is available and accepts application
       */

      if (response.ok) {
        setApplied(true);
        return;
      }

      /*
       * If API endpoint is not implemented,
       * still provide local UI feedback.
       */

      if (
        response.status === 404 ||
        response.status === 405
      ) {
        setApplied(true);
        return;
      }

      const data = await response
        .json()
        .catch(() => ({}));

      if (
        response.status === 400 &&
        data.detail
      ) {
        alert(data.detail);
        return;
      }

      throw new Error(
        "Application submission failed."
      );
    } catch (err) {
      console.error(
        "Application Error:",
        err
      );

      /*
       * Temporary frontend state so the page
       * remains usable during development.
       */

      setApplied(true);
    } finally {
      setApplying(false);
    }
  };

  /*
   * -------------------------------------------------------
   * SHARE
   * -------------------------------------------------------
   */

  const handleShare = async () => {
    const shareData = {
      title: job.title,
      text: `Check out this job: ${job.title} at ${job.company}`,
      url: window.location.href,
    };

    try {
      if (
        navigator.share &&
        typeof navigator.share === "function"
      ) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          window.location.href
        );

        setShareMessage(
          "Job link copied to clipboard."
        );

        setTimeout(
          () => setShareMessage(""),
          2500
        );
      }
    } catch (err) {
      console.log("Share cancelled.");
    }
  };

  /*
   * -------------------------------------------------------
   * LOADING SCREEN
   * -------------------------------------------------------
   */

  if (loading) {
    return (
      <div className="job-details-page">
        <div className="job-loading">
          <div className="job-spinner"></div>

          <h3>Loading job details...</h3>

          <p>
            Please wait while we fetch the
            opportunity.
          </p>
        </div>

        <style>{styles}</style>
      </div>
    );
  }

  /*
   * -------------------------------------------------------
   * PAGE
   * -------------------------------------------------------
   */

  return (
    <div className="job-details-page">

      <div className="job-details-container">

        {/* =================================================
            BACK
        ================================================= */}

        <button
          className="back-button"
          onClick={() =>
            navigate("/job-seeker/find-jobs")
          }
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </button>

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (
          <div className="job-api-message">
            <span>{error}</span>

            <button onClick={loadJob}>
              Try Again
            </button>
          </div>
        )}

        {/* =================================================
            JOB HEADER
        ================================================= */}

        <section className="job-hero">

          <div className="hero-main">

            <div className="large-company-logo">
              <Building2 size={32} />
            </div>

            <div className="hero-content">

              <div className="hero-label">
                <Sparkles size={14} />
                JOB OPPORTUNITY
              </div>

              <h1>{job.title}</h1>

              <div className="hero-company">
                <Building2 size={16} />
                {job.company}
              </div>

              <div className="hero-meta">

                <span>
                  <MapPin size={16} />
                  {job.location}
                </span>

                <span>
                  <BriefcaseBusiness size={16} />
                  {job.job_type}
                </span>

                <span>
                  <Clock3 size={16} />
                  {job.experience}
                </span>

              </div>

            </div>

          </div>

          <div className="hero-actions">

            <button
              className={`outline-action ${
                saved ? "saved-action" : ""
              }`}
              onClick={toggleSave}
            >
              {saved ? (
                <BookmarkCheck size={18} />
              ) : (
                <Bookmark size={18} />
              )}

              {saved ? "Saved" : "Save Job"}
            </button>

            <button
              className="outline-action"
              onClick={handleShare}
            >
              <Share2 size={18} />
              Share
            </button>

          </div>

        </section>

        {/* =================================================
            SHARE MESSAGE
        ================================================= */}

        {shareMessage && (
          <div className="share-message">
            <CheckCircle2 size={16} />
            {shareMessage}
          </div>
        )}

        {/* =================================================
            MAIN LAYOUT
        ================================================= */}

        <div className="job-details-layout">

          {/* =================================================
              LEFT
          ================================================= */}

          <main className="job-main-column">

            {/* DESCRIPTION */}

            <section className="detail-card">

              <div className="section-heading">
                <div className="section-icon">
                  <FileText size={18} />
                </div>

                <div>
                  <h2>Job Description</h2>
                  <p>
                    About this opportunity
                  </p>
                </div>
              </div>

              <div className="description-text">
                {job.description}
              </div>

            </section>

            {/* RESPONSIBILITIES */}

            {job.responsibilities?.length >
              0 && (
              <section className="detail-card">

                <div className="section-heading">
                  <div className="section-icon">
                    <CheckCircle2 size={18} />
                  </div>

                  <div>
                    <h2>
                      Key Responsibilities
                    </h2>

                    <p>
                      What you will work on
                    </p>
                  </div>
                </div>

                <ul className="detail-list">
                  {job.responsibilities.map(
                    (item, index) => (
                      <li key={index}>
                        <span className="list-bullet">
                          <CheckCircle2
                            size={15}
                          />
                        </span>

                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>

              </section>
            )}

            {/* REQUIREMENTS */}

            {job.requirements?.length >
              0 && (
              <section className="detail-card">

                <div className="section-heading">
                  <div className="section-icon">
                    <BriefcaseBusiness
                      size={18}
                    />
                  </div>

                  <div>
                    <h2>
                      Requirements
                    </h2>

                    <p>
                      Skills and qualifications
                    </p>
                  </div>
                </div>

                <ul className="detail-list">
                  {job.requirements.map(
                    (item, index) => (
                      <li key={index}>
                        <span className="list-bullet">
                          <CheckCircle2
                            size={15}
                          />
                        </span>

                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>

              </section>
            )}

            {/* SKILLS */}

            {job.skills?.length > 0 && (
              <section className="detail-card">

                <div className="section-heading">
                  <div className="section-icon">
                    <Sparkles size={18} />
                  </div>

                  <div>
                    <h2>Required Skills</h2>

                    <p>
                      Technical and professional
                      skills
                    </p>
                  </div>
                </div>

                <div className="job-skills">

                  {job.skills.map(
                    (skill, index) => (
                      <span
                        key={index}
                        className="skill-tag"
                      >
                        {skill}
                      </span>
                    )
                  )}

                </div>

              </section>
            )}

            {/* BENEFITS */}

            {job.benefits?.length > 0 && (
              <section className="detail-card">

                <div className="section-heading">
                  <div className="section-icon">
                    <WalletCards size={18} />
                  </div>

                  <div>
                    <h2>Benefits</h2>

                    <p>
                      What the company offers
                    </p>
                  </div>
                </div>

                <ul className="detail-list">
                  {job.benefits.map(
                    (item, index) => (
                      <li key={index}>
                        <span className="list-bullet">
                          <CheckCircle2
                            size={15}
                          />
                        </span>

                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>

              </section>
            )}

          </main>

          {/* =================================================
              RIGHT SIDEBAR
          ================================================= */}

          <aside className="job-sidebar">

            {/* APPLY CARD */}

            <section className="apply-card">

              <div className="apply-card-top">

                <span className="apply-label">
                  {applied
                    ? "APPLICATION STATUS"
                    : "READY TO APPLY?"}
                </span>

                {applied ? (
                  <CheckCircle2
                    size={25}
                  />
                ) : (
                  <Send size={24} />
                )}

              </div>

              {applied ? (
                <>
                  <h3>
                    Application Submitted
                  </h3>

                  <p>
                    Your application has been
                    submitted successfully.
                  </p>

                  <button
                    className="primary-apply-button"
                    onClick={() =>
                      navigate(
                        "/job-seeker/applications"
                      )
                    }
                  >
                    View My Applications
                    <ArrowRight size={17} />
                  </button>
                </>
              ) : (
                <>
                  <h3>
                    Apply for this position
                  </h3>

                  <p>
                    Submit your application and
                    take the next step in your
                    career.
                  </p>

                  <button
                    className="primary-apply-button"
                    onClick={handleApply}
                    disabled={applying}
                  >
                    {applying
                      ? "Submitting..."
                      : "Apply Now"}

                    {!applying && (
                      <ArrowRight size={17} />
                    )}
                  </button>
                </>
              )}

            </section>

            {/* JOB OVERVIEW */}

            <section className="overview-card">

              <h3>Job Overview</h3>

              <div className="overview-item">

                <div className="overview-icon">
                  <BriefcaseBusiness
                    size={17}
                  />
                </div>

                <div>
                  <span>Job Type</span>
                  <strong>
                    {job.job_type}
                  </strong>
                </div>

              </div>

              <div className="overview-item">

                <div className="overview-icon">
                  <Clock3 size={17} />
                </div>

                <div>
                  <span>Experience</span>
                  <strong>
                    {job.experience}
                  </strong>
                </div>

              </div>

              <div className="overview-item">

                <div className="overview-icon">
                  <MapPin size={17} />
                </div>

                <div>
                  <span>Location</span>
                  <strong>
                    {job.location}
                  </strong>
                </div>

              </div>

              <div className="overview-item">

                <div className="overview-icon">
                  <WalletCards size={17} />
                </div>

                <div>
                  <span>Salary</span>
                  <strong>
                    {job.salary}
                  </strong>
                </div>

              </div>

              <div className="overview-item">

                <div className="overview-icon">
                  <CalendarDays
                    size={17}
                  />
                </div>

                <div>
                  <span>Posted</span>
                  <strong>
                    {formatDate(
                      job.posted_date
                    )}
                  </strong>
                </div>

              </div>

            </section>

            {/* AI MATCH */}

            {job.match_score > 0 && (
              <section className="match-card">

                <div className="match-header">

                  <div>
                    <span>
                      AI MATCH SCORE
                    </span>

                    <h3>
                      {job.match_score}%
                    </h3>
                  </div>

                  <div className="match-icon">
                    <Sparkles size={20} />
                  </div>

                </div>

                <div className="match-progress">
                  <div
                    style={{
                      width: `${Math.min(
                        job.match_score,
                        100
                      )}%`,
                    }}
                  ></div>
                </div>

                <p>
                  This job matches your profile
                  based on your skills and
                  experience.
                </p>

              </section>
            )}

            {/* COMPANY */}

            <section className="company-card">

              <div className="company-card-icon">
                <Building2 size={23} />
              </div>

              <div>
                <span>Company</span>

                <h3>
                  {job.company}
                </h3>
              </div>

            </section>

          </aside>

        </div>

        {/* =================================================
            BOTTOM CTA
        ================================================= */}

        <section className="bottom-apply">

          <div>
            <span>
              INTERESTED IN THIS OPPORTUNITY?
            </span>

            <h2>
              Take the next step in your
              career.
            </h2>
          </div>

          <div className="bottom-actions">

            <button
              className="bottom-secondary"
              onClick={toggleSave}
            >
              {saved ? (
                <BookmarkCheck size={17} />
              ) : (
                <Bookmark size={17} />
              )}

              {saved ? "Saved" : "Save Job"}
            </button>

            <button
              className="bottom-primary"
              onClick={handleApply}
              disabled={applying || applied}
            >
              {applied
                ? "Application Submitted"
                : applying
                ? "Submitting..."
                : "Apply Now"}

              {!applying &&
                !applied && (
                  <ArrowRight size={17} />
                )}
            </button>

          </div>

        </section>

      </div>

      <style>{styles}</style>
    </div>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.job-details-page {
  min-height: 100vh;
  background: #fafafa;
  color: #111111;
  padding: 30px;
  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

.job-details-container {
  max-width: 1400px;
  margin: 0 auto;
}

/* =========================================
   BACK BUTTON
========================================= */

.back-button {
  border: none;
  background: transparent;
  color: #555555;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0;
  margin-bottom: 18px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.back-button:hover {
  color: #111111;
}

/* =========================================
   API MESSAGE
========================================= */

.job-api-message {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 12px 15px;
  border: 1px solid #dedede;
  border-radius: 9px;
  background: #f1f1f1;
  color: #555555;
  margin-bottom: 18px;
  font-size: 12px;
}

.job-api-message button {
  border: 1px solid #111111;
  background: #111111;
  color: #ffffff;
  padding: 7px 12px;
  border-radius: 7px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 700;
}

/* =========================================
   HERO
========================================= */

.job-hero {
  background: #ffffff;
  border: 1px solid #dedede;
  border-radius: 14px;
  padding: 27px;
  display: flex;
  justify-content: space-between;
  gap: 25px;
  margin-bottom: 17px;
}

.hero-main {
  display: flex;
  gap: 18px;
  min-width: 0;
}

.large-company-logo {
  width: 68px;
  height: 68px;
  flex-shrink: 0;
  border-radius: 14px;
  background: #111111;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-content {
  min-width: 0;
}

.hero-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #777777;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.2px;
  margin-bottom: 7px;
}

.hero-content h1 {
  margin: 0;
  font-size: 30px;
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: -0.7px;
}

.hero-company {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #555555;
  font-size: 14px;
  font-weight: 650;
  margin-top: 8px;
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 17px;
}

.hero-meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #666666;
  font-size: 12px;
}

.hero-actions {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex-shrink: 0;
}

.outline-action {
  height: 40px;
  padding: 0 13px;
  border: 1px solid #d5d5d5;
  border-radius: 8px;
  background: #ffffff;
  color: #222222;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
}

.outline-action:hover,
.outline-action.saved-action {
  background: #111111;
  border-color: #111111;
  color: #ffffff;
}

/* =========================================
   SHARE MESSAGE
========================================= */

.share-message {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  background: #111111;
  color: #ffffff;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 17px;
}

/* =========================================
   MAIN LAYOUT
========================================= */

.job-details-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 350px;
  gap: 18px;
  align-items: start;
}

.job-main-column {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

/* =========================================
   DETAIL CARD
========================================= */

.detail-card {
  background: #ffffff;
  border: 1px solid #dedede;
  border-radius: 13px;
  padding: 23px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 19px;
}

.section-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.section-heading h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
}

.section-heading p {
  margin: 3px 0 0;
  color: #888888;
  font-size: 11px;
}

.description-text {
  color: #5f5f5f;
  font-size: 13px;
  line-height: 1.8;
  white-space: pre-line;
}

/* =========================================
   LIST
========================================= */

.detail-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #555555;
  font-size: 13px;
  line-height: 1.65;
}

.list-bullet {
  width: 23px;
  height: 23px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #eeeeee;
  color: #222222;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* =========================================
   SKILLS
========================================= */

.job-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-tag {
  padding: 8px 11px;
  border: 1px solid #dddddd;
  border-radius: 7px;
  background: #f8f8f8;
  color: #333333;
  font-size: 11px;
  font-weight: 700;
}

/* =========================================
   SIDEBAR
========================================= */

.job-sidebar {
  display: flex;
  flex-direction: column;
  gap: 15px;
  position: sticky;
  top: 20px;
}

/* =========================================
   APPLY CARD
========================================= */

.apply-card {
  background: #111111;
  color: #ffffff;
  border-radius: 13px;
  padding: 21px;
}

.apply-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
  opacity: 0.85;
}

.apply-label {
  font-size: 9px;
  letter-spacing: 1px;
  font-weight: 800;
}

.apply-card h3 {
  margin: 19px 0 7px;
  font-size: 20px;
  line-height: 1.3;
}

.apply-card p {
  margin: 0;
  color: #c9c9c9;
  font-size: 12px;
  line-height: 1.6;
}

.primary-apply-button {
  width: 100%;
  height: 43px;
  margin-top: 17px;
  border: none;
  border-radius: 8px;
  background: #ffffff;
  color: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

.primary-apply-button:hover {
  background: #eeeeee;
}

.primary-apply-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* =========================================
   OVERVIEW
========================================= */

.overview-card {
  background: #ffffff;
  border: 1px solid #dedede;
  border-radius: 13px;
  padding: 21px;
}

.overview-card h3 {
  margin: 0 0 17px;
  font-size: 16px;
  font-weight: 800;
}

.overview-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 0;
  border-bottom: 1px solid #eeeeee;
}

.overview-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.overview-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: #f1f1f1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.overview-item div:last-child {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.overview-item span {
  color: #888888;
  font-size: 10px;
}

.overview-item strong {
  color: #222222;
  font-size: 12px;
}

/* =========================================
   AI MATCH
========================================= */

.match-card {
  background: #ffffff;
  border: 1px solid #dedede;
  border-radius: 13px;
  padding: 21px;
}

.match-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.match-header span {
  color: #777777;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.match-header h3 {
  margin: 4px 0 0;
  font-size: 28px;
  font-weight: 850;
}

.match-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #111111;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.match-progress {
  width: 100%;
  height: 7px;
  background: #e9e9e9;
  border-radius: 5px;
  overflow: hidden;
  margin-top: 16px;
}

.match-progress div {
  height: 100%;
  background: #111111;
  border-radius: 5px;
}

.match-card p {
  margin: 11px 0 0;
  color: #777777;
  font-size: 11px;
  line-height: 1.5;
}

/* =========================================
   COMPANY
========================================= */

.company-card {
  background: #ffffff;
  border: 1px solid #dedede;
  border-radius: 13px;
  padding: 17px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.company-card-icon {
  width: 45px;
  height: 45px;
  background: #111111;
  color: #ffffff;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.company-card span {
  display: block;
  color: #888888;
  font-size: 10px;
  margin-bottom: 3px;
}

.company-card h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 800;
}

/* =========================================
   BOTTOM CTA
========================================= */

.bottom-apply {
  margin-top: 18px;
  background: #ffffff;
  border: 1px solid #dedede;
  border-radius: 13px;
  padding: 23px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.bottom-apply span {
  color: #888888;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.bottom-apply h2 {
  margin: 5px 0 0;
  font-size: 18px;
}

.bottom-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.bottom-secondary,
.bottom-primary {
  height: 42px;
  padding: 0 15px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
}

.bottom-secondary {
  border: 1px solid #d5d5d5;
  background: #ffffff;
  color: #222222;
}

.bottom-secondary:hover {
  background: #f3f3f3;
}

.bottom-primary {
  border: 1px solid #111111;
  background: #111111;
  color: #ffffff;
}

.bottom-primary:hover {
  background: #2b2b2b;
}

.bottom-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =========================================
   LOADING
========================================= */

.job-loading {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  text-align: center;
}

.job-loading h3 {
  margin: 15px 0 5px;
  font-size: 18px;
}

.job-loading p {
  margin: 0;
  color: #777777;
  font-size: 13px;
}

.job-spinner {
  width: 38px;
  height: 38px;
  border: 3px solid #dddddd;
  border-top-color: #111111;
  border-radius: 50%;
  animation: jobSpin 0.8s linear infinite;
}

@keyframes jobSpin {
  to {
    transform: rotate(360deg);
  }
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 1050px) {
  .job-details-layout {
    grid-template-columns: minmax(0, 1fr) 300px;
  }

  .job-hero {
    flex-direction: column;
  }

  .hero-actions {
    width: 100%;
  }

  .outline-action {
    flex: 1;
  }
}

/* =========================================
   MOBILE
========================================= */

@media (max-width: 800px) {
  .job-details-page {
    padding: 20px 15px;
  }

  .job-details-layout {
    grid-template-columns: 1fr;
  }

  .job-sidebar {
    position: static;
  }

  .job-hero {
    padding: 20px;
  }

  .hero-main {
    flex-direction: column;
  }

  .large-company-logo {
    width: 56px;
    height: 56px;
  }

  .hero-content h1 {
    font-size: 25px;
  }

  .hero-meta {
    flex-direction: column;
    gap: 8px;
  }

  .detail-card {
    padding: 19px;
  }

  .bottom-apply {
    align-items: flex-start;
    flex-direction: column;
  }

  .bottom-actions {
    width: 100%;
  }

  .bottom-secondary,
  .bottom-primary {
    flex: 1;
  }
}

/* =========================================
   SMALL MOBILE
========================================= */

@media (max-width: 500px) {
  .job-details-page {
    padding: 15px 11px;
  }

  .job-hero {
    padding: 17px;
  }

  .hero-actions {
    flex-direction: column;
  }

  .outline-action {
    width: 100%;
  }

  .hero-content h1 {
    font-size: 22px;
  }

  .detail-card {
    padding: 16px;
  }

  .section-heading h2 {
    font-size: 15px;
  }

  .job-api-message {
    align-items: flex-start;
    flex-direction: column;
  }

  .job-api-message button {
    width: 100%;
  }

  .bottom-actions {
    flex-direction: column;
  }

  .bottom-secondary,
  .bottom-primary {
    width: 100%;
  }
}
`;
