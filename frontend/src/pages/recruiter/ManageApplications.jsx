import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileText,
  Filter,
  Mail,
  MoreHorizontal,
  Phone,
  Search,
  UserRound,
  Users,
  X,
  XCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const ManageApplications = () => {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobFilter, setJobFilter] = useState("All");

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [menuId, setMenuId] = useState(null);

  const getToken = () => localStorage.getItem("access_token");

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    };
  };

  const normalizeList = (data) => {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.results)) return data.results;

    if (Array.isArray(data?.applications)) {
      return data.applications;
    }

    if (Array.isArray(data?.data)) return data.data;

    return [];
  };

  const normalizeApplication = (item, index) => {
    const candidate =
      item?.candidate ||
      item?.applicant ||
      item?.job_seeker ||
      {};

    const job = item?.job || {};

    const candidateName =
      typeof candidate === "string"
        ? candidate
        : candidate?.name ||
          candidate?.full_name ||
          [candidate?.first_name, candidate?.last_name]
            .filter(Boolean)
            .join(" ") ||
          item?.candidate_name ||
          item?.applicant_name ||
          "Candidate";

    const jobTitle =
      typeof job === "string"
        ? job
        : job?.title ||
          job?.name ||
          item?.job_title ||
          item?.position ||
          "Position";

    return {
      id:
        item?.id ||
        item?._id ||
        `application-${index}`,

      candidate: candidateName,

      email:
        item?.candidate_email ||
        item?.applicant_email ||
        candidate?.email ||
        item?.email ||
        "",

      phone:
        item?.candidate_phone ||
        item?.applicant_phone ||
        candidate?.phone ||
        candidate?.mobile ||
        item?.phone ||
        "",

      job: jobTitle,

      jobId:
        item?.job_id ||
        job?.id ||
        job?._id ||
        "",

      status:
        item?.status ||
        item?.application_status ||
        "Pending",

      matchScore:
        item?.match_score ??
        item?.ai_match_score ??
        item?.score ??
        null,

      resumeScore:
        item?.resume_score ??
        item?.cv_score ??
        null,

      appliedDate:
        item?.applied_at ||
        item?.created_at ||
        item?.application_date ||
        "",

      resume:
        item?.resume ||
        item?.resume_url ||
        item?.cv ||
        "",

      coverLetter:
        item?.cover_letter ||
        item?.coverLetter ||
        "",

      experience:
        item?.experience ||
        candidate?.experience ||
        "",

      education:
        item?.education ||
        candidate?.education ||
        "",

      location:
        item?.location ||
        candidate?.location ||
        "",

      notes: item?.notes || "",

      raw: item,
    };
  };

  const fetchApplications = async () => {
    setLoading(true);
    setError("");

    const endpoints = [
      `${API_BASE}/api/applications/`,
      `${API_BASE}/api/recruiters/applications/`,
      `${API_BASE}/api/recruiter/applications/`,
    ];

    let lastError =
      "Unable to load applications.";

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) {
          lastError =
            `Unable to load applications (${response.status}).`;
          continue;
        }

        const data = await response.json();

        const normalized = normalizeList(data).map(
          normalizeApplication
        );

        setApplications(normalized);
        setLoading(false);

        return;
      } catch (err) {
        lastError = "Unable to connect to the backend.";
      }
    }

    setApplications([]);
    setError(lastError);
    setLoading(false);
  };

  const fetchJobs = async () => {
    const endpoints = [
      `${API_BASE}/api/recruiters/jobs/`,
      `${API_BASE}/api/jobs/`,
      `${API_BASE}/api/recruiter/jobs/`,
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) continue;

        const data = await response.json();

        const list = normalizeList(data);

        setJobs(list);
        return;
      } catch (err) {
        // Try the next endpoint.
      }
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchJobs();
  }, []);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const jobOptions = useMemo(() => {
    const names = applications
      .map((item) => item.job)
      .filter(Boolean);

    jobs.forEach((job) => {
      const title =
        job?.title ||
        job?.name ||
        job?.job_title;

      if (title) names.push(title);
    });

    return [...new Set(names)];
  }, [applications, jobs]);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        application.candidate
          .toLowerCase()
          .includes(searchText) ||
        application.job
          .toLowerCase()
          .includes(searchText) ||
        application.email
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        application.status.toLowerCase() ===
          statusFilter.toLowerCase();

      const matchesJob =
        jobFilter === "All" ||
        application.job === jobFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesJob
      );
    });
  }, [
    applications,
    search,
    statusFilter,
    jobFilter,
  ]);

  const statistics = useMemo(() => {
    const total = applications.length;

    const pending = applications.filter(
      (item) =>
        item.status.toLowerCase() === "pending"
    ).length;

    const shortlisted = applications.filter(
      (item) =>
        item.status.toLowerCase() ===
        "shortlisted"
    ).length;

    const hired = applications.filter(
      (item) =>
        item.status.toLowerCase() === "hired"
    ).length;

    return {
      total,
      pending,
      shortlisted,
      hired,
    };
  }, [applications]);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    if (!name) return "C";

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "shortlisted":
        return "status shortlisted";

      case "hired":
        return "status hired";

      case "rejected":
        return "status rejected";

      case "reviewed":
        return "status reviewed";

      default:
        return "status pending";
    }
  };

  const formatScore = (score) => {
    if (
      score === null ||
      score === undefined ||
      score === ""
    ) {
      return "—";
    }

    const numericScore = Number(score);

    if (Number.isNaN(numericScore)) {
      return score;
    }

    return `${Math.round(numericScore)}%`;
  };

  const updateApplicationStatus = async (
    application,
    newStatus
  ) => {
    setMenuId(null);

    const applicationId = application.id;

    try {
      const response = await fetch(
        `${API_BASE}/api/applications/${applicationId}/`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Status update failed");
      }

      const data = await response.json();

      setApplications((previous) =>
        previous.map((item) =>
          item.id === applicationId
            ? normalizeApplication(data, 0)
            : item
        )
      );

      setSelectedApplication((previous) =>
        previous?.id === applicationId
          ? normalizeApplication(data, 0)
          : previous
      );

      setSuccessMessage(
        `Application marked as ${newStatus}.`
      );
    } catch (err) {
      /*
        Local fallback allows the interface to remain usable
        while the backend endpoint is being configured.
      */

      setApplications((previous) =>
        previous.map((item) =>
          item.id === applicationId
            ? {
                ...item,
                status: newStatus,
              }
            : item
        )
      );

      setSelectedApplication((previous) =>
        previous?.id === applicationId
          ? {
              ...previous,
              status: newStatus,
            }
          : previous
      );

      setSuccessMessage(
        `Application marked as ${newStatus} locally.`
      );
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setJobFilter("All");
  };

  const downloadResume = (application) => {
    if (!application.resume) {
      setError(
        "Resume file is not available for this application."
      );
      return;
    }

    const resumeUrl = application.resume.startsWith("http")
      ? application.resume
      : `${API_BASE}${application.resume}`;

    window.open(resumeUrl, "_blank");
  };

  return (
    <div className="manage-applications-page">
      <style>{styles}</style>

      <div className="page-container">
        {/* Page Header */}
        <div className="page-header">
          <div>
            <div className="breadcrumb">
              Recruiter <span>/</span> Applications
            </div>

            <h1>Manage Applications</h1>

            <p>
              Review candidates and manage job applications
              from one place.
            </p>
          </div>
        </div>

        {/* Alerts */}
        {successMessage && (
          <div className="success-alert">
            <CheckCircle2 size={18} />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="error-alert">
            <XCircle size={18} />

            <span>{error}</span>

            <button
              onClick={() => {
                setError("");
                fetchApplications();
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={20} />
            </div>

            <div>
              <span>Total Applications</span>
              <strong>{statistics.total}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pending-icon">
              <Clock3 size={20} />
            </div>

            <div>
              <span>Pending Review</span>
              <strong>{statistics.pending}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon shortlist-icon">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <span>Shortlisted</span>
              <strong>
                {statistics.shortlisted}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon hired-icon">
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <span>Hired</span>
              <strong>{statistics.hired}</strong>
            </div>
          </div>
        </div>

        {/* Applications Card */}
        <div className="content-card">
          {/* Toolbar */}
          <div className="toolbar">
            <div className="search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search candidate, email or position..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <div className="filter-area">
              <div className="filter-item">
                <Filter size={15} />

                <select
                  value={jobFilter}
                  onChange={(event) =>
                    setJobFilter(event.target.value)
                  }
                >
                  <option value="All">
                    All Jobs
                  </option>

                  {jobOptions.map((job) => (
                    <option key={job} value={job}>
                      {job}
                    </option>
                  ))}
                </select>
              </div>

              <select
                className="status-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">
                  All Status
                </option>
                <option value="Pending">
                  Pending
                </option>
                <option value="Reviewed">
                  Reviewed
                </option>
                <option value="Shortlisted">
                  Shortlisted
                </option>
                <option value="Rejected">
                  Rejected
                </option>
                <option value="Hired">
                  Hired
                </option>
              </select>

              {(search ||
                statusFilter !== "All" ||
                jobFilter !== "All") && (
                <button
                  className="clear-button"
                  onClick={clearFilters}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>

              <p>Loading applications...</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={30} />
              </div>

              <h3>No applications found</h3>

              <p>
                {search ||
                statusFilter !== "All" ||
                jobFilter !== "All"
                  ? "Try changing your search or filters."
                  : "Applications submitted by candidates will appear here."}
              </p>

              {(search ||
                statusFilter !== "All" ||
                jobFilter !== "All") && (
                <button
                  className="secondary-button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Table */}
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Position</th>
                      <th>Applied</th>
                      <th>Match Score</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredApplications.map(
                      (application) => (
                        <tr key={application.id}>
                          <td>
                            <div className="candidate-cell">
                              <div className="candidate-avatar">
                                {getInitials(
                                  application.candidate
                                )}
                              </div>

                              <div>
                                <button
                                  className="candidate-name"
                                  onClick={() =>
                                    setSelectedApplication(
                                      application
                                    )
                                  }
                                >
                                  {application.candidate}
                                </button>

                                {application.email && (
                                  <span className="candidate-email">
                                    {application.email}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="job-cell">
                              <BriefcaseBusiness
                                size={15}
                              />

                              <span>
                                {application.job}
                              </span>
                            </div>
                          </td>

                          <td>
                            <span className="date-text">
                              {formatDate(
                                application.appliedDate
                              )}
                            </span>
                          </td>

                          <td>
                            <div className="score-cell">
                              <strong>
                                {formatScore(
                                  application.matchScore
                                )}
                              </strong>

                              {application.matchScore !==
                                null &&
                                application.matchScore !==
                                  undefined && (
                                  <div className="score-bar">
                                    <span
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          Math.max(
                                            0,
                                            Number(
                                              application.matchScore
                                            ) || 0
                                          )
                                        )}%`,
                                      }}
                                    ></span>
                                  </div>
                                )}
                            </div>
                          </td>

                          <td>
                            <span
                              className={getStatusClass(
                                application.status
                              )}
                            >
                              {application.status}
                            </span>
                          </td>

                          <td>
                            <div className="action-wrapper">
                              <button
                                className="view-button"
                                onClick={() =>
                                  setSelectedApplication(
                                    application
                                  )
                                }
                              >
                                <Eye size={15} />
                                View
                              </button>

                              <button
                                className="icon-button"
                                onClick={() =>
                                  setMenuId(
                                    menuId ===
                                      application.id
                                      ? null
                                      : application.id
                                  )
                                }
                              >
                                <MoreHorizontal
                                  size={18}
                                />
                              </button>

                              {menuId ===
                                application.id && (
                                <div className="action-menu">
                                  <button
                                    onClick={() => {
                                      setSelectedApplication(
                                        application
                                      );
                                      setMenuId(null);
                                    }}
                                  >
                                    <Eye size={15} />
                                    View Application
                                  </button>

                                  {application.resume && (
                                    <button
                                      onClick={() => {
                                        downloadResume(
                                          application
                                        );
                                        setMenuId(null);
                                      }}
                                    >
                                      <Download
                                        size={15}
                                      />
                                      View Resume
                                    </button>
                                  )}

                                  {application.status !==
                                    "Shortlisted" && (
                                    <button
                                      onClick={() =>
                                        updateApplicationStatus(
                                          application,
                                          "Shortlisted"
                                        )
                                      }
                                    >
                                      <CheckCircle2
                                        size={15}
                                      />
                                      Shortlist
                                    </button>
                                  )}

                                  {application.status !==
                                    "Reviewed" && (
                                    <button
                                      onClick={() =>
                                        updateApplicationStatus(
                                          application,
                                          "Reviewed"
                                        )
                                      }
                                    >
                                      <FileText
                                        size={15}
                                      />
                                      Mark Reviewed
                                    </button>
                                  )}

                                  {application.status !==
                                    "Hired" && (
                                    <button
                                      onClick={() =>
                                        updateApplicationStatus(
                                          application,
                                          "Hired"
                                        )
                                      }
                                    >
                                      <BriefcaseBusiness
                                        size={15}
                                      />
                                      Mark Hired
                                    </button>
                                  )}

                                  {application.status !==
                                    "Rejected" && (
                                    <button
                                      className="danger-item"
                                      onClick={() =>
                                        updateApplicationStatus(
                                          application,
                                          "Rejected"
                                        )
                                      }
                                    >
                                      <XCircle
                                        size={15}
                                      />
                                      Reject
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span>
                  Showing{" "}
                  <strong>
                    {filteredApplications.length}
                  </strong>{" "}
                  of{" "}
                  <strong>
                    {applications.length}
                  </strong>{" "}
                  applications
                </span>

                <span className="footer-note">
                  Review candidate profiles before changing
                  application status.
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedApplication(null)
          }
        >
          <div
            className="details-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="modal-header">
              <div className="candidate-heading">
                <div className="large-avatar">
                  {getInitials(
                    selectedApplication.candidate
                  )}
                </div>

                <div>
                  <span className="modal-label">
                    Candidate Application
                  </span>

                  <h2>
                    {selectedApplication.candidate}
                  </h2>

                  <p>
                    {selectedApplication.job}
                  </p>
                </div>
              </div>

              <button
                className="modal-close"
                onClick={() =>
                  setSelectedApplication(null)
                }
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="application-summary">
                <div className="summary-box">
                  <span>Application Status</span>

                  <strong>
                    <span
                      className={getStatusClass(
                        selectedApplication.status
                      )}
                    >
                      {selectedApplication.status}
                    </span>
                  </strong>
                </div>

                <div className="summary-box">
                  <span>Match Score</span>

                  <strong className="large-score">
                    {formatScore(
                      selectedApplication.matchScore
                    )}
                  </strong>
                </div>

                <div className="summary-box">
                  <span>Applied Date</span>

                  <strong>
                    {formatDate(
                      selectedApplication.appliedDate
                    )}
                  </strong>
                </div>
              </div>

              <div className="details-section">
                <h3>Contact Information</h3>

                <div className="contact-grid">
                  {selectedApplication.email && (
                    <div className="contact-item">
                      <Mail size={17} />

                      <div>
                        <span>Email</span>
                        <strong>
                          {selectedApplication.email}
                        </strong>
                      </div>
                    </div>
                  )}

                  {selectedApplication.phone && (
                    <div className="contact-item">
                      <Phone size={17} />

                      <div>
                        <span>Phone</span>
                        <strong>
                          {selectedApplication.phone}
                        </strong>
                      </div>
                    </div>
                  )}

                  {selectedApplication.location && (
                    <div className="contact-item">
                      <MapPinIcon />

                      <div>
                        <span>Location</span>
                        <strong>
                          {selectedApplication.location}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="details-section">
                <h3>Professional Information</h3>

                <div className="info-grid">
                  <div className="info-item">
                    <span>Position</span>

                    <strong>
                      {selectedApplication.job}
                    </strong>
                  </div>

                  <div className="info-item">
                    <span>Experience</span>

                    <strong>
                      {selectedApplication.experience ||
                        "Not provided"}
                    </strong>
                  </div>

                  <div className="info-item">
                    <span>Education</span>

                    <strong>
                      {selectedApplication.education ||
                        "Not provided"}
                    </strong>
                  </div>

                  <div className="info-item">
                    <span>Resume Score</span>

                    <strong>
                      {formatScore(
                        selectedApplication.resumeScore
                      )}
                    </strong>
                  </div>
                </div>
              </div>

              {selectedApplication.coverLetter && (
                <div className="details-section">
                  <h3>Cover Letter</h3>

                  <div className="cover-letter">
                    {selectedApplication.coverLetter}
                  </div>
                </div>
              )}

              {selectedApplication.notes && (
                <div className="details-section">
                  <h3>Recruiter Notes</h3>

                  <div className="cover-letter">
                    {selectedApplication.notes}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              {selectedApplication.resume && (
                <button
                  className="secondary-button"
                  onClick={() =>
                    downloadResume(
                      selectedApplication
                    )
                  }
                >
                  <Download size={16} />
                  View Resume
                </button>
              )}

              {selectedApplication.status !==
                "Rejected" && (
                <button
                  className="secondary-button danger-button"
                  onClick={() =>
                    updateApplicationStatus(
                      selectedApplication,
                      "Rejected"
                    )
                  }
                >
                  <XCircle size={16} />
                  Reject
                </button>
              )}

              {selectedApplication.status !==
                "Shortlisted" && (
                <button
                  className="primary-button"
                  onClick={() =>
                    updateApplicationStatus(
                      selectedApplication,
                      "Shortlisted"
                    )
                  }
                >
                  <CheckCircle2 size={16} />
                  Shortlist
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MapPinIcon = () => (
  <span className="location-icon">
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  </span>
);

const styles = `
  * {
    box-sizing: border-box;
  }

  .manage-applications-page {
    min-height: 100vh;
    background: #f6f7f9;
    color: #111827;
    font-family:
      Inter,
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;
  }

  .page-container {
    max-width: 1500px;
    margin: 0 auto;
    padding: 30px;
  }

  .page-header {
    margin-bottom: 25px;
  }

  .breadcrumb {
    color: #9ca3af;
    font-size: 13px;
    margin-bottom: 8px;
  }

  .breadcrumb span {
    margin: 0 6px;
  }

  .page-header h1 {
    margin: 0;
    font-size: 29px;
    font-weight: 700;
    letter-spacing: -0.5px;
  }

  .page-header p {
    margin: 7px 0 0;
    color: #6b7280;
    font-size: 14px;
  }

  .success-alert,
  .error-alert {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 45px;
    padding: 10px 14px;
    margin-bottom: 18px;
    border-radius: 8px;
    font-size: 13px;
  }

  .success-alert {
    color: #166534;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
  }

  .error-alert {
    color: #991b1b;
    background: #fef2f2;
    border: 1px solid #fecaca;
  }

  .error-alert button {
    margin-left: auto;
    border: 0;
    background: transparent;
    color: #991b1b;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 20px;
  }

  .stat-card {
    min-height: 100px;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 9px;
    padding: 18px;
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .stat-icon {
    width: 44px;
    height: 44px;
    border-radius: 8px;
    background: #f3f4f6;
    color: #374151;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .pending-icon {
    background: #f9fafb;
    color: #4b5563;
  }

  .shortlist-icon {
    background: #f0fdf4;
    color: #166534;
  }

  .hired-icon {
    background: #f3f4f6;
    color: #111827;
  }

  .stat-card span {
    display: block;
    color: #6b7280;
    font-size: 12px;
    margin-bottom: 5px;
  }

  .stat-card strong {
    font-size: 23px;
    font-weight: 700;
    color: #111827;
  }

  .content-card {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 9px;
    overflow: visible;
  }

  .toolbar {
    padding: 17px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .search-box {
    height: 40px;
    width: min(410px, 100%);
    padding: 0 12px;
    display: flex;
    align-items: center;
    gap: 9px;
    color: #9ca3af;
    border: 1px solid #d1d5db;
    border-radius: 7px;
    background: #ffffff;
  }

  .search-box:focus-within {
    border-color: #111827;
  }

  .search-box input {
    width: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: #111827;
    font-size: 13px;
  }

  .filter-area {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-item {
    height: 40px;
    min-width: 145px;
    padding: 0 10px;
    display: flex;
    align-items: center;
    gap: 7px;
    border: 1px solid #d1d5db;
    border-radius: 7px;
    color: #6b7280;
  }

  .filter-item select {
    width: 100%;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: #374151;
    font-size: 13px;
  }

  .status-select {
    height: 40px;
    min-width: 125px;
    padding: 0 10px;
    border: 1px solid #d1d5db;
    border-radius: 7px;
    outline: 0;
    background: #ffffff;
    color: #374151;
    font-size: 13px;
  }

  .clear-button {
    height: 40px;
    padding: 0 12px;
    border: 1px solid #d1d5db;
    border-radius: 7px;
    background: #ffffff;
    color: #4b5563;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
  }

  .clear-button:hover {
    background: #f3f4f6;
  }

  .table-wrapper {
    width: 100%;
    overflow-x: auto;
  }

  table {
    width: 100%;
    min-width: 1050px;
    border-collapse: collapse;
  }

  th {
    padding: 13px 17px;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
    color: #6b7280;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  td {
    padding: 15px 17px;
    border-bottom: 1px solid #f0f1f3;
    vertical-align: middle;
    font-size: 13px;
  }

  tbody tr:hover {
    background: #fafafa;
  }

  .candidate-cell {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 210px;
  }

  .candidate-avatar {
    width: 38px;
    height: 38px;
    border-radius: 8px;
    background: #111827;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 12px;
    font-weight: 700;
  }

  .candidate-name {
    display: block;
    padding: 0;
    border: 0;
    background: transparent;
    color: #111827;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
  }

  .candidate-name:hover {
    text-decoration: underline;
  }

  .candidate-email {
    display: block;
    max-width: 190px;
    margin-top: 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #9ca3af;
    font-size: 11px;
  }

  .job-cell {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #4b5563;
    font-weight: 500;
    max-width: 220px;
  }

  .job-cell span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .date-text {
    color: #4b5563;
    white-space: nowrap;
  }

  .score-cell {
    min-width: 75px;
  }

  .score-cell strong {
    display: block;
    margin-bottom: 5px;
    font-size: 13px;
  }

  .score-bar {
    width: 55px;
    height: 4px;
    overflow: hidden;
    border-radius: 999px;
    background: #e5e7eb;
  }

  .score-bar span {
    display: block;
    height: 100%;
    background: #111827;
    border-radius: 999px;
  }

  .status {
    display: inline-flex;
    align-items: center;
    min-height: 25px;
    padding: 4px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .status.pending {
    background: #f3f4f6;
    color: #4b5563;
  }

  .status.reviewed {
    background: #f9fafb;
    color: #374151;
    border: 1px solid #e5e7eb;
  }

  .status.shortlisted {
    background: #f0fdf4;
    color: #166534;
  }

  .status.hired {
    background: #111827;
    color: #ffffff;
  }

  .status.rejected {
    background: #fef2f2;
    color: #991b1b;
  }

  .action-wrapper {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    position: relative;
  }

  .view-button {
    height: 32px;
    padding: 0 10px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #ffffff;
    color: #374151;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
  }

  .view-button:hover {
    background: #f3f4f6;
  }

  .icon-button {
    width: 32px;
    height: 32px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: #6b7280;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .icon-button:hover {
    border-color: #e5e7eb;
    background: #f9fafb;
    color: #111827;
  }

  .action-menu {
    position: absolute;
    right: 0;
    top: 38px;
    z-index: 30;
    width: 195px;
    padding: 6px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #ffffff;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.11);
  }

  .action-menu button {
    width: 100%;
    height: 34px;
    padding: 0 9px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: #374151;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    text-align: left;
    font-size: 12px;
  }

  .action-menu button:hover {
    background: #f3f4f6;
  }

  .action-menu .danger-item {
    color: #991b1b;
  }

  .table-footer {
    min-height: 51px;
    padding: 0 17px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #6b7280;
    font-size: 12px;
  }

  .table-footer strong {
    color: #374151;
  }

  .footer-note {
    color: #9ca3af;
  }

  .loading-state,
  .empty-state {
    min-height: 360px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 35px;
  }

  .spinner {
    width: 30px;
    height: 30px;
    margin-bottom: 12px;
    border: 3px solid #e5e7eb;
    border-top-color: #111827;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .loading-state p,
  .empty-state p {
    margin: 0;
    color: #6b7280;
    font-size: 13px;
  }

  .empty-icon {
    width: 65px;
    height: 65px;
    margin-bottom: 15px;
    border-radius: 10px;
    background: #f3f4f6;
    color: #6b7280;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .empty-state h3 {
    margin: 0 0 7px;
    font-size: 17px;
  }

  .empty-state p {
    max-width: 430px;
    margin-bottom: 18px;
  }

  .primary-button,
  .secondary-button {
    min-height: 40px;
    padding: 0 15px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    transition: 0.18s ease;
  }

  .primary-button {
    border: 1px solid #111827;
    background: #111827;
    color: #ffffff;
  }

  .primary-button:hover {
    background: #000000;
  }

  .secondary-button {
    border: 1px solid #d1d5db;
    background: #ffffff;
    color: #374151;
  }

  .secondary-button:hover {
    background: #f3f4f6;
  }

  .danger-button {
    color: #991b1b;
  }

  /* Modal */

  .modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 100;
    padding: 25px;
    background: rgba(17, 24, 39, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-y: auto;
  }

  .details-modal {
    width: min(760px, 100%);
    max-height: calc(100vh - 50px);
    overflow-y: auto;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    background: #ffffff;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.18);
  }

  .modal-header {
    padding: 21px 23px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
  }

  .candidate-heading {
    display: flex;
    align-items: center;
    gap: 13px;
  }

  .large-avatar {
    width: 52px;
    height: 52px;
    border-radius: 9px;
    background: #111827;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .modal-label {
    display: block;
    margin-bottom: 5px;
    color: #9ca3af;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .modal-header h2 {
    margin: 0;
    font-size: 21px;
  }

  .modal-header p {
    margin: 4px 0 0;
    color: #6b7280;
    font-size: 13px;
  }

  .modal-close {
    width: 35px;
    height: 35px;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    background: #ffffff;
    color: #6b7280;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .modal-close:hover {
    background: #f3f4f6;
    color: #111827;
  }

  .modal-body {
    padding: 20px 23px;
  }

  .application-summary {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 11px;
    margin-bottom: 23px;
  }

  .summary-box {
    padding: 13px;
    border: 1px solid #e5e7eb;
    border-radius: 7px;
    background: #f9fafb;
  }

  .summary-box > span {
    display: block;
    margin-bottom: 7px;
    color: #9ca3af;
    font-size: 11px;
  }

  .summary-box > strong {
    display: block;
    color: #374151;
    font-size: 13px;
  }

  .summary-box .status {
    font-size: 10px;
  }

  .large-score {
    font-size: 20px !important;
  }

  .details-section {
    margin-bottom: 22px;
  }

  .details-section h3 {
    margin: 0 0 11px;
    color: #111827;
    font-size: 14px;
  }

  .contact-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .contact-item {
    min-width: 0;
    padding: 12px;
    border: 1px solid #e5e7eb;
    border-radius: 7px;
    display: flex;
    align-items: flex-start;
    gap: 9px;
    color: #6b7280;
  }

  .contact-item > div {
    min-width: 0;
  }

  .contact-item span {
    display: block;
    margin-bottom: 4px;
    color: #9ca3af;
    font-size: 10px;
  }

  .contact-item strong {
    display: block;
    color: #374151;
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .info-item {
    padding: 12px;
    border: 1px solid #e5e7eb;
    border-radius: 7px;
  }

  .info-item span {
    display: block;
    margin-bottom: 5px;
    color: #9ca3af;
    font-size: 10px;
  }

  .info-item strong {
    color: #374151;
    font-size: 12px;
    font-weight: 600;
  }

  .cover-letter {
    padding: 14px;
    border: 1px solid #e5e7eb;
    border-radius: 7px;
    background: #f9fafb;
    color: #4b5563;
    font-size: 13px;
    line-height: 1.65;
    white-space: pre-wrap;
  }

  .modal-footer {
    padding: 15px 23px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }

  @media (max-width: 1050px) {
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .toolbar {
      align-items: stretch;
      flex-direction: column;
    }

    .search-box {
      width: 100%;
    }

    .filter-area {
      flex-wrap: wrap;
    }
  }

  @media (max-width: 700px) {
    .page-container {
      padding: 22px 16px;
    }

    .stats-grid {
      grid-template-columns: 1fr;
    }

    .filter-area {
      width: 100%;
    }

    .filter-item,
    .status-select {
      flex: 1;
    }

    .application-summary,
    .contact-grid,
    .info-grid {
      grid-template-columns: 1fr;
    }

    .table-footer {
      align-items: flex-start;
      flex-direction: column;
      justify-content: center;
      gap: 5px;
      padding: 11px 15px;
    }
  }

  @media (max-width: 520px) {
    .page-container {
      padding: 18px 12px;
    }

    .page-header h1 {
      font-size: 24px;
    }

    .filter-area {
      flex-direction: column;
    }

    .filter-item,
    .status-select,
    .clear-button {
      width: 100%;
    }

    .modal-overlay {
      padding: 10px;
    }

    .details-modal {
      max-height: calc(100vh - 20px);
    }

    .modal-header {
      padding: 17px;
    }

    .modal-body {
      padding: 17px;
    }

    .modal-footer {
      padding: 14px 17px;
      flex-direction: column;
    }

    .modal-footer button {
      width: 100%;
    }

    .candidate-heading {
      align-items: flex-start;
    }

    .large-avatar {
      width: 44px;
      height: 44px;
    }
  }
`;

export default ManageApplications;