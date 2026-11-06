import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  Upload,
  X,
  AlertCircle,
  IndianRupee,
  Sparkles,
  RefreshCw,
} from "lucide-react";

/* =========================================================
   API CONFIGURATION
========================================================= */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

/* =========================================================
   FILE VALIDATION
========================================================= */

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

/* =========================================================
   FALLBACK JOB
   Used only when job data is not available from the API.
========================================================= */

const FALLBACK_JOB = {
  id: "",
  title: "Job Opportunity",
  company: "Company",
  location: "Location not specified",
  job_type: "Full Time",
  experience: "Not specified",
  salary: "Not disclosed",
  work_mode: "On-site",
  match_score: 0,
  skills: [],
  description: "No job description available.",
};

/* =========================================================
   API HELPERS
========================================================= */

function getToken() {
  return localStorage.getItem("access_token") || "";
}

function getStoredUser() {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

function getHeaders() {
  const headers = {
    Accept: "application/json",
  };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function readResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function getErrorMessage(data, fallback = "Something went wrong. Please try again.") {
  if (!data) {
    return fallback;
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return String(data.detail);
  }

  if (data.message) {
    return String(data.message);
  }

  if (data.error) {
    return String(data.error);
  }

  if (data.non_field_errors) {
    return Array.isArray(data.non_field_errors)
      ? data.non_field_errors.join(" ")
      : String(data.non_field_errors);
  }

  const firstKey = Object.keys(data)[0];

  if (firstKey) {
    const value = data[firstKey];

    if (Array.isArray(value)) {
      return value.join(" ");
    }

    if (typeof value === "string") {
      return value;
    }

    if (value && typeof value === "object") {
      return getErrorMessage(value, fallback);
    }
  }

  return fallback;
}

/* =========================================================
   NORMALIZE JOB DATA
========================================================= */

function normalizeJob(data) {
  if (!data || typeof data !== "object") {
    return null;
  }

  const job =
    data.job ||
    data.data?.job ||
    data.data ||
    data;

  if (!job || typeof job !== "object") {
    return null;
  }

  const rawScore =
    job.match_score ??
    job.matchScore ??
    job.ai_match_score ??
    0;

  const numericScore = Number(rawScore);

  return {
    id: String(
      job.id ??
      job.job_id ??
      job._id ??
      ""
    ),

    title:
      job.title ||
      job.job_title ||
      job.position ||
      "Job Opportunity",

    company:
      typeof job.company === "string"
        ? job.company
        : job.company?.name ||
          job.company_name ||
          job.companyName ||
          "Company",

    location:
      job.location ||
      job.job_location ||
      "Location not specified",

    job_type:
      job.job_type ||
      job.jobType ||
      job.employment_type ||
      "Full Time",

    experience:
      job.experience ||
      job.experience_required ||
      "Not specified",

    salary:
      job.salary ||
      job.salary_range ||
      "Not disclosed",

    work_mode:
      job.work_mode ||
      job.workMode ||
      job.remote_type ||
      "On-site",

    match_score:
      Number.isFinite(numericScore)
        ? Math.min(100, Math.max(0, numericScore))
        : 0,

    skills: Array.isArray(job.skills)
      ? job.skills
          .map((skill) =>
            typeof skill === "string"
              ? skill
              : skill?.name || ""
          )
          .filter(Boolean)
      : [],

    description:
      job.description ||
      job.job_description ||
      "No job description available.",
  };
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ApplyJob() {
  const navigate = useNavigate();
  const { jobId, id } = useParams();
  const location = useLocation();

  const routeJobId = jobId || id || "";

  const passedJob = location.state?.job
    ? normalizeJob(location.state.job)
    : null;

  /* =======================================================
     STATE
  ======================================================= */

  const [job, setJob] = useState(
    passedJob || {
      ...FALLBACK_JOB,
      id: routeJobId,
    }
  );

  const [loadingJob, setLoadingJob] = useState(
    Boolean(routeJobId && !passedJob)
  );

  const [jobLoadError, setJobLoadError] = useState("");

  const [resumeFile, setResumeFile] = useState(null);

  const [coverLetter, setCoverLetter] = useState("");

  const [agreeTerms, setAgreeTerms] = useState(false);

  const [errors, setErrors] = useState({});

  const [serverError, setServerError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);

  /* =======================================================
     LOAD JOB DETAILS
  ======================================================= */

  useEffect(() => {
    let cancelled = false;

    async function loadJob() {
      if (passedJob) {
        setJob(passedJob);
        setJobLoadError("");
        setLoadingJob(false);
        return;
      }

      if (!routeJobId) {
        setJob({
          ...FALLBACK_JOB,
          id: "",
        });

        setJobLoadError(
          "Job ID is missing. Open this page from a valid job listing."
        );

        setLoadingJob(false);
        return;
      }

      setLoadingJob(true);
      setJobLoadError("");

      try {
        let response = await fetch(
          `${API_BASE_URL}/job-seeker/recommended-jobs/`,
          {
            method: "GET",
            headers: getHeaders(),
          }
        );

        let data = await readResponse(response);

        let jobs = [];

        if (response.ok) {
          jobs = Array.isArray(data?.jobs)
            ? data.jobs
            : Array.isArray(data?.results)
              ? data.results
              : Array.isArray(data?.data)
                ? data.data
                : [];
        }

        const match = jobs.find((item) => {
          const itemId = item?.id ?? item?._id ?? item?.job_id;
          return String(itemId) === String(routeJobId);
        });

        if (!match) {
          response = await fetch(
            `${API_BASE_URL}/jobs/${encodeURIComponent(routeJobId)}/`,
            {
              method: "GET",
              headers: getHeaders(),
            }
          );

          data = await readResponse(response);

          if (!response.ok) {
            throw new Error(
              getErrorMessage(
                data,
                `Unable to load job details (HTTP ${response.status}).`
              )
            );
          }

          if (data && typeof data === "object") {
            data = data.job ?? data.data ?? data;
          }
        }

        const normalizedJob = normalizeJob(match || data);

        if (!normalizedJob || !normalizedJob.id) {
          /*
           * Some APIs return a job without an ID inside
           * the response. Preserve the requested route ID.
           */
          if (normalizedJob) {
            normalizedJob.id = routeJobId;
          } else {
            throw new Error(
              "The server returned invalid job information."
            );
          }
        }

        if (!cancelled) {
          setJob(normalizedJob);
        }
      } catch (error) {
        if (!cancelled) {
          setJobLoadError(
            error?.message ||
              "Unable to load job details. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingJob(false);
        }
      }
    }

    loadJob();

    return () => {
      cancelled = true;
    };
  }, [routeJobId, location.state, passedJob]);

  /* =======================================================
     CLEAR ERRORS
  ======================================================= */

  const clearFieldError = (field) => {
    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setServerError("");
    setSuccessMessage("");
  };

  /* =======================================================
     RESUME VALIDATION
  ======================================================= */

  const validateFile = (file) => {
    if (!file) {
      return "Please select your resume.";
    }

    const fileName = file.name.toLowerCase();

    const hasValidExtension = ALLOWED_EXTENSIONS.some(
      (extension) => fileName.endsWith(extension)
    );

    if (!hasValidExtension) {
      return "Only PDF, DOC and DOCX files are allowed.";
    }

    if (file.size === 0) {
      return "The selected resume file is empty.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "Resume size must be 5 MB or less.";
    }

    return "";
  };

  /* =======================================================
     SELECT RESUME
  ======================================================= */

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    clearFieldError("resume");

    if (!file) {
      setResumeFile(null);
      return;
    }

    const fileError = validateFile(file);

    if (fileError) {
      setResumeFile(null);

      setErrors((previous) => ({
        ...previous,
        resume: fileError,
      }));

      event.target.value = "";
      return;
    }

    setResumeFile(file);
  };

  /* =======================================================
     REMOVE RESUME
  ======================================================= */

  const removeFile = () => {
    setResumeFile(null);

    const input = document.getElementById("resume");

    if (input) {
      input.value = "";
    }

    clearFieldError("resume");
  };

  /* =======================================================
     COVER LETTER
  ======================================================= */

  const handleCoverLetterChange = (event) => {
    const value = event.target.value;

    if (value.length <= 3000) {
      setCoverLetter(value);
    }

    clearFieldError("coverLetter");
  };

  /* =======================================================
     FORM VALIDATION
  ======================================================= */

  const validateForm = () => {
    const newErrors = {};

    setServerError("");

    if (!getToken()) {
      setServerError(
        "Your login session has expired. Please log in again."
      );

      return false;
    }

    const user = getStoredUser();

    if (!user) {
      setServerError(
        "Your user session was not found. Please log in again."
      );

      return false;
    }

    if (!routeJobId && !job?.id) {
      setServerError(
        "Job information is missing. Please return to the job listing."
      );

      return false;
    }

    if (jobLoadError) {
      setServerError(
        "Job details could not be verified. Reload the job details before applying."
      );

      return false;
    }

    const fileError = validateFile(resumeFile);

    if (fileError) {
      newErrors.resume = fileError;
    }

    const trimmedCoverLetter = coverLetter.trim();

    if (!trimmedCoverLetter) {
      newErrors.coverLetter =
        "Please enter a short cover letter.";
    } else if (trimmedCoverLetter.length < 30) {
      newErrors.coverLetter =
        "Cover letter must contain at least 30 characters.";
    } else if (trimmedCoverLetter.length > 3000) {
      newErrors.coverLetter =
        "Cover letter cannot exceed 3000 characters.";
    }

    if (!agreeTerms) {
      newErrors.terms =
        "Please confirm that the information provided is correct.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* =======================================================
     SUBMIT APPLICATION
  ======================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setServerError("");
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    const finalJobId = job?.id || routeJobId;

    if (!finalJobId) {
      setServerError(
        "Job ID is missing. Please open a valid job listing."
      );
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("job_id", String(finalJobId));
      formData.append("cover_letter", coverLetter.trim());
      formData.append("resume", resumeFile);
      formData.append("source", "web");

      /*
       * Additional fields are optional. Keep them only
       * if your Django serializer accepts these fields.
       */
      formData.append("job_title", job.title);
      formData.append("company", job.company);

      const response = await fetch(
        `${API_BASE_URL}/applications/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getToken()}`,
            Accept: "application/json",
          },
          body: formData,
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            `Application submission failed (HTTP ${response.status}).`
          )
        );
      }

      setSuccessMessage(
        "Your application was submitted successfully."
      );

      setErrors({});

      window.setTimeout(() => {
        navigate("/job-seeker/applications", {
          replace: true,
        });
      }, 1200);
    } catch (error) {
      setServerError(
        error?.message ||
          "Unable to submit your application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =======================================================
     NAVIGATION
  ======================================================= */

  const handleBack = () => {
    if (submitting) {
      return;
    }

    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/job-seeker/find-jobs");
    }
  };

  const retryLoadJob = () => {
    if (routeJobId) {
      navigate(0);
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      <style>{`
        .apply-page,
        .apply-page * {
          box-sizing: border-box;
        }

        .apply-page {
          min-height: 100vh;
          padding: 30px;
          background: #f6f6f6;
          color: #111;
          font-family: Inter, system-ui, -apple-system,
            BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .apply-container {
          width: 100%;
          max-width: 1160px;
          margin: 0 auto;
        }

        .apply-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 0;
          border: 0;
          background: transparent;
          color: #555;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .back-button:hover:not(:disabled) {
          color: #000;
        }

        .back-button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .page-label {
          color: #888;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .apply-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 360px;
          gap: 24px;
          align-items: start;
        }

        .apply-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e4e4e4;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 5px 22px rgba(0, 0, 0, .025);
        }

        .card-header {
          padding: 29px 30px;
          border-bottom: 1px solid #ededed;
        }

        .card-header h1 {
          margin: 0 0 9px;
          color: #111;
          font-size: 27px;
          line-height: 1.25;
          font-weight: 850;
          letter-spacing: -.7px;
        }

        .card-header p {
          max-width: 600px;
          margin: 0;
          color: #777;
          font-size: 13px;
          line-height: 1.7;
        }

        .card-body {
          padding: 30px;
        }

        .apply-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 20px;
          padding: 13px 14px;
          border: 1px solid #d8d8d8;
          border-radius: 8px;
          background: #fafafa;
          color: #292929;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .apply-alert svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .apply-alert-success {
          border-color: #bdbdbd;
          background: #f5f5f5;
        }

        .form-section {
          margin-bottom: 29px;
        }

        .section-heading {
          margin-bottom: 15px;
        }

        .section-heading h2 {
          margin: 0 0 5px;
          color: #171717;
          font-size: 16px;
          font-weight: 800;
        }

        .section-heading p {
          margin: 0;
          color: #858585;
          font-size: 12px;
          line-height: 1.6;
        }

        .upload-box {
          padding: 25px 18px;
          border: 1.5px dashed #c8c8c8;
          border-radius: 10px;
          background: #fcfcfc;
          text-align: center;
          transition: border-color .2s, background .2s;
        }

        .upload-box:hover {
          border-color: #777;
          background: #f8f8f8;
        }

        .upload-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 46px;
          height: 46px;
          margin: 0 auto 12px;
          border-radius: 10px;
          background: #111;
          color: #fff;
        }

        .upload-title {
          margin: 0 0 5px;
          font-size: 13px;
          font-weight: 800;
        }

        .upload-description {
          margin: 0 0 15px;
          color: #888;
          font-size: 11px;
          line-height: 1.6;
        }

        .upload-label {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 38px;
          padding: 10px 15px;
          border-radius: 7px;
          background: #111;
          color: #fff;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          transition: background .2s;
        }

        .upload-label:hover {
          background: #333;
        }

        .upload-label:focus-within {
          outline: 2px solid #777;
          outline-offset: 3px;
        }

        .hidden-input {
          display: none;
        }

        .selected-file {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          border: 1px solid #dedede;
          border-radius: 9px;
          background: #fff;
        }

        .file-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 41px;
          height: 41px;
          flex-shrink: 0;
          border-radius: 8px;
          background: #f0f0f0;
          color: #111;
        }

        .file-info {
          min-width: 0;
          flex: 1;
        }

        .file-name {
          overflow: hidden;
          color: #222;
          font-size: 12px;
          font-weight: 750;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .file-size {
          margin-top: 4px;
          color: #888;
          font-size: 10px;
        }

        .remove-file {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 31px;
          height: 31px;
          flex-shrink: 0;
          border: 1px solid #ddd;
          border-radius: 6px;
          background: #fff;
          color: #555;
          cursor: pointer;
        }

        .remove-file:hover:not(:disabled) {
          border-color: #888;
          color: #111;
        }

        .remove-file:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .cover-textarea {
          display: block;
          width: 100%;
          min-height: 185px;
          padding: 14px;
          border: 1px solid #d9d9d9;
          border-radius: 9px;
          outline: none;
          resize: vertical;
          background: #fff;
          color: #111;
          font: inherit;
          font-size: 13px;
          line-height: 1.75;
          transition: border-color .2s, box-shadow .2s;
        }

        .cover-textarea::placeholder {
          color: #aaa;
        }

        .cover-textarea:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(0, 0, 0, .06);
        }

        .cover-textarea:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .cover-textarea[aria-invalid="true"] {
          border-color: #777;
        }

        .character-count {
          margin-top: 6px;
          color: #999;
          font-size: 10px;
          text-align: right;
        }

        .terms-box {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 14px;
          border: 1px solid #e8e8e8;
          border-radius: 8px;
          background: #fafafa;
        }

        .terms-checkbox {
          width: 17px;
          height: 17px;
          margin: 2px 0 0;
          flex-shrink: 0;
          accent-color: #111;
          cursor: pointer;
        }

        .terms-label {
          color: #555;
          font-size: 11px;
          line-height: 1.7;
          cursor: pointer;
        }

        .field-error {
          display: flex;
          align-items: flex-start;
          gap: 5px;
          margin-top: 7px;
          color: #444;
          font-size: 11px;
          line-height: 1.5;
        }

        .field-error svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .submit-row {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 11px;
          margin-top: 27px;
          padding-top: 22px;
          border-top: 1px solid #ededed;
        }

        .cancel-button,
        .submit-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 45px;
          padding: 0 18px;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          transition: background .2s, border-color .2s, transform .2s;
        }

        .cancel-button {
          border: 1px solid #ddd;
          background: #fff;
          color: #444;
        }

        .cancel-button:hover:not(:disabled) {
          border-color: #999;
          color: #111;
        }

        .submit-button {
          border: 1px solid #111;
          background: #111;
          color: #fff;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-1px);
          background: #333;
        }

        .cancel-button:disabled,
        .submit-button:disabled {
          opacity: .55;
          cursor: not-allowed;
          transform: none;
        }

        .job-summary {
          position: sticky;
          top: 24px;
        }

        .job-header {
          padding: 25px;
          border-bottom: 1px solid #ededed;
        }

        .job-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 50px;
          height: 50px;
          margin-bottom: 15px;
          border-radius: 11px;
          background: #111;
          color: #fff;
        }

        .job-title {
          margin: 0 0 8px;
          color: #111;
          font-size: 20px;
          line-height: 1.4;
          font-weight: 850;
          overflow-wrap: anywhere;
        }

        .company-name {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #666;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .job-details {
          padding: 22px 25px;
        }

        .job-detail {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 16px;
          color: #555;
          font-size: 12px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .job-detail:last-child {
          margin-bottom: 0;
        }

        .job-detail svg {
          flex-shrink: 0;
          margin-top: 1px;
          color: #777;
        }

        .match-box {
          margin: 0 25px 22px;
          padding: 15px;
          border: 1px solid #e1e1e1;
          border-radius: 9px;
          background: #fafafa;
        }

        .match-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 9px;
        }

        .match-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #555;
          font-size: 11px;
          font-weight: 750;
        }

        .match-score {
          color: #111;
          font-size: 15px;
          font-weight: 900;
        }

        .match-bar {
          height: 5px;
          overflow: hidden;
          border-radius: 10px;
          background: #dedede;
        }

        .match-progress {
          height: 100%;
          border-radius: 10px;
          background: #111;
          transition: width .3s ease;
        }

        .skills-section {
          padding: 0 25px 25px;
        }

        .skills-title {
          margin-bottom: 10px;
          color: #222;
          font-size: 11px;
          font-weight: 850;
        }

        .skills {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .skill {
          padding: 6px 9px;
          border: 1px solid #ddd;
          border-radius: 5px;
          background: #fff;
          color: #555;
          font-size: 10px;
          font-weight: 650;
        }

        .job-description {
          padding: 0 25px 25px;
        }

        .job-description h3 {
          margin: 0 0 8px;
          font-size: 12px;
          font-weight: 850;
        }

        .job-description p {
          margin: 0;
          color: #666;
          font-size: 12px;
          line-height: 1.75;
          overflow-wrap: anywhere;
          white-space: pre-line;
        }

        .loading-job {
          padding: 42px 22px;
          color: #777;
          font-size: 12px;
          text-align: center;
        }

        .loading-job svg {
          display: block;
          margin: 0 auto 12px;
        }

        .job-load-error {
          margin: 0 20px 22px;
        }

        .retry-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 8px;
          padding: 8px 10px;
          border: 1px solid #ccc;
          border-radius: 6px;
          background: #fff;
          color: #222;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }

        .retry-button:hover {
          border-color: #777;
        }

        .spin {
          animation: apply-spin .9s linear infinite;
        }

        @keyframes apply-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 950px) {
          .apply-grid {
            grid-template-columns: minmax(0, 1fr) 320px;
            gap: 16px;
          }

          .card-header,
          .card-body {
            padding: 23px;
          }

          .job-header,
          .job-details {
            padding-left: 20px;
            padding-right: 20px;
          }

          .match-box {
            margin-right: 20px;
            margin-left: 20px;
          }

          .skills-section,
          .job-description {
            padding-right: 20px;
            padding-left: 20px;
          }
        }

        @media (max-width: 760px) {
          .apply-page {
            padding: 22px 15px;
          }

          .apply-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .job-summary {
            position: static;
          }
        }

        @media (max-width: 480px) {
          .apply-page {
            padding: 16px 10px;
          }

          .apply-topbar {
            margin-bottom: 14px;
          }

          .page-label {
            font-size: 9px;
            letter-spacing: .6px;
          }

          .card-header {
            padding: 22px 17px;
          }

          .card-body {
            padding: 22px 17px;
          }

          .card-header h1 {
            font-size: 23px;
          }

          .submit-row {
            flex-direction: column-reverse;
            align-items: stretch;
          }

          .cancel-button,
          .submit-button {
            width: 100%;
          }

          .job-header,
          .job-details {
            padding-right: 17px;
            padding-left: 17px;
          }

          .match-box {
            margin-right: 17px;
            margin-left: 17px;
          }

          .skills-section,
          .job-description {
            padding-right: 17px;
            padding-left: 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .apply-page *,
          .apply-page *::before,
          .apply-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <main className="apply-page">
        <div className="apply-container">

          {/* TOP BAR */}

          <header className="apply-topbar">
            <button
              type="button"
              className="back-button"
              onClick={handleBack}
              disabled={submitting}
            >
              <ArrowLeft size={17} />
              Back to Job
            </button>

            <span className="page-label">
              Job Application
            </span>
          </header>

          {/* MAIN CONTENT */}

          <div className="apply-grid">

            {/* APPLICATION FORM */}

            <section className="apply-card">
              <div className="card-header">
                <h1>Apply for this opportunity</h1>

                <p>
                  Complete the application below. Make sure
                  your resume and information are accurate
                  before submitting.
                </p>
              </div>

              <div className="card-body">

                {serverError && (
                  <div
                    className="apply-alert"
                    role="alert"
                    aria-live="assertive"
                  >
                    <AlertCircle size={17} />
                    <span>{serverError}</span>
                  </div>
                )}

                {successMessage && (
                  <div
                    className="apply-alert apply-alert-success"
                    role="status"
                    aria-live="polite"
                  >
                    <CheckCircle2 size={17} />
                    <span>{successMessage}</span>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  noValidate
                >

                  {/* RESUME UPLOAD */}

                  <div className="form-section">
                    <div className="section-heading">
                      <h2>Resume</h2>

                      <p>
                        Upload the latest version of your resume.
                      </p>
                    </div>

                    {!resumeFile ? (
                      <div className="upload-box">
                        <div className="upload-icon">
                          <Upload size={20} />
                        </div>

                        <p className="upload-title">
                          Upload your resume
                        </p>

                        <p className="upload-description">
                          PDF, DOC or DOCX Â· Maximum 5 MB
                        </p>

                        <label
                          htmlFor="resume"
                          className="upload-label"
                        >
                          <Upload size={15} />
                          Choose Resume
                        </label>

                        <input
                          id="resume"
                          name="resume"
                          type="file"
                          className="hidden-input"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          disabled={submitting}
                          aria-describedby={
                            errors.resume ? "resume-error" : undefined
                          }
                        />
                      </div>
                    ) : (
                      <div className="selected-file">
                        <div className="file-icon">
                          <FileText size={20} />
                        </div>

                        <div className="file-info">
                          <div
                            className="file-name"
                            title={resumeFile.name}
                          >
                            {resumeFile.name}
                          </div>

                          <div className="file-size">
                            {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB
                          </div>
                        </div>

                        <button
                          type="button"
                          className="remove-file"
                          onClick={removeFile}
                          disabled={submitting}
                          aria-label="Remove selected resume"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}

                    {errors.resume && (
                      <div
                        className="field-error"
                        id="resume-error"
                        role="alert"
                      >
                        <AlertCircle size={13} />
                        <span>{errors.resume}</span>
                      </div>
                    )}
                  </div>

                  {/* COVER LETTER */}

                  <div className="form-section">
                    <div className="section-heading">
                      <h2>Cover Letter</h2>

                      <p>
                        Explain why you are a good fit for
                        this position.
                      </p>
                    </div>

                    <textarea
                      className="cover-textarea"
                      name="cover_letter"
                      value={coverLetter}
                      onChange={handleCoverLetterChange}
                      placeholder="Example: I am interested in this position because my experience with React and JavaScript closely matches the requirements..."
                      disabled={submitting}
                      maxLength={3000}
                      aria-label="Cover letter"
                      aria-invalid={Boolean(errors.coverLetter)}
                      aria-describedby={
                        errors.coverLetter
                          ? "cover-letter-error"
                          : "cover-letter-count"
                      }
                    />

                    <div
                      className="character-count"
                      id="cover-letter-count"
                    >
                      {coverLetter.length} / 3000 characters
                    </div>

                    {errors.coverLetter && (
                      <div
                        className="field-error"
                        id="cover-letter-error"
                        role="alert"
                      >
                        <AlertCircle size={13} />
                        <span>{errors.coverLetter}</span>
                      </div>
                    )}
                  </div>

                  {/* CONFIRMATION */}

                  <div className="form-section">
                    <div className="terms-box">
                      <input
                        id="terms"
                        name="terms"
                        type="checkbox"
                        className="terms-checkbox"
                        checked={agreeTerms}
                        onChange={(event) => {
                          setAgreeTerms(event.target.checked);
                          clearFieldError("terms");
                        }}
                        disabled={submitting}
                        aria-invalid={Boolean(errors.terms)}
                        aria-describedby={
                          errors.terms ? "terms-error" : undefined
                        }
                      />

                      <label
                        htmlFor="terms"
                        className="terms-label"
                      >
                        I confirm that the information provided
                        in this application is accurate and that
                        the uploaded resume belongs to me.
                      </label>
                    </div>

                    {errors.terms && (
                      <div
                        className="field-error"
                        id="terms-error"
                        role="alert"
                      >
                        <AlertCircle size={13} />
                        <span>{errors.terms}</span>
                      </div>
                    )}
                  </div>

                  {/* ACTION BUTTONS */}

                  <div className="submit-row">
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={handleBack}
                      disabled={submitting}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="submit-button"
                      disabled={submitting || loadingJob || Boolean(jobLoadError)}
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            size={16}
                            className="spin"
                          />
                          Submitting...
                        </>
                      ) : (
                        <>
                          Submit Application
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </div>
            </section>

            {/* JOB SUMMARY */}

            <aside className="apply-card job-summary">
              {loadingJob ? (
                <div className="loading-job">
                  <Loader2
                    size={22}
                    className="spin"
                  />

                  <div>Loading job details...</div>
                </div>
              ) : (
                <>
                  <div className="job-header">
                    <div className="job-icon">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <h2 className="job-title">
                      {job.title}
                    </h2>

                    <div className="company-name">
                      <Building2 size={14} />
                      <span>{job.company}</span>
                    </div>
                  </div>

                  {jobLoadError && (
                    <div
                      className="job-load-error apply-alert"
                      role="alert"
                    >
                      <AlertCircle size={16} />

                      <div>
                        <div>{jobLoadError}</div>

                        {routeJobId && (
                          <button
                            type="button"
                            className="retry-button"
                            onClick={retryLoadJob}
                          >
                            <RefreshCw size={12} />
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="job-details">
                    <div className="job-detail">
                      <MapPin size={15} />
                      <span>{job.location}</span>
                    </div>

                    <div className="job-detail">
                      <BriefcaseBusiness size={15} />
                      <span>{job.job_type}</span>
                    </div>

                    <div className="job-detail">
                      <Clock3 size={15} />
                      <span>{job.experience}</span>
                    </div>

                    <div className="job-detail">
                      <IndianRupee size={15} />
                      <span>{job.salary}</span>
                    </div>
                  </div>

                  {/* AI MATCH SCORE */}

                  {job.match_score > 0 && (
                    <div className="match-box">
                      <div className="match-top">
                        <span className="match-label">
                          <Sparkles size={13} />
                          AI Match Score
                        </span>

                        <span className="match-score">
                          {job.match_score}%
                        </span>
                      </div>

                      <div
                        className="match-bar"
                        role="progressbar"
                        aria-label="AI match score"
                        aria-valuenow={job.match_score}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="match-progress"
                          style={{
                            width: `${job.match_score}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* REQUIRED SKILLS */}

                  {job.skills.length > 0 && (
                    <div className="skills-section">
                      <div className="skills-title">
                        Required Skills
                      </div>

                      <div className="skills">
                        {job.skills.map((skill, index) => (
                          <span
                            className="skill"
                            key={`${skill}-${index}`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* JOB DESCRIPTION */}

                  {job.description && (
                    <div className="job-description">
                      <h3>About this role</h3>
                      <p>{job.description}</p>
                    </div>
                  )}
                </>
              )}
            </aside>

          </div>
        </div>
      </main>
    </>
  );
}

