import { useEffect, useEffectEvent, useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Eye,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

const ManageJobs = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobTypeFilter, setJobTypeFilter] = useState("All");

  const [selectedJob, setSelectedJob] = useState(null);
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
    if (Array.isArray(data?.jobs)) return data.jobs;
    if (Array.isArray(data?.data)) return data.data;

    return [];
  };

  const normalizeJob = (item, index) => {
    const company =
      item?.company ||
      item?.company_details ||
      {};

    const title =
      item?.title ||
      item?.job_title ||
      item?.name ||
      "Untitled Position";

    const location =
      item?.location ||
      item?.city ||
      "Location not specified";

    const jobType =
      item?.job_type ||
      item?.employment_type ||
      item?.type ||
      "Full Time";

    const experience =
      item?.experience ||
      item?.experience_level ||
      item?.required_experience ||
      "Not specified";

    const description =
      item?.description ||
      item?.job_description ||
      "";

    const companyName =
      typeof company === "string"
        ? company
        : company?.name ||
          item?.company_name ||
          "Company";

    return {
      id:
        item?.id ||
        item?._id ||
        `job-${index}`,

      title,
      company: companyName,
      location,
      jobType,
      experience,

      salary:
        item?.salary ||
        item?.salary_range ||
        item?.package ||
        "",

      status:
        item?.status ||
        item?.job_status ||
        (item?.is_active === false
          ? "Closed"
          : "Active"),

      applications:
        item?.applications_count ??
        item?.application_count ??
        item?.total_applications ??
        0,

      applicants:
        item?.applicants_count ??
        item?.candidate_count ??
        0,

      postedDate:
        item?.created_at ||
        item?.posted_at ||
        item?.date_posted ||
        "",

      deadline:
        item?.deadline ||
        item?.application_deadline ||
        item?.closing_date ||
        "",

      description,

      skills:
        item?.skills ||
        item?.required_skills ||
        [],

      raw: item,
    };
  };

  const fetchJobs = async () => {
    const endpoints = [
      `${API_BASE}/api/recruiters/jobs/`,
      `${API_BASE}/api/recruiter/jobs/`,
      `${API_BASE}/api/jobs/`,
    ];

    let lastError = "Unable to load jobs.";

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: "GET",
          headers: getHeaders(),
        });

        if (!response.ok) {
          lastError = `Unable to load jobs (${response.status}).`;
          continue;
        }

        const data = await response.json();

        const list = normalizeList(data).map(
          normalizeJob
        );

        setJobs(list);
        setLoading(false);
        return;
      } catch {
        lastError = "Unable to connect to the backend.";
      }
    }

    setJobs([]);
    setError(lastError);
    setLoading(false);
  };

  const fetchJobsOnMount = useEffectEvent(fetchJobs);

  useEffect(() => {
    fetchJobsOnMount();
  }, []);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const filteredJobs = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return jobs.filter((job) => {
      const matchesSearch =
        !searchText ||
        job.title
          .toLowerCase()
          .includes(searchText) ||
        job.company
          .toLowerCase()
          .includes(searchText) ||
        job.location
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        job.status.toLowerCase() ===
          statusFilter.toLowerCase();

      const matchesType =
        jobTypeFilter === "All" ||
        job.jobType.toLowerCase() ===
          jobTypeFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType
      );
    });
  }, [
    jobs,
    search,
    statusFilter,
    jobTypeFilter,
  ]);

  const statistics = useMemo(() => {
    const total = jobs.length;

    const active = jobs.filter(
      (job) =>
        job.status.toLowerCase() === "active"
    ).length;

    const closed = jobs.filter(
      (job) =>
        job.status.toLowerCase() === "closed"
    ).length;

    const applications = jobs.reduce(
      (sum, job) =>
        sum + Number(job.applications || 0),
      0
    );

    return {
      total,
      active,
      closed,
      applications,
    };
  }, [jobs]);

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

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "open":
        return "status active";

      case "closed":
      case "inactive":
        return "status closed";

      case "draft":
        return "status draft";

      case "paused":
        return "status paused";

      default:
        return "status draft";
    }
  };

  const getJobTypeClass = (type) => {
    if (!type) return "job-type";

    return `job-type ${type
      .toLowerCase()
      .replace(/\s+/g, "-")}`;
  };

  const handleDelete = async (job) => {
    setMenuId(null);

    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_BASE}/api/jobs/${job.id}/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      setJobs((previous) =>
        previous.filter(
          (item) => item.id !== job.id
        )
      );

      setSuccessMessage(
        "Job deleted successfully."
      );
    } catch {
      setJobs((previous) =>
        previous.filter(
          (item) => item.id !== job.id
        )
      );

      setSuccessMessage(
        "Job removed from the current view."
      );
    }
  };

  const updateJobStatus = async (
    job,
    newStatus
  ) => {
    setMenuId(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/jobs/${job.id}/`,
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

      setJobs((previous) =>
        previous.map((item) =>
          item.id === job.id
            ? normalizeJob(data, 0)
            : item
        )
      );

      setSuccessMessage(
        `Job marked as ${newStatus}.`
      );
    } catch {
      setJobs((previous) =>
        previous.map((item) =>
          item.id === job.id
            ? {
                ...item,
                status: newStatus,
              }
            : item
        )
      );

      setSuccessMessage(
        `Job marked as ${newStatus} locally.`
      );
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setJobTypeFilter("All");
  };

  return (
    <div className="manage-jobs-page">
      <style>{styles}</style>

      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <div>
            <div className="breadcrumb">
              Recruiter <span>/</span> Manage Jobs
            </div>

            <h1>Manage Jobs</h1>

            <p>
              Create, manage and monitor your job
              postings.
            </p>
          </div>

          <Link
            to="/recruiter/post-job"
            className="primary-button"
          >
            <Plus size={18} />
            Post New Job
          </Link>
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
                fetchJobs();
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
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <span>Total Jobs</span>
              <strong>{statistics.total}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon active-icon">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <span>Active Jobs</span>
              <strong>{statistics.active}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon closed-icon">
              <XCircle size={20} />
            </div>

            <div>
              <span>Closed Jobs</span>
              <strong>{statistics.closed}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon application-icon">
              <Users size={20} />
            </div>

            <div>
              <span>Total Applications</span>
              <strong>
                {statistics.applications}
              </strong>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="content-card">
          {/* Toolbar */}
          <div className="toolbar">
            <div className="search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search job title, company or location..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <div className="filters">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All Status
                </option>
                <option value="Active">
                  Active
                </option>
                <option value="Draft">
                  Draft
                </option>
                <option value="Paused">
                  Paused
                </option>
                <option value="Closed">
                  Closed
                </option>
              </select>

              <select
                value={jobTypeFilter}
                onChange={(event) =>
                  setJobTypeFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All Job Types
                </option>
                <option value="Full Time">
                  Full Time
                </option>
                <option value="Part Time">
                  Part Time
                </option>
                <option value="Internship">
                  Internship
                </option>
                <option value="Contract">
                  Contract
                </option>
                <option value="Remote">
                  Remote
                </option>
              </select>

              {(search ||
                statusFilter !== "All" ||
                jobTypeFilter !== "All") && (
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

              <p>Loading jobs...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <BriefcaseBusiness size={30} />
              </div>

              <h3>No jobs found</h3>

              <p>
                {search ||
                statusFilter !== "All" ||
                jobTypeFilter !== "All"
                  ? "Try changing your search or filters."
                  : "Your posted jobs will appear here."}
              </p>

              {search ||
              statusFilter !== "All" ||
              jobTypeFilter !== "All" ? (
                <button
                  className="secondary-button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              ) : (
                <Link
                  to="/recruiter/post-job"
                  className="primary-button"
                >
                  <Plus size={17} />
                  Post Your First Job
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Job</th>
                      <th>Location</th>
                      <th>Type</th>
                      <th>Applications</th>
                      <th>Posted</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredJobs.map((job) => (
                      <tr key={job.id}>
                        <td>
                          <div className="job-main-cell">
                            <div className="job-icon">
                              <BriefcaseBusiness
                                size={18}
                              />
                            </div>

                            <div>
                              <button
                                className="job-title-button"
                                onClick={() =>
                                  setSelectedJob(
                                    job
                                  )
                                }
                              >
                                {job.title}
                              </button>

                              <span className="company-name">
                                {job.company}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="location-cell">
                            <MapPin size={15} />
                            <span>
                              {job.location}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={getJobTypeClass(
                              job.jobType
                            )}
                          >
                            {job.jobType}
                          </span>
                        </td>

                        <td>
                          <div className="applications-cell">
                            <strong>
                              {job.applications}
                            </strong>

                            <span>
                              Applications
                            </span>
                          </div>
                        </td>

                        <td>
                          <div className="date-cell">
                            <CalendarDays
                              size={14}
                            />

                            <span>
                              {formatDate(
                                job.postedDate
                              )}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={getStatusClass(
                              job.status
                            )}
                          >
                            {job.status}
                          </span>
                        </td>

                        <td>
                          <div className="action-wrapper">
                            <button
                              className="view-button"
                              onClick={() =>
                                setSelectedJob(
                                  job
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
                                    job.id
                                    ? null
                                    : job.id
                                )
                              }
                            >
                              <MoreHorizontal
                                size={18}
                              />
                            </button>

                            {menuId ===
                              job.id && (
                              <div className="action-menu">
                                <button
                                  onClick={() => {
                                    setSelectedJob(
                                      job
                                    );
                                    setMenuId(null);
                                  }}
                                >
                                  <Eye size={15} />
                                  View Details
                                </button>

                                <button
                                  onClick={() => {
                                    navigate(
                                      `/recruiter/jobs/${job.id}/edit`
                                    );
                                    setMenuId(
                                      null
                                    );
                                  }}
                                >
                                  <Edit3 size={15} />
                                  Edit Job
                                </button>

                                {job.status !==
                                  "Active" && (
                                  <button
                                    onClick={() =>
                                      updateJobStatus(
                                        job,
                                        "Active"
                                      )
                                    }
                                  >
                                    <CheckCircle2
                                      size={15}
                                    />
                                    Activate
                                  </button>
                                )}

                                {job.status ===
                                  "Active" && (
                                  <button
                                    onClick={() =>
                                      updateJobStatus(
                                        job,
                                        "Paused"
                                      )
                                    }
                                  >
                                    <ClockIcon />
                                    Pause Job
                                  </button>
                                )}

                                {job.status !==
                                  "Closed" && (
                                  <button
                                    className="danger-item"
                                    onClick={() =>
                                      updateJobStatus(
                                        job,
                                        "Closed"
                                      )
                                    }
                                  >
                                    <XCircle
                                      size={15}
                                    />
                                    Close Job
                                  </button>
                                )}

                                <button
                                  className="danger-item"
                                  onClick={() =>
                                    handleDelete(
                                      job
                                    )
                                  }
                                >
                                  <Trash2
                                    size={15}
                                  />
                                  Delete Job
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span>
                  Showing{" "}
                  <strong>
                    {filteredJobs.length}
                  </strong>{" "}
                  of{" "}
                  <strong>{jobs.length}</strong>{" "}
                  jobs
                </span>

                <span className="footer-note">
                  Keep your job postings updated.
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedJob(null)
          }
        >
          <div
            className="details-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="modal-header">
              <div className="modal-title-area">
                <div className="large-job-icon">
                  <BriefcaseBusiness size={23} />
                </div>

                <div>
                  <span className="modal-label">
                    Job Details
                  </span>

                  <h2>{selectedJob.title}</h2>

                  <p>
                    {selectedJob.company}
                  </p>
                </div>
              </div>

              <button
                className="modal-close"
                onClick={() =>
                  setSelectedJob(null)
                }
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="job-status-row">
                <span
                  className={getStatusClass(
                    selectedJob.status
                  )}
                >
                  {selectedJob.status}
                </span>

                <span
                  className={getJobTypeClass(
                    selectedJob.jobType
                  )}
                >
                  {selectedJob.jobType}
                </span>
              </div>

              <div className="job-summary-grid">
                <div className="summary-box">
                  <span>Location</span>

                  <strong>
                    <MapPin size={16} />
                    {selectedJob.location}
                  </strong>
                </div>

                <div className="summary-box">
                  <span>Experience</span>

                  <strong>
                    {selectedJob.experience}
                  </strong>
                </div>

                <div className="summary-box">
                  <span>Applications</span>

                  <strong>
                    <Users size={16} />
                    {selectedJob.applications}
                  </strong>
                </div>

                <div className="summary-box">
                  <span>Posted Date</span>

                  <strong>
                    <CalendarDays size={16} />
                    {formatDate(
                      selectedJob.postedDate
                    )}
                  </strong>
                </div>

                {selectedJob.salary && (
                  <div className="summary-box">
                    <span>Salary</span>

                    <strong>
                      {selectedJob.salary}
                    </strong>
                  </div>
                )}

                {selectedJob.deadline && (
                  <div className="summary-box">
                    <span>Application Deadline</span>

                    <strong>
                      <CalendarDays size={16} />
                      {formatDate(
                        selectedJob.deadline
                      )}
                    </strong>
                  </div>
                )}
              </div>

              {selectedJob.description && (
                <div className="details-section">
                  <h3>Job Description</h3>

                  <div className="description-box">
                    {selectedJob.description}
                  </div>
                </div>
              )}

              {selectedJob.skills &&
                Array.isArray(
                  selectedJob.skills
                ) &&
                selectedJob.skills.length > 0 && (
                  <div className="details-section">
                    <h3>Required Skills</h3>

                    <div className="skills-list">
                      {selectedJob.skills.map(
                        (skill, index) => (
                          <span key={index}>
                            {typeof skill ===
                            "string"
                              ? skill
                              : skill?.name ||
                                skill?.title ||
                                ""}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
            </div>

            <div className="modal-footer">
              <button
                className="secondary-button"
                onClick={() =>
                  setSelectedJob(null)
                }
              >
                Close
              </button>

              <button
                className="secondary-button"
                onClick={() => {
                  setSelectedJob(null);
                  navigate(
                    `/recruiter/jobs/${selectedJob.id}/edit`
                  );
                }}
              >
                <Edit3 size={16} />
                Edit Job
              </button>

              <button
                className="primary-button"
                onClick={() => {
                  setSelectedJob(null);
                  navigate(
                    `/recruiter/applications?job=${selectedJob.id}`
                  );
                }}
              >
                <Users size={16} />
                View Applications
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ClockIcon = () => (
  <Clock3 size={15} />
);

const styles = `
  * {
    box-sizing: border-box;
  }

  .manage-jobs-page {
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
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 25px;
  }

  .breadcrumb {
    margin-bottom: 8px;
    color: #9ca3af;
    font-size: 13px;
  }

  .breadcrumb span {
    margin: 0 6px;
  }

  .page-header h1 {
    margin: 0;
    color: #111827;
    font-size: 29px;
    font-weight: 700;
    letter-spacing: -0.5px;
  }

  .page-header p {
    margin: 7px 0 0;
    color: #6b7280;
    font-size: 14px;
  }

  .primary-button,
  .secondary-button {
    min-height: 41px;
    padding: 0 15px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    cursor: pointer;
    text-decoration: none;
    font-size: 13px;
    font-weight: 600;
    transition: 0.18s ease;
    white-space: nowrap;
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

  .success-alert,
  .error-alert {
    min-height: 45px;
    padding: 10px 14px;
    margin-bottom: 18px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
  }

  .success-alert {
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    color: #166534;
  }

  .error-alert {
    border: 1px solid #fecaca;
    background: #fef2f2;
    color: #991b1b;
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
    padding: 18px;
    border: 1px solid #e5e7eb;
    border-radius: 9px;
    background: #ffffff;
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

  .active-icon {
    background: #f0fdf4;
    color: #166534;
  }

  .closed-icon {
    background: #fef2f2;
    color: #991b1b;
  }

  .application-icon {
    background: #f9fafb;
    color: #111827;
  }

  .stat-card span {
    display: block;
    margin-bottom: 5px;
    color: #6b7280;
    font-size: 12px;
  }

  .stat-card strong {
    color: #111827;
    font-size: 23px;
    font-weight: 700;
  }

  .content-card {
    border: 1px solid #e5e7eb;
    border-radius: 9px;
    background: #ffffff;
    overflow: visible;
  }

  .toolbar {
    min-height: 73px;
    padding: 16px 17px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .search-box {
    width: min(430px, 100%);
    height: 40px;
    padding: 0 12px;
    border: 1px solid #d1d5db;
    border-radius: 7px;
    background: #ffffff;
    color: #9ca3af;
    display: flex;
    align-items: center;
    gap: 9px;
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

  .filters {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filters select {
    height: 40px;
    min-width: 125px;
    padding: 0 10px;
    border: 1px solid #d1d5db;
    border-radius: 7px;
    background: #ffffff;
    color: #374151;
    outline: 0;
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
    min-width: 1080px;
    border-collapse: collapse;
  }

  th {
    padding: 13px 17px;
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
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

  .job-main-cell {
    min-width: 250px;
    display: flex;
    align-items: center;
    gap: 11px;
  }

  .job-icon {
    width: 39px;
    height: 39px;
    border-radius: 8px;
    background: #f3f4f6;
    color: #374151;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .job-title-button {
    max-width: 230px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #111827;
    text-align: left;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }

  .job-title-button:hover {
    text-decoration: underline;
  }

  .company-name {
    display: block;
    margin-top: 4px;
    color: #9ca3af;
    font-size: 11px;
  }

  .location-cell {
    max-width: 180px;
    display: flex;
    align-items: center;
    gap: 6px;
    color: #4b5563;
  }

  .location-cell span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .job-type {
    display: inline-flex;
    min-height: 25px;
    padding: 4px 9px;
    border-radius: 999px;
    background: #f3f4f6;
    color: #374151;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .applications-cell strong {
    display: block;
    color: #111827;
    font-size: 14px;
  }

  .applications-cell span {
    display: block;
    margin-top: 2px;
    color: #9ca3af;
    font-size: 10px;
  }

  .date-cell {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #6b7280;
    white-space: nowrap;
  }

  .status {
    display: inline-flex;
    min-height: 25px;
    padding: 4px 9px;
    align-items: center;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .status.active {
    background: #f0fdf4;
    color: #166534;
  }

  .status.closed {
    background: #fef2f2;
    color: #991b1b;
  }

  .status.draft {
    background: #f3f4f6;
    color: #4b5563;
  }

  .status.paused {
    background: #fefce8;
    color: #854d0e;
  }

  .action-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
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
    top: 38px;
    right: 0;
    z-index: 30;
    width: 185px;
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
    padding: 35px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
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
    width: min(780px, 100%);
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

  .modal-title-area {
    display: flex;
    align-items: center;
    gap: 13px;
  }

  .large-job-icon {
    width: 52px;
    height: 52px;
    border-radius: 9px;
    background: #111827;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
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
    color: #111827;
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

  .job-status-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
  }

  .job-summary-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-bottom: 23px;
  }

  .summary-box {
    padding: 13px;
    border: 1px solid #e5e7eb;
    border-radius: 7px;
    background: #f9fafb;
  }

  .summary-box span {
    display: block;
    margin-bottom: 6px;
    color: #9ca3af;
    font-size: 10px;
  }

  .summary-box strong {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #374151;
    font-size: 13px;
    font-weight: 600;
    word-break: break-word;
  }

  .details-section {
    margin-bottom: 21px;
  }

  .details-section h3 {
    margin: 0 0 10px;
    color: #111827;
    font-size: 14px;
  }

  .description-box {
    padding: 14px;
    border: 1px solid #e5e7eb;
    border-radius: 7px;
    background: #f9fafb;
    color: #4b5563;
    font-size: 13px;
    line-height: 1.65;
    white-space: pre-wrap;
  }

  .skills-list {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .skills-list span {
    padding: 6px 9px;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    background: #ffffff;
    color: #4b5563;
    font-size: 11px;
    font-weight: 500;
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

    .filters {
      flex-wrap: wrap;
    }
  }

  @media (max-width: 700px) {
    .page-container {
      padding: 22px 16px;
    }

    .page-header {
      align-items: flex-start;
      flex-direction: column;
    }

    .page-header .primary-button {
      width: 100%;
    }

    .stats-grid {
      grid-template-columns: 1fr;
    }

    .filters {
      width: 100%;
    }

    .filters select,
    .clear-button {
      flex: 1;
    }

    .job-summary-grid {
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

    .filters {
      flex-direction: column;
    }

    .filters select,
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

    .modal-title-area {
      align-items: flex-start;
    }

    .large-job-icon {
      width: 44px;
      height: 44px;
    }
  }
`;

export default ManageJobs;