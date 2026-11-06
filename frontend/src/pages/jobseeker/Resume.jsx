
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Upload,
  FileText,
  Download,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  BrainCircuit,
  Sparkles,
  ShieldCheck,
  Clock3,
  FileCheck2,
  X,
  ChevronRight,
  FileUp,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/i, "");
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_EXTENSION = /\.pdf$/i;
const ACCEPTED_MIME_TYPES = ["application/pdf"];

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data?.detail) {
    return typeof data.detail === "string"
      ? data.detail
      : "The server rejected the request.";
  }

  if (data?.message) return data.message;

  if (data && typeof data === "object") {
    const firstValue = Object.values(data).flat(Infinity)[0];

    if (typeof firstValue === "string") return firstValue;
  }

  if (error?.message === "Network Error") {
    return "Cannot connect to the server. Check that Django is running and your API URL is correct.";
  }

  return error?.message || fallback;
};

const formatDate = (value) => {
  if (!value) return "â€”";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "â€”";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatFileSize = (value) => {
  const bytes = Number(value);

  if (!Number.isFinite(bytes) || bytes < 0) return "â€”";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getFileName = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return "My Resume.pdf";
  }

  return value.split(/[\\/]/).pop() || "My Resume.pdf";
};

const normalizeResume = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  const rawUrl =
    data.file_url ||
    data.url ||
    data.resume_url ||
    data.download_url ||
    data.file ||
    "";

  let fileUrl = "";

  if (typeof rawUrl === "string" && rawUrl.trim()) {
    try {
      fileUrl = new URL(rawUrl, `${BACKEND_ORIGIN}/`).toString();
    } catch {
      fileUrl = "";
    }
  }

  const parsedData =
    data.parsed_data && typeof data.parsed_data === "object"
      ? data.parsed_data
      : {};
  const rawSkills = Array.isArray(data.skills)
    ? data.skills
    : Array.isArray(data.extracted_skills)
      ? data.extracted_skills
      : Array.isArray(parsedData.skills)
        ? parsedData.skills
        : [];

  const skills = rawSkills
    .map((skill) => {
      if (typeof skill === "string") return skill.trim();
      if (skill && typeof skill.name === "string") return skill.name.trim();
      return "";
    })
    .filter(Boolean);

  const rawScore =
    data.score ??
    data.resume_score ??
    data.ai_score ??
    data.resumeScore ??
    0;

  const parsedScore = Number(rawScore);

  const rawSize = data.file_size ?? data.size ?? null;
  const parsedSize = Number(rawSize);

  return {
    id: data.id ?? data._id ?? data.resume_id ?? "",
    file_name: getFileName(
      data.file_name ||
      data.filename ||
      data.name ||
      data.resume_name ||
      data.original_filename
    ),
    file_url: fileUrl,
    file_type: String(data.file_type || data.type || "PDF").toUpperCase(),
    file_size:
      rawSize !== null && rawSize !== "" && Number.isFinite(parsedSize)
        ? parsedSize
        : null,
    uploaded_at:
      data.uploaded_at || data.created_at || data.updated_at || "",
    status: String(
      data.status || data.processing_status || "Uploaded"
    ),
    score: Number.isFinite(parsedScore)
      ? Math.min(100, Math.max(0, parsedScore))
      : 0,
    skills,
    processing_error: String(data.processing_error || ""),
    summary: String(
      data.summary || data.profile_summary || data.resume_summary || ""
    ),
  };
};

const extractResume = (data) => {
  if (!data || typeof data !== "object") return null;

  const candidate = data.resume ?? data.data ?? data.result ?? data;

  if (Array.isArray(candidate)) return candidate[0] || null;

  return candidate && typeof candidate === "object" ? candidate : null;
};

export default function Resume() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const mountedRef = useRef(true);

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const analyzeResume = useCallback(async (resumeData) => {
    if (!resumeData?.id) {
      throw new Error("The resume ID is missing, so analysis cannot start.");
    }

    try {
      const response = await api.post(
        `/resumes/${encodeURIComponent(String(resumeData.id))}/process/`
      );
      const analyzed = extractResume(response.data);

      if (!analyzed) {
        throw new Error("The analysis response did not contain resume information.");
      }

      const updatedResume = normalizeResume({
        ...resumeData,
        ...analyzed,
        score: analyzed.resume_score ?? analyzed.score ?? resumeData.score,
        skills: analyzed.skills ?? resumeData.skills,
        status: analyzed.processing_status || analyzed.status || "completed",
      });

      if (mountedRef.current) setResume(updatedResume);
      return updatedResume;
    } catch (analysisError) {
      if (mountedRef.current) {
        setResume({
          ...resumeData,
          status: "failed",
          processing_error: getErrorMessage(
            analysisError,
            "Resume analysis could not be completed."
          ),
        });
      }

      throw analysisError;
    }
  }, []);

  const loadResume = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/resumes/my-resume/");
      const received = extractResume(response.data);

      if (!mountedRef.current) return;

      const normalizedResume = normalizeResume(received);
      setResume(normalizedResume);

      if (/pending|queued/i.test(normalizedResume?.status || "")) {
        try {
          await analyzeResume(normalizedResume);
        } catch (analysisError) {
          if (mountedRef.current) {
            setError(getErrorMessage(
              analysisError,
              "Your resume was uploaded, but analysis could not be completed."
            ));
          }
        }
      }
    } catch (err) {
      console.error("Resume loading error:", err);

      if (!mountedRef.current) return;

      setResume(null);
      setError(getErrorMessage(
        err,
        "Your resume could not be loaded. Please try again."
      ));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [analyzeResume]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const validateFile = (file) => {
    if (!file) return "Please select a PDF resume.";

    if (!ACCEPTED_EXTENSION.test(file.name)) {
      return "Only PDF files are accepted.";
    }

    if (
      file.type &&
      !ACCEPTED_MIME_TYPES.includes(file.type.toLowerCase())
    ) {
      return "The selected file is not recognized as a PDF.";
    }

    if (file.size <= 0) {
      return "The selected file is empty.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "The maximum allowed file size is 5 MB.";
    }

    return "";
  };

  const uploadResume = async (file) => {
    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      // Change this field name if your Django serializer expects "file".
      formData.append("resume", file);

      const response = await api.post("/resumes/upload/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const received = extractResume(response.data);

      if (!received) {
        throw new Error(
          "The upload response did not contain resume information."
        );
      }

      if (!mountedRef.current) return;

      setResume(normalizeResume(received));

      if (response.data?.analysis_error) {
        setError(
          `Resume uploaded, but analysis failed: ${response.data.analysis_error}`
        );
      } else {
        setSuccess("Resume uploaded and analyzed successfully.");
      }
    } catch (err) {
      console.error("Resume upload error:", err);

      if (mountedRef.current) {
        setError(getErrorMessage(
          err,
          "Resume upload failed. Please check your backend API."
        ));
      }
    } finally {
      if (mountedRef.current) setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (file) uploadResume(file);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    if (uploading || deleting) return;

    const file = event.dataTransfer.files?.[0];

    if (file) uploadResume(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();

    if (!uploading && !deleting) setDragActive(true);
  };

  const handleDragLeave = (event) => {
    if (
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }

    setDragActive(false);
  };

  const handleDelete = async () => {
    if (!resume?.id) {
      setError("The resume ID is missing. The backend must return an ID to delete this resume.");
      return;
    }

    if (uploading || deleting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your uploaded resume?"
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(
        `/resumes/${encodeURIComponent(String(resume.id))}/delete/`
      );

      if (!mountedRef.current) return;

      setResume(null);
      setSuccess("Resume deleted successfully.");
    } catch (err) {
      console.error("Resume deletion error:", err);

      if (mountedRef.current) {
        setError(getErrorMessage(
          err,
          "The resume could not be deleted. Check your backend delete endpoint."
        ));
      }
    } finally {
      if (mountedRef.current) setDeleting(false);
    }
  };

  const handleViewResume = () => {
    if (!resume?.file_url) {
      setError("The backend has not provided a valid resume preview URL.");
      return;
    }

    window.open(resume.file_url, "_blank", "noopener,noreferrer");
  };

  const handleDownloadResume = async () => {
    if (!resume?.file_url) {
      setError("The backend has not provided a valid resume download URL.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(resume.file_url, {
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error(`Download failed (${response.status}).`);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = getFileName(resume.file_name);
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      // A direct link still works for public files or signed URLs.
      console.warn("Blob download failed:", err);

      try {
        window.open(resume.file_url, "_blank", "noopener,noreferrer");
        setSuccess("The resume opened in a new tab. Use the browser download option to save it.");
      } catch {
        setError("The resume could not be downloaded. Check the file URL and server permissions.");
      }
    }
  };

  const score = Math.min(100, Math.max(0, Number(resume?.score || 0)));

  const getScoreLabel = () => {
    if (score >= 90) return "Excellent";
    if (score >= 75) return "Strong";
    if (score >= 60) return "Good";
    return "Needs Improvement";
  };

  const getScoreMessage = () => {
    if (score >= 90) {
      return "Your resume has a high score. Keep your skills and projects current.";
    }

    if (score >= 75) {
      return "Your resume has a strong score. Review the extracted skills for accuracy.";
    }

    if (score >= 60) {
      return "Consider adding relevant skills, projects, and measurable achievements.";
    }

    return "Add relevant skills, projects, education, and experience to improve your resume.";
  };

  const isProcessing = /pending|process|analys|queued/i.test(
    resume?.status || ""
  );

  const openFilePicker = () => {
    if (!uploading && !deleting) fileInputRef.current?.click();
  };

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <main className="resume-page">
          <div className="resume-loading" role="status" aria-live="polite">
            <div className="loading-spinner">
              <RefreshCw size={23} />
            </div>
            <h2>Loading your resume</h2>
            <p>Please wait while we retrieve your resume information.</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>

      <main className="resume-page">
        <header className="resume-header">
          <div>
            <div className="page-kicker">
              <FileText size={16} aria-hidden="true" />
              RESUME MANAGEMENT
            </div>
            <h1>My Resume</h1>
            <p>
              Manage your resume and review the information used for job matching.
            </p>
          </div>

          <button
            type="button"
            className="header-upload-btn"
            onClick={openFilePicker}
            disabled={uploading || deleting}
          >
            <Upload size={18} />
            {uploading ? "Uploading..." : "Upload Resume"}
          </button>
        </header>

        <input
          ref={fileInputRef}
          className="visually-hidden"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          disabled={uploading || deleting}
          aria-label="Choose a PDF resume"
        />

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={20} />
            <div>
              <strong>Something needs attention</strong>
              <span>{error}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={20} />
            <div>
              <strong>Success</strong>
              <span>{success}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss success message"
              onClick={() => setSuccess("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="resume-grid">
          <section className="resume-main" aria-label="Resume details">
            {!resume ? (
              <section
                className={`upload-card ${dragActive ? "drag-active" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                aria-label="Resume upload area"
              >
                <div className="upload-icon">
                  <FileUp size={29} />
                </div>

                <h2>Upload your resume</h2>
                <p>
                  Drag and drop a PDF file here, or choose a file from your device.
                </p>

                <button
                  type="button"
                  className="browse-btn"
                  onClick={openFilePicker}
                  disabled={uploading}
                >
                  {uploading ? "Uploading..." : "Choose PDF"}
                </button>

                <div className="upload-rules">
                  <span>PDF only</span>
                  <span>Maximum 5 MB</span>
                </div>

                <p className="upload-note">
                  Your file is uploaded to the configured server for processing.
                </p>
              </section>
            ) : (
              <>
                <section className="resume-card">
                  <div className="resume-card-top">
                    <div className="file-info">
                      <div className="pdf-icon">
                        <FileText size={25} />
                      </div>

                      <div className="file-copy">
                        <h2>{resume.file_name}</h2>
                        <div className="file-meta">
                          <span>{resume.file_type}</span>
                          <span className="dot">â€¢</span>
                          <span>
                            {resume.file_size !== null
                              ? formatFileSize(resume.file_size)
                              : "Size unavailable"}
                          </span>
                          <span className="dot">â€¢</span>
                          <span>Uploaded {formatDate(resume.uploaded_at)}</span>
                        </div>
                      </div>
                    </div>

                    <span className="processed-badge">
                      {isProcessing ? (
                        <RefreshCw size={14} className="small-spin" />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                      {resume.status}
                    </span>
                  </div>

                  <div className="resume-actions">
                    <button
                      type="button"
                      className="action-btn primary"
                      onClick={handleViewResume}
                    >
                      <Eye size={17} />
                      Preview
                    </button>

                    <button
                      type="button"
                      className="action-btn"
                      onClick={handleDownloadResume}
                    >
                      <Download size={17} />
                      Download
                    </button>

                    <button
                      type="button"
                      className="action-btn danger"
                      onClick={handleDelete}
                      disabled={deleting || uploading}
                    >
                      <Trash2 size={17} />
                      {deleting ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </section>

                <section className="section-card">
                  <div className="section-title">
                    <div className="section-title-left">
                      <div className="section-icon">
                        <BrainCircuit size={19} />
                      </div>
                      <div>
                        <h2>AI Resume Score</h2>
                        <p>Resume analysis returned by your backend</p>
                      </div>
                    </div>

                    <span className="ai-label">
                      <Sparkles size={14} />
                      AI ANALYSIS
                    </span>
                  </div>

                  <div className="score-layout">
                    <div className="score-circle-wrap">
                      <div
                        className="score-circle"
                        style={{ "--score": `${score * 3.6}deg` }}
                        role="img"
                        aria-label={`Resume score ${score} out of 100`}
                      >
                        <div className="score-circle-inner">
                          <strong>{score}</strong>
                          <span>/ 100</span>
                        </div>
                      </div>
                      <div className="score-label">{getScoreLabel()}</div>
                    </div>

                    <div className="score-details">
                      <h3>{getScoreLabel()} resume profile</h3>
                      <p>
                        {isProcessing
                          ? "Your resume is being analyzed. Your score and skills will appear when processing finishes."
                          : resume.status.toLowerCase() === "failed"
                            ? resume.processing_error ||
                              "Resume analysis could not be completed."
                            : getScoreMessage()}
                      </p>

                      {resume.status.toLowerCase() === "failed" && (
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => analyzeResume(resume).catch((err) => {
                            setError(getErrorMessage(
                              err,
                              "Resume analysis could not be completed."
                            ));
                          })}
                          disabled={uploading || deleting}
                        >
                          Retry AI analysis
                          <RefreshCw size={15} />
                        </button>
                      )}

                      <div className="score-progress">
                        <div className="progress-label">
                          <span>Resume score</span>
                          <strong>{score}%</strong>
                        </div>
                        <div
                          className="progress-track"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={score}
                          aria-label="Resume score"
                        >
                          <div
                            className="progress-fill"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="text-action"
                        onClick={() => navigate("/job-seeker/recommended-jobs")}
                      >
                        View recommended jobs
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  </div>
                </section>

                <section className="section-card">
                  <div className="section-heading-row">
                    <div>
                      <h2>AI Extracted Skills</h2>
                      <p>Skills detected by the backend from your resume.</p>
                    </div>
                    <BrainCircuit size={21} />
                  </div>

                  {resume.skills.length > 0 ? (
                    <div className="skills-list">
                      {resume.skills.map((skill, index) => (
                        <span
                          className="skill-tag"
                          key={`${skill}-${index}`}
                        >
                          <CheckCircle2 size={14} />
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-skills">
                      <FileCheck2 size={22} />
                      <span>
                        No skills have been returned yet. Try refreshing after AI processing.
                      </span>
                    </div>
                  )}
                </section>

                {resume.summary && (
                  <section className="section-card">
                    <div className="section-heading-row">
                      <div>
                        <h2>Resume Summary</h2>
                        <p>Summary returned by your backend.</p>
                      </div>
                      <FileText size={21} />
                    </div>
                    <div className="summary-box">{resume.summary}</div>
                  </section>
                )}

                <section
                  className={`replace-upload ${dragActive ? "drag-active" : ""}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="replace-icon">
                    <Upload size={21} />
                  </div>

                  <div className="replace-text">
                    <h3>Update your resume</h3>
                    <p>Upload a new PDF to replace your current resume.</p>
                  </div>

                  <button
                    type="button"
                    className="replace-btn"
                    onClick={openFilePicker}
                    disabled={uploading || deleting}
                  >
                    {uploading ? "Uploading..." : "Upload New Resume"}
                  </button>
                </section>
              </>
            )}
          </section>

          <aside className="resume-sidebar">
            <section className="side-card">
              <div className="side-card-header">
                <div className="side-icon">
                  <Sparkles size={19} />
                </div>
                <div>
                  <h3>Profile Optimization</h3>
                  <p>Keep your job-seeker profile current</p>
                </div>
              </div>

              <div className="optimization-item">
                <div className="optimization-check">
                  {resume ? <CheckCircle2 size={16} /> : <X size={16} />}
                </div>
                <div>
                  <strong>Resume uploaded</strong>
                  <span>{resume ? "Complete" : "Not uploaded"}</span>
                </div>
              </div>

              <div className="optimization-item">
                <div className="optimization-check">
                  {resume && !isProcessing ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <Clock3 size={16} />
                  )}
                </div>
                <div>
                  <strong>AI analysis</strong>
                  <span>
                    {!resume
                      ? "Waiting for resume"
                      : isProcessing
                        ? "Processing"
                        : "Status: " + resume.status}
                  </span>
                </div>
              </div>

              <div className="optimization-item">
                <div className="optimization-check">
                  <CheckCircle2 size={16} />
                </div>
                <div>
                  <strong>Skills extracted</strong>
                  <span>{resume?.skills?.length || 0} skills found</span>
                </div>
              </div>

              <button
                type="button"
                className="side-link"
                onClick={() => navigate("/job-seeker/profile")}
              >
                <UserRound size={16} />
                Complete profile
                <ChevronRight size={16} />
              </button>
            </section>

            <section className="side-card security-card">
              <div className="security-icon">
                <ShieldCheck size={21} />
              </div>
              <h3>Resume privacy</h3>
              <p>
                Your resume is sent to your configured backend. Access controls
                and storage security depend on your server configuration.
              </p>
            </section>

            <section className="side-card">
              <div className="side-card-header">
                <div className="side-icon">
                  <FileCheck2 size={19} />
                </div>
                <div>
                  <h3>Supported Format</h3>
                  <p>File upload requirements</p>
                </div>
              </div>

              <div className="format-list">
                <div className="format-item">
                  <span>PDF</span>
                  <small>Accepted</small>
                </div>
                <div className="format-item">
                  <span>DOC / DOCX</span>
                  <small>Not accepted</small>
                </div>
              </div>

              <div className="size-info">
                <Clock3 size={15} />
                Maximum file size: 5 MB
              </div>
            </section>

            <section className="side-card">
              <h3 className="quick-title">Quick Actions</h3>

              <button
                type="button"
                className="quick-action"
                onClick={() => navigate("/job-seeker/recommended-jobs")}
              >
                <Sparkles size={17} />
                Recommended Jobs
                <ChevronRight size={16} />
              </button>

              <button
                type="button"
                className="quick-action"
                onClick={() => navigate("/job-seeker/applications")}
              >
                <FileText size={17} />
                My Applications
                <ChevronRight size={16} />
              </button>

              <button
                type="button"
                className="quick-action"
                onClick={() => navigate("/job-seeker/profile")}
              >
                <UserRound size={17} />
                Edit Profile
                <ChevronRight size={16} />
              </button>

              <button
                type="button"
                className="quick-action"
                onClick={loadResume}
                disabled={loading || uploading || deleting}
              >
                <RefreshCw size={17} />
                Refresh Resume
                <ChevronRight size={16} />
              </button>
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.resume-page {
  min-height: 100vh;
  padding: 32px;
  background: #f6f6f6;
  color: #151515;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.resume-page button {
  font: inherit;
}

.resume-page button:focus-visible {
  outline: 3px solid #777;
  outline-offset: 3px;
}

.resume-page button:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.visually-hidden {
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

.resume-header,
.alert,
.resume-grid {
  width: 100%;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

.resume-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  margin-bottom: 25px;
}

.page-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: #737373;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.resume-header h1 {
  margin: 0;
  font-size: clamp(28px, 3vw, 36px);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -1.1px;
}

.resume-header p {
  max-width: 620px;
  margin: 10px 0 0;
  color: #6c6c6c;
  font-size: 14px;
  line-height: 1.6;
}

.header-upload-btn,
.browse-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 45px;
  padding: 0 18px;
  border: 1px solid #111;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font-size: 13px;
  font-weight: 750;
  cursor: pointer;
  transition: background .2s, transform .2s;
}

.header-upload-btn:hover,
.browse-btn:hover {
  background: #333;
}

.header-upload-btn:active,
.browse-btn:active {
  transform: translateY(1px);
}

.alert {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  padding: 14px 16px;
  border: 1px solid #d8d8d8;
  border-radius: 9px;
  background: #fff;
}

.alert > div {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.alert strong {
  font-size: 13px;
}

.alert span {
  color: #555;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.alert button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.alert-error {
  border-left: 4px solid #333;
}

.alert-success {
  border-left: 4px solid #111;
  background: #fafafa;
}

.resume-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  align-items: start;
  gap: 22px;
}

.resume-main {
  min-width: 0;
}

.upload-card {
  min-height: 390px;
  padding: 38px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: #fff;
  border: 1.5px dashed #bdbdbd;
  border-radius: 13px;
  transition: border-color .2s, background .2s;
}

.upload-card.drag-active,
.replace-upload.drag-active {
  border-color: #111;
  background: #f0f0f0;
}

.upload-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 66px;
  height: 66px;
  margin-bottom: 20px;
  border-radius: 15px;
  background: #111;
  color: #fff;
}

.upload-card h2 {
  margin: 0;
  font-size: 22px;
  letter-spacing: -.4px;
}

.upload-card > p {
  max-width: 440px;
  margin: 10px 0 20px;
  color: #707070;
  font-size: 13px;
  line-height: 1.6;
}

.upload-rules {
  display: flex;
  gap: 18px;
  margin-top: 19px;
  color: #666;
  font-size: 12px;
}

.upload-note {
  margin-bottom: 0 !important;
  font-size: 11px !important;
}

.resume-card,
.section-card,
.side-card {
  min-width: 0;
  padding: 21px;
  margin-bottom: 19px;
  border: 1px solid #e2e2e2;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(0 0 0 / 2%);
}

.resume-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
}

.pdf-icon {
  display: flex;
  flex: 0 0 50px;
  align-items: center;
  justify-content: center;
  height: 55px;
  border-radius: 8px;
  background: #111;
  color: #fff;
}

.file-copy {
  min-width: 0;
}

.file-info h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.file-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-top: 7px;
  color: #777;
  font-size: 11px;
  line-height: 1.6;
}

.dot {
  color: #aaa;
}

.processed-badge {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 6px;
  max-width: 180px;
  padding: 7px 10px;
  border: 1px solid #ddd;
  border-radius: 30px;
  background: #fafafa;
  font-size: 10px;
  font-weight: 750;
  overflow-wrap: anywhere;
}

.resume-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  padding-top: 18px;
  margin-top: 20px;
  border-top: 1px solid #eee;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 40px;
  padding: 0 13px;
  border: 1px solid #d7d7d7;
  border-radius: 7px;
  background: #fff;
  color: #111;
  font-size: 12px !important;
  font-weight: 750;
  cursor: pointer;
  transition: background .2s, border-color .2s;
}

.action-btn:hover {
  border-color: #111;
}

.action-btn.primary {
  background: #111;
  border-color: #111;
  color: #fff;
}

.action-btn.primary:hover {
  background: #333;
}

.action-btn.danger {
  margin-left: auto;
}

.action-btn.danger:hover {
  background: #f2f2f2;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section-title-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-icon,
.side-icon {
  display: flex;
  flex: 0 0 39px;
  align-items: center;
  justify-content: center;
  width: 39px;
  height: 39px;
  border-radius: 9px;
  background: #111;
  color: #fff;
}

.section-title h2,
.section-heading-row h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
}

.section-title p,
.section-heading-row p {
  margin: 5px 0 0;
  color: #777;
  font-size: 12px;
  line-height: 1.5;
}

.ai-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 9px;
  border: 1px solid #ddd;
  border-radius: 20px;
  white-space: nowrap;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: .7px;
}

.score-layout {
  display: grid;
  grid-template-columns: 170px minmax(0, 1fr);
  align-items: center;
  gap: 28px;
  margin-top: 27px;
}

.score-circle-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 145px;
  height: 145px;
  border-radius: 50%;
  background: conic-gradient(
    #111 0deg,
    #111 var(--score),
    #e8e8e8 var(--score),
    #e8e8e8 360deg
  );
  transform: rotate(-90deg);
}

.score-circle-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 116px;
  height: 116px;
  border-radius: 50%;
  background: #fff;
  transform: rotate(90deg);
}

.score-circle-inner strong {
  font-size: 31px;
  line-height: 1.1;
}

.score-circle-inner span {
  margin-top: 4px;
  color: #777;
  font-size: 11px;
}

.score-label {
  margin-top: 12px;
  font-size: 13px;
  font-weight: 800;
}

.score-details h3 {
  margin: 0;
  font-size: 18px;
  line-height: 1.4;
}

.score-details > p {
  margin: 8px 0 20px;
  color: #707070;
  font-size: 12px;
  line-height: 1.7;
}

.score-progress {
  width: 100%;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 12px;
}

.progress-track {
  height: 7px;
  overflow: hidden;
  border-radius: 20px;
  background: #e7e7e7;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #111;
  transition: width .4s ease;
}

.text-action {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  margin-top: 18px;
  border: 0;
  background: transparent;
  color: #111;
  font-size: 12px !important;
  font-weight: 800;
  cursor: pointer;
}

.text-action:hover {
  text-decoration: underline;
}

.section-heading-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
}

.section-heading-row > svg {
  flex-shrink: 0;
  color: #555;
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 19px;
}

.skill-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 11px;
  border: 1px solid #ddd;
  border-radius: 7px;
  background: #fafafa;
  font-size: 12px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.empty-skills {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 19px;
  padding: 16px;
  border: 1px dashed #d5d5d5;
  color: #707070;
  font-size: 12px;
  line-height: 1.6;
}

.empty-skills svg {
  flex-shrink: 0;
}

.summary-box {
  margin-top: 17px;
  padding: 15px 17px;
  border-left: 3px solid #111;
  background: #f8f8f8;
  color: #555;
  font-size: 13px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.replace-upload {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 18px;
  margin-bottom: 19px;
  border: 1px dashed #c8c8c8;
  border-radius: 12px;
  background: #fff;
}

.replace-icon {
  display: flex;
  flex: 0 0 43px;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  border-radius: 8px;
  background: #111;
  color: #fff;
}

.replace-text {
  flex: 1;
  min-width: 0;
}

.replace-text h3 {
  margin: 0;
  font-size: 13px;
}

.replace-text p {
  margin: 5px 0 0;
  color: #777;
  font-size: 11px;
  line-height: 1.5;
}

.replace-btn {
  min-height: 38px;
  padding: 0 12px;
  border: 1px solid #111;
  border-radius: 7px;
  background: #fff;
  color: #111;
  font-size: 11px !important;
  font-weight: 800;
  cursor: pointer;
}

.replace-btn:hover {
  background: #111;
  color: #fff;
}

.resume-sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.side-card {
  margin-bottom: 0;
  padding: 19px;
}

.side-card-header {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 16px;
}

.side-card-header > div:last-child {
  min-width: 0;
}

.side-card h3 {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

.side-card-header p {
  margin: 4px 0 0;
  color: #888;
  font-size: 11px;
  line-height: 1.5;
}

.optimization-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid #eee;
}

.optimization-check {
  display: flex;
  flex: 0 0 25px;
  align-items: center;
  justify-content: center;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: #111;
  color: #fff;
}

.optimization-item > div:last-child {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.optimization-item strong {
  font-size: 12px;
}

.optimization-item span {
  color: #777;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.side-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 14px 0 0;
  margin-top: 4px;
  border: 0;
  border-top: 1px solid #eee;
  background: transparent;
  font-size: 12px !important;
  font-weight: 800;
  cursor: pointer;
}

.security-card {
  border-color: #111;
  background: #111;
  color: #fff;
}

.security-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 39px;
  height: 39px;
  margin-bottom: 13px;
  border-radius: 9px;
  background: #fff;
  color: #111;
}

.security-card h3 {
  color: #fff;
}

.security-card p {
  margin: 8px 0 0;
  color: #ccc;
  font-size: 12px;
  line-height: 1.7;
}

.format-list {
  margin-top: 15px;
  border-top: 1px solid #eee;
}

.format-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  font-weight: 800;
}

.format-item small {
  color: #777;
  font-size: 10px;
  font-weight: 500;
  text-align: right;
}

.size-info {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 13px;
  color: #777;
  font-size: 11px;
}

.quick-title {
  margin-bottom: 10px !important;
}

.quick-action {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 13px 0;
  border: 0;
  border-top: 1px solid #eee;
  background: transparent;
  color: #111;
  font-size: 12px !important;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.quick-action svg:last-child {
  flex-shrink: 0;
  margin-left: auto;
  color: #777;
}

.quick-action:hover,
.side-link:hover {
  text-decoration: underline;
}

.quick-action:disabled {
  opacity: .5;
}

.resume-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 65vh;
  text-align: center;
}

.loading-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #111;
  color: #fff;
  animation: resume-spin 1s linear infinite;
}

.resume-loading h2 {
  margin: 17px 0 5px;
  font-size: 19px;
}

.resume-loading p {
  max-width: 360px;
  padding: 0 12px;
  color: #777;
  font-size: 13px;
  line-height: 1.6;
}

.small-spin {
  animation: resume-spin 1s linear infinite;
}

@keyframes resume-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 1100px) {
  .resume-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-sidebar {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

@media (max-width: 760px) {
  .resume-page {
    padding: 22px 15px;
  }

  .resume-header {
    align-items: stretch;
    flex-direction: column;
    gap: 17px;
  }

  .header-upload-btn {
    width: 100%;
  }

  .resume-sidebar {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-card-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .score-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    text-align: center;
  }

  .score-details > p {
    max-width: 520px;
    margin-left: auto;
    margin-right: auto;
  }

  .text-action {
    justify-content: center;
  }

  .replace-upload {
    flex-wrap: wrap;
  }

  .replace-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .resume-page {
    padding: 18px 11px;
  }

  .resume-card,
  .section-card,
  .side-card {
    padding: 16px;
  }

  .upload-card {
    min-height: 325px;
    padding: 28px 15px;
  }

  .upload-card h2 {
    font-size: 19px;
  }

  .upload-rules {
    flex-direction: column;
    gap: 6px;
  }

  .resume-actions {
    flex-direction: column;
  }

  .action-btn,
  .action-btn.danger {
    width: 100%;
    margin-left: 0;
  }

  .section-title {
    align-items: flex-start;
  }

  .ai-label {
    font-size: 8px;
  }

  .score-circle {
    width: 135px;
    height: 135px;
  }

  .score-circle-inner {
    width: 108px;
    height: 108px;
  }

  .file-info {
    align-items: flex-start;
  }

  .processed-badge {
    white-space: normal;
  }
}

@media (prefers-reduced-motion: reduce) {
  .resume-page *,
  .resume-page *::before,
  .resume-page *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
