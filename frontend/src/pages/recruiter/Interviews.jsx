import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  Phone,
  UserRound,
  BriefcaseBusiness,
  Search,
  Filter,
  Plus,
  MoreVertical,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  Save,
  Mail,
  ExternalLink,
  Users,
  CalendarCheck2,
  CalendarClock,
  RefreshCw,
  MessageSquare,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Interviews = () => {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([
    {
      id: "INT-1001",
      candidateId: "CAN-1001",
      candidateName: "Aarav Patel",
      email: "aarav.patel@example.com",
      phone: "+91 98765 43210",
      jobTitle: "Senior Full Stack Developer",
      date: "2026-09-28",
      time: "10:00",
      duration: "45",
      type: "Video Interview",
      location: "Google Meet",
      interviewer: "Priya Shah",
      interviewerRole: "HR Manager",
      status: "Scheduled",
      round: "Technical Round",
      meetingLink: "https://meet.google.com/example-1001",
      notes:
        "Focus on React, Django REST API, MongoDB and system design.",
    },
    {
      id: "INT-1002",
      candidateId: "CAN-1002",
      candidateName: "Riya Mehta",
      email: "riya.mehta@example.com",
      phone: "+91 98765 22110",
      jobTitle: "Frontend Developer",
      date: "2026-09-28",
      time: "14:30",
      duration: "30",
      type: "Video Interview",
      location: "Microsoft Teams",
      interviewer: "Rahul Desai",
      interviewerRole: "Engineering Manager",
      status: "Scheduled",
      round: "HR Round",
      meetingLink: "https://teams.microsoft.com/example-1002",
      notes: "Discuss previous frontend projects and team experience.",
    },
    {
      id: "INT-1003",
      candidateId: "CAN-1003",
      candidateName: "Karan Shah",
      email: "karan.shah@example.com",
      phone: "+91 98251 11345",
      jobTitle: "Backend Developer",
      date: "2026-09-29",
      time: "11:00",
      duration: "60",
      type: "In-Person",
      location: "Ahmedabad Office",
      interviewer: "Amit Joshi",
      interviewerRole: "Senior Developer",
      status: "Scheduled",
      round: "Technical Round",
      meetingLink: "",
      notes: "Evaluate Python, Django and API development skills.",
    },
    {
      id: "INT-1004",
      candidateId: "CAN-1004",
      candidateName: "Neha Patel",
      email: "neha.patel@example.com",
      phone: "+91 99098 45678",
      jobTitle: "UI/UX Designer",
      date: "2026-09-30",
      time: "15:00",
      duration: "45",
      type: "Video Interview",
      location: "Google Meet",
      interviewer: "Priya Shah",
      interviewerRole: "HR Manager",
      status: "Scheduled",
      round: "Portfolio Review",
      meetingLink: "https://meet.google.com/example-1004",
      notes: "Review portfolio, design process and UX research experience.",
    },
    {
      id: "INT-1005",
      candidateId: "CAN-1005",
      candidateName: "Dev Joshi",
      email: "dev.joshi@example.com",
      phone: "+91 98123 77889",
      jobTitle: "Data Analyst",
      date: "2026-09-25",
      time: "12:00",
      duration: "45",
      type: "Video Interview",
      location: "Zoom",
      interviewer: "Mehul Patel",
      interviewerRole: "Data Lead",
      status: "Completed",
      round: "Technical Round",
      meetingLink: "https://zoom.us/example-1005",
      notes: "Discuss SQL, Python, Power BI and analytical thinking.",
    },
    {
      id: "INT-1006",
      candidateId: "CAN-1006",
      candidateName: "Mansi Shah",
      email: "mansi.shah@example.com",
      phone: "+91 98989 66771",
      jobTitle: "HR Executive",
      date: "2026-09-24",
      time: "16:00",
      duration: "30",
      type: "Phone Interview",
      location: "Phone Call",
      interviewer: "Priya Shah",
      interviewerRole: "HR Manager",
      status: "Cancelled",
      round: "HR Round",
      meetingLink: "",
      notes: "Initial HR screening.",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const [selectedInterview, setSelectedInterview] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editingInterview, setEditingInterview] = useState(null);

  const [formData, setFormData] = useState({
    candidateName: "",
    email: "",
    jobTitle: "",
    date: "",
    time: "",
    duration: "30",
    type: "Video Interview",
    location: "",
    interviewer: "",
    round: "HR Round",
    meetingLink: "",
    notes: "",
  });

  const [formErrors, setFormErrors] = useState({});

  const today = new Date("2026-09-27T12:00:00");

  const formatDate = (dateString) => {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDay = (dateString) => {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
    });
  };

  const getDayNumber = (dateString) => {
    return new Date(`${dateString}T00:00:00`).getDate();
  };

  const getMonthShort = (dateString) => {
    return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
      month: "short",
    });
  };

  const filteredInterviews = useMemo(() => {
    let result = [...interviews];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter(
        (item) =>
          item.candidateName.toLowerCase().includes(search) ||
          item.email.toLowerCase().includes(search) ||
          item.jobTitle.toLowerCase().includes(search) ||
          item.interviewer.toLowerCase().includes(search)
      );
    }

    if (statusFilter !== "All") {
      result = result.filter((item) => item.status === statusFilter);
    }

    if (typeFilter !== "All") {
      result = result.filter((item) => item.type === typeFilter);
    }

    if (dateFilter === "Today") {
      const todayString = "2026-09-27";
      result = result.filter((item) => item.date === todayString);
    }

    if (dateFilter === "Upcoming") {
      result = result.filter(
        (item) =>
          item.date >= "2026-09-27" && item.status === "Scheduled"
      );
    }

    if (dateFilter === "Past") {
      result = result.filter((item) => item.date < "2026-09-27");
    }

    result.sort((a, b) => {
      const first = `${a.date} ${a.time}`;
      const second = `${b.date} ${b.time}`;

      return first.localeCompare(second);
    });

    return result;
  }, [
    interviews,
    searchTerm,
    statusFilter,
    typeFilter,
    dateFilter,
  ]);

  const stats = useMemo(() => {
    return {
      total: interviews.length,
      scheduled: interviews.filter(
        (item) => item.status === "Scheduled"
      ).length,
      completed: interviews.filter(
        (item) => item.status === "Completed"
      ).length,
      cancelled: interviews.filter(
        (item) => item.status === "Cancelled"
      ).length,
      today: interviews.filter(
        (item) => item.date === "2026-09-27"
      ).length,
    };
  }, [interviews]);

  const upcomingInterviews = useMemo(() => {
    return interviews
      .filter(
        (item) =>
          item.date >= "2026-09-27" && item.status === "Scheduled"
      )
      .sort((a, b) =>
        `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
      )
      .slice(0, 5);
  }, [interviews]);

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setTypeFilter("All");
    setDateFilter("All");
  };

  const getStatusIcon = (status) => {
    if (status === "Scheduled") {
      return <CalendarCheck2 size={15} />;
    }

    if (status === "Completed") {
      return <CheckCircle2 size={15} />;
    }

    if (status === "Cancelled") {
      return <XCircle size={15} />;
    }

    return <Clock size={15} />;
  };

  const getStatusClass = (status) => {
    return status.toLowerCase().replaceAll(" ", "-");
  };

  const getTypeIcon = (type) => {
    if (type === "Video Interview") {
      return <Video size={16} />;
    }

    if (type === "Phone Interview") {
      return <Phone size={16} />;
    }

    return <MapPin size={16} />;
  };

  const openDetails = (interview) => {
    setSelectedInterview(interview);
    setShowDetailsModal(true);
  };

  const openScheduleModal = (interview = null) => {
    setFormErrors({});

    if (interview) {
      setEditingInterview(interview);

      setFormData({
        candidateName: interview.candidateName,
        email: interview.email,
        jobTitle: interview.jobTitle,
        date: interview.date,
        time: interview.time,
        duration: interview.duration,
        type: interview.type,
        location: interview.location,
        interviewer: interview.interviewer,
        round: interview.round,
        meetingLink: interview.meetingLink,
        notes: interview.notes,
      });
    } else {
      setEditingInterview(null);

      setFormData({
        candidateName: "",
        email: "",
        jobTitle: "",
        date: "",
        time: "",
        duration: "30",
        type: "Video Interview",
        location: "Google Meet",
        interviewer: "",
        round: "HR Round",
        meetingLink: "",
        notes: "",
      });
    }

    setShowScheduleModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.candidateName.trim()) {
      errors.candidateName = "Candidate name is required.";
    }

    if (!formData.email.trim()) {
      errors.email = "Candidate email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      errors.email = "Enter a valid email address.";
    }

    if (!formData.jobTitle.trim()) {
      errors.jobTitle = "Job title is required.";
    }

    if (!formData.date) {
      errors.date = "Interview date is required.";
    }

    if (!formData.time) {
      errors.time = "Interview time is required.";
    }

    if (!formData.interviewer.trim()) {
      errors.interviewer = "Interviewer name is required.";
    }

    if (formData.type === "Video Interview" && !formData.meetingLink.trim()) {
      errors.meetingLink = "Meeting link is required for video interviews.";
    }

    if (
      formData.type !== "Video Interview" &&
      !formData.location.trim()
    ) {
      errors.location = "Location is required.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSaveInterview = () => {
    if (!validateForm()) return;

    if (editingInterview) {
      setInterviews((prev) =>
        prev.map((item) =>
          item.id === editingInterview.id
            ? {
                ...item,
                ...formData,
              }
            : item
        )
      );
    } else {
      const newInterview = {
        id: `INT-${1000 + interviews.length + 1}`,
        candidateId: `CAN-${1000 + interviews.length + 1}`,
        ...formData,
        status: "Scheduled",
        phone: "",
        interviewerRole: "Recruiter",
      };

      setInterviews((prev) => [...prev, newInterview]);
    }

    setShowScheduleModal(false);
    setEditingInterview(null);
  };

  const confirmDelete = (interview) => {
    setSelectedInterview(interview);
    setShowDeleteModal(true);
  };

  const deleteInterview = () => {
    if (!selectedInterview) return;

    setInterviews((prev) =>
      prev.filter((item) => item.id !== selectedInterview.id)
    );

    setShowDeleteModal(false);
    setShowDetailsModal(false);
    setSelectedInterview(null);
  };

  const updateStatus = (id, newStatus) => {
    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: newStatus,
            }
          : item
      )
    );

    if (selectedInterview?.id === id) {
      setSelectedInterview((prev) => ({
        ...prev,
        status: newStatus,
      }));
    }
  };

  const refreshInterviews = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setTypeFilter("All");
    setDateFilter("All");
  };

  return (
    <div className="interviews-page">
      {/* ================= HEADER ================= */}

      <header className="interviews-header">
        <div>
          <div className="breadcrumb">
            Recruiter
            <span>/</span>
            Interviews
          </div>

          <h1>Interviews</h1>

          <p>
            Schedule and manage candidate interviews from one place.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => openScheduleModal()}
        >
          <Plus size={18} />
          Schedule Interview
        </button>
      </header>

      {/* ================= CONTAINER ================= */}

      <main className="interviews-container">
        {/* ================= STATS ================= */}

        <section className="stats-grid">
          <StatCard
            icon={<CalendarDays size={20} />}
            label="Total Interviews"
            value={stats.total}
          />

          <StatCard
            icon={<CalendarCheck2 size={20} />}
            label="Scheduled"
            value={stats.scheduled}
          />

          <StatCard
            icon={<CheckCircle2 size={20} />}
            label="Completed"
            value={stats.completed}
          />

          <StatCard
            icon={<CalendarClock size={20} />}
            label="Today's Interviews"
            value={stats.today}
          />
        </section>

        {/* ================= MAIN GRID ================= */}

        <div className="interviews-layout">
          {/* ================= LEFT ================= */}

          <div className="interviews-main">
            {/* FILTER BAR */}

            <section className="filter-card">
              <div className="search-box">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search candidate, job or interviewer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <button
                className={`filter-button ${
                  showFilters ? "active" : ""
                }`}
                onClick={() => setShowFilters((prev) => !prev)}
              >
                <Filter size={16} />
                Filters
              </button>

              <button
                className="refresh-button"
                onClick={refreshInterviews}
                title="Refresh"
              >
                <RefreshCw size={16} />
              </button>
            </section>

            {/* FILTER OPTIONS */}

            {showFilters && (
              <section className="filter-options">
                <div className="filter-field">
                  <label>Status</label>

                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value)
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="filter-field">
                  <label>Interview Type</label>

                  <select
                    value={typeFilter}
                    onChange={(e) =>
                      setTypeFilter(e.target.value)
                    }
                  >
                    <option value="All">All Types</option>
                    <option value="Video Interview">
                      Video Interview
                    </option>
                    <option value="Phone Interview">
                      Phone Interview
                    </option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>

                <div className="filter-field">
                  <label>Date</label>

                  <select
                    value={dateFilter}
                    onChange={(e) =>
                      setDateFilter(e.target.value)
                    }
                  >
                    <option value="All">All Dates</option>
                    <option value="Today">Today</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Past">Past</option>
                  </select>
                </div>

                <button
                  className="clear-filter-button"
                  onClick={resetFilters}
                >
                  Clear Filters
                </button>
              </section>
            )}

            {/* LIST HEADER */}

            <div className="list-header">
              <div>
                <h2>Interview Schedule</h2>
                <span>
                  {filteredInterviews.length} interviews found
                </span>
              </div>

              <div className="view-toggle">
                <button className="view-active">
                  <CalendarDays size={15} />
                  Schedule
                </button>
              </div>
            </div>

            {/* INTERVIEW LIST */}

            {filteredInterviews.length === 0 ? (
              <EmptyState onSchedule={() => openScheduleModal()} />
            ) : (
              <div className="interview-list">
                {filteredInterviews.map((interview) => (
                  <InterviewCard
                    key={interview.id}
                    interview={interview}
                    onView={() => openDetails(interview)}
                    onEdit={() => openScheduleModal(interview)}
                    onDelete={() => confirmDelete(interview)}
                    onStatusChange={updateStatus}
                    getTypeIcon={getTypeIcon}
                    getStatusIcon={getStatusIcon}
                    getStatusClass={getStatusClass}
                    formatDate={formatDate}
                  />
                ))}
              </div>
            )}
          </div>

          {/* ================= RIGHT SIDEBAR ================= */}

          <aside className="interviews-sidebar">
            {/* UPCOMING */}

            <section className="sidebar-card">
              <div className="sidebar-heading">
                <div>
                  <h3>Upcoming Interviews</h3>
                  <p>Next scheduled interviews</p>
                </div>

                <CalendarClock size={18} />
              </div>

              <div className="upcoming-list">
                {upcomingInterviews.length === 0 ? (
                  <p className="empty-small">
                    No upcoming interviews.
                  </p>
                ) : (
                  upcomingInterviews.map((interview) => (
                    <button
                      key={interview.id}
                      className="upcoming-item"
                      onClick={() => openDetails(interview)}
                    >
                      <div className="date-box">
                        <strong>
                          {getDayNumber(interview.date)}
                        </strong>
                        <span>
                          {getMonthShort(interview.date)}
                        </span>
                      </div>

                      <div className="upcoming-info">
                        <strong>{interview.candidateName}</strong>
                        <span>{interview.jobTitle}</span>

                        <small>
                          <Clock3 size={12} />
                          {interview.time}
                        </small>
                      </div>

                      <ChevronRight size={15} />
                    </button>
                  ))
                )}
              </div>
            </section>

            {/* QUICK STATS */}

            <section className="sidebar-card">
              <div className="sidebar-heading">
                <div>
                  <h3>Interview Summary</h3>
                  <p>Current interview activity</p>
                </div>

                <Users size={18} />
              </div>

              <div className="summary-list">
                <div>
                  <span>Scheduled</span>
                  <strong>{stats.scheduled}</strong>
                </div>

                <div>
                  <span>Completed</span>
                  <strong>{stats.completed}</strong>
                </div>

                <div>
                  <span>Cancelled</span>
                  <strong>{stats.cancelled}</strong>
                </div>

                <div>
                  <span>Total</span>
                  <strong>{stats.total}</strong>
                </div>
              </div>
            </section>

            {/* INTERVIEW TYPES */}

            <section className="sidebar-card">
              <div className="sidebar-heading">
                <div>
                  <h3>Interview Types</h3>
                  <p>Available interview methods</p>
                </div>

                <Video size={18} />
              </div>

              <div className="type-list">
                <div>
                  <Video size={16} />
                  <span>Video Interview</span>
                </div>

                <div>
                  <Phone size={16} />
                  <span>Phone Interview</span>
                </div>

                <div>
                  <MapPin size={16} />
                  <span>In-Person</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* ================= DETAILS MODAL ================= */}

      {showDetailsModal && selectedInterview && (
        <div
          className="modal-overlay"
          onClick={() => setShowDetailsModal(false)}
        >
          <div
            className="details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="modal-label">
                  {selectedInterview.id}
                </span>

                <h3>Interview Details</h3>

                <p>
                  Complete information about the scheduled interview.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowDetailsModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="candidate-summary">
              <div className="candidate-avatar">
                {selectedInterview.candidateName
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .substring(0, 2)
                  .toUpperCase()}
              </div>

              <div>
                <h4>{selectedInterview.candidateName}</h4>

                <span>{selectedInterview.jobTitle}</span>

                <small>
                  <Mail size={12} />
                  {selectedInterview.email}
                </small>
              </div>

              <span
                className={`status-badge ${getStatusClass(
                  selectedInterview.status
                )}`}
              >
                {getStatusIcon(selectedInterview.status)}
                {selectedInterview.status}
              </span>
            </div>

            <div className="detail-grid">
              <DetailItem
                icon={<CalendarDays size={17} />}
                label="Date"
                value={formatDate(selectedInterview.date)}
              />

              <DetailItem
                icon={<Clock3 size={17} />}
                label="Time"
                value={selectedInterview.time}
              />

              <DetailItem
                icon={getTypeIcon(selectedInterview.type)}
                label="Interview Type"
                value={selectedInterview.type}
              />

              <DetailItem
                icon={<Clock size={17} />}
                label="Duration"
                value={`${selectedInterview.duration} minutes`}
              />

              <DetailItem
                icon={<UserRound size={17} />}
                label="Interviewer"
                value={selectedInterview.interviewer}
              />

              <DetailItem
                icon={<BriefcaseBusiness size={17} />}
                label="Round"
                value={selectedInterview.round}
              />

              <DetailItem
                icon={<MapPin size={17} />}
                label="Location"
                value={selectedInterview.location}
              />
            </div>

            {selectedInterview.meetingLink && (
              <div className="meeting-box">
                <div>
                  <Video size={18} />
                </div>

                <div>
                  <strong>Online Meeting</strong>
                  <span>
                    Candidate can join using the meeting link.
                  </span>
                </div>

                <a
                  href={selectedInterview.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Join Meeting
                  <ExternalLink size={14} />
                </a>
              </div>
            )}

            <div className="notes-box">
              <strong>Interview Notes</strong>
              <p>
                {selectedInterview.notes ||
                  "No notes added for this interview."}
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="outline-button"
                onClick={() =>
                  openScheduleModal(selectedInterview)
                }
              >
                <Edit3 size={16} />
                Edit
              </button>

              <button
                className="outline-button"
                onClick={() =>
                  navigate(
                    `/recruiter/candidates/${selectedInterview.candidateId}`
                  )
                }
              >
                <Eye size={16} />
                Candidate
              </button>

              {selectedInterview.status === "Scheduled" && (
                <button
                  className="complete-button"
                  onClick={() =>
                    updateStatus(
                      selectedInterview.id,
                      "Completed"
                    )
                  }
                >
                  <CheckCircle2 size={16} />
                  Mark Completed
                </button>
              )}

              <button
                className="danger-button"
                onClick={() => confirmDelete(selectedInterview)}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCHEDULE MODAL ================= */}

      {showScheduleModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowScheduleModal(false)}
        >
          <div
            className="schedule-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="modal-label">
                  {editingInterview
                    ? "EDIT INTERVIEW"
                    : "NEW INTERVIEW"}
                </span>

                <h3>
                  {editingInterview
                    ? "Edit Interview"
                    : "Schedule Interview"}
                </h3>

                <p>
                  Enter the interview details below.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowScheduleModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="schedule-form">
              <div className="form-section-title">
                <UserRound size={16} />
                Candidate Information
              </div>

              <div className="form-grid">
                <FormInput
                  label="Candidate Name"
                  name="candidateName"
                  value={formData.candidateName}
                  onChange={handleFormChange}
                  error={formErrors.candidateName}
                  required
                />

                <FormInput
                  label="Candidate Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  error={formErrors.email}
                  required
                />

                <FormInput
                  label="Job Position"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleFormChange}
                  error={formErrors.jobTitle}
                  required
                  full
                />
              </div>

              <div className="form-section-title">
                <CalendarDays size={16} />
                Schedule
              </div>

              <div className="form-grid">
                <FormInput
                  label="Interview Date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleFormChange}
                  error={formErrors.date}
                  required
                />

                <FormInput
                  label="Interview Time"
                  name="time"
                  type="time"
                  value={formData.time}
                  onChange={handleFormChange}
                  error={formErrors.time}
                  required
                />

                <div className="form-field">
                  <label>
                    Duration <span>*</span>
                  </label>

                  <select
                    name="duration"
                    value={formData.duration}
                    onChange={handleFormChange}
                  >
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                    <option value="90">90 Minutes</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>
                    Interview Round <span>*</span>
                  </label>

                  <select
                    name="round"
                    value={formData.round}
                    onChange={handleFormChange}
                  >
                    <option value="HR Round">HR Round</option>
                    <option value="Technical Round">
                      Technical Round
                    </option>
                    <option value="Managerial Round">
                      Managerial Round
                    </option>
                    <option value="Portfolio Review">
                      Portfolio Review
                    </option>
                    <option value="Final Round">
                      Final Round
                    </option>
                  </select>
                </div>
              </div>

              <div className="form-section-title">
                <Video size={16} />
                Interview Method
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>
                    Type <span>*</span>
                  </label>

                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleFormChange}
                  >
                    <option value="Video Interview">
                      Video Interview
                    </option>
                    <option value="Phone Interview">
                      Phone Interview
                    </option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>

                <FormInput
                  label={
                    formData.type === "Video Interview"
                      ? "Meeting Location"
                      : "Location"
                  }
                  name="location"
                  value={formData.location}
                  onChange={handleFormChange}
                  error={formErrors.location}
                />

                {formData.type === "Video Interview" && (
                  <FormInput
                    label="Meeting Link"
                    name="meetingLink"
                    type="url"
                    value={formData.meetingLink}
                    onChange={handleFormChange}
                    error={formErrors.meetingLink}
                    full
                  />
                )}

                <FormInput
                  label="Interviewer"
                  name="interviewer"
                  value={formData.interviewer}
                  onChange={handleFormChange}
                  error={formErrors.interviewer}
                  required
                />

                <div className="form-field">
                  <label>Notes</label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleFormChange}
                    rows="4"
                    placeholder="Add interview notes..."
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="outline-button"
                onClick={() => setShowScheduleModal(false)}
              >
                Cancel
              </button>

              <button
                className="primary-button"
                onClick={handleSaveInterview}
              >
                <Save size={16} />
                {editingInterview
                  ? "Save Changes"
                  : "Schedule Interview"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE MODAL ================= */}

      {showDeleteModal && selectedInterview && (
        <div
          className="modal-overlay"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-icon">
              <Trash2 size={22} />
            </div>

            <h3>Delete Interview?</h3>

            <p>
              Are you sure you want to delete the interview scheduled
              with{" "}
              <strong>{selectedInterview.candidateName}</strong>?
              This action cannot be undone.
            </p>

            <div className="delete-actions">
              <button
                className="outline-button"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>

              <button
                className="danger-filled-button"
                onClick={deleteInterview}
              >
                <Trash2 size={16} />
                Delete Interview
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        * {
          box-sizing: border-box;
        }

        .interviews-page {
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
        textarea,
        select {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        /* HEADER */

        .interviews-header {
          min-height: 94px;
          background: #ffffff;
          border-bottom: 1px solid #e4e4e4;
          padding: 20px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #888888;
          font-size: 11px;
          margin-bottom: 5px;
        }

        .interviews-header h1 {
          margin: 0;
          font-size: 25px;
          letter-spacing: -0.6px;
        }

        .interviews-header p {
          margin: 5px 0 0;
          color: #777777;
          font-size: 12px;
        }

        .primary-button {
          min-height: 41px;
          padding: 0 16px;
          border: 1px solid #111111;
          background: #111111;
          color: #ffffff;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
        }

        .primary-button:hover {
          background: #2b2b2b;
        }

        /* CONTAINER */

        .interviews-container {
          width: min(1480px, calc(100% - 48px));
          margin: 0 auto;
          padding: 28px 0 60px;
        }

        /* STATS */

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 20px;
        }

        .stat-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 13px;
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .stat-icon {
          width: 43px;
          height: 43px;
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
          font-size: 21px;
          letter-spacing: -0.4px;
        }

        /* LAYOUT */

        .interviews-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 330px;
          gap: 20px;
          align-items: start;
        }

        /* FILTER */

        .filter-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 12px;
          padding: 11px;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .search-box {
          height: 39px;
          flex: 1;
          min-width: 0;
          border: 1px solid #dddddd;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 11px;
          color: #888888;
        }

        .search-box input {
          width: 100%;
          height: 100%;
          border: 0;
          outline: 0;
          font-size: 12px;
          color: #111111;
        }

        .filter-button,
        .refresh-button {
          height: 39px;
          border: 1px solid #dddddd;
          background: #ffffff;
          color: #444444;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 0 12px;
          font-size: 11px;
          font-weight: 600;
        }

        .filter-button.active,
        .filter-button:hover,
        .refresh-button:hover {
          border-color: #111111;
          background: #111111;
          color: #ffffff;
        }

        .refresh-button {
          width: 39px;
          padding: 0;
        }

        /* FILTER OPTIONS */

        .filter-options {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 12px;
          padding: 14px;
          display: grid;
          grid-template-columns: repeat(3, 1fr) auto;
          gap: 12px;
          align-items: end;
          margin-bottom: 14px;
        }

        .filter-field label {
          display: block;
          font-size: 10px;
          color: #777777;
          margin-bottom: 6px;
          font-weight: 600;
        }

        .filter-field select,
        .form-field select {
          width: 100%;
          height: 39px;
          border: 1px solid #dddddd;
          border-radius: 8px;
          background: #ffffff;
          padding: 0 10px;
          outline: none;
          color: #333333;
          font-size: 11px;
        }

        .filter-field select:focus,
        .form-field select:focus {
          border-color: #111111;
        }

        .clear-filter-button {
          height: 39px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 8px;
          padding: 0 12px;
          font-size: 10px;
          font-weight: 600;
        }

        .clear-filter-button:hover {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        /* LIST HEADER */

        .list-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin: 23px 0 13px;
        }

        .list-header h2 {
          margin: 0 0 4px;
          font-size: 17px;
        }

        .list-header span {
          color: #888888;
          font-size: 10px;
        }

        .view-toggle button {
          height: 34px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 7px;
          padding: 0 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          font-weight: 600;
        }

        .view-toggle .view-active {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        /* INTERVIEW LIST */

        .interview-list {
          display: grid;
          gap: 11px;
        }

        .interview-card {
          background: #ffffff;
          border: 1px solid #e2e2e2;
          border-radius: 13px;
          padding: 17px;
          display: grid;
          grid-template-columns: 75px minmax(0, 1fr) auto;
          gap: 17px;
          align-items: center;
          transition: 0.18s ease;
        }

        .interview-card:hover {
          border-color: #bdbdbd;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.04);
        }

        .date-card {
          width: 65px;
          height: 70px;
          border: 1px solid #dddddd;
          border-radius: 10px;
          text-align: center;
          overflow: hidden;
        }

        .date-card .date-month {
          display: block;
          background: #111111;
          color: #ffffff;
          font-size: 9px;
          font-weight: 700;
          padding: 5px;
          text-transform: uppercase;
        }

        .date-card strong {
          display: block;
          font-size: 23px;
          line-height: 1;
          margin-top: 8px;
        }

        .date-card small {
          display: block;
          color: #888888;
          font-size: 9px;
          margin-top: 4px;
        }

        .interview-main {
          min-width: 0;
        }

        .interview-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .interview-title-row h3 {
          margin: 0;
          font-size: 14px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 700;
          border: 1px solid #dddddd;
          background: #f5f5f5;
          color: #555555;
          white-space: nowrap;
        }

        .status-badge.scheduled {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .status-badge.completed {
          background: #eeeeee;
          color: #333333;
        }

        .status-badge.cancelled {
          background: #f7f7f7;
          color: #777777;
        }

        .interview-job {
          margin: 5px 0 9px;
          color: #666666;
          font-size: 11px;
        }

        .interview-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 15px;
        }

        .interview-meta span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #777777;
          font-size: 10px;
        }

        .interview-actions {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .icon-button {
          width: 34px;
          height: 34px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #555555;
        }

        .icon-button:hover {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .more-wrapper {
          position: relative;
        }

        /* SIDEBAR */

        .interviews-sidebar {
          position: sticky;
          top: 18px;
        }

        .sidebar-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 13px;
          padding: 18px;
          margin-bottom: 16px;
        }

        .sidebar-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 13px;
          border-bottom: 1px solid #eeeeee;
          margin-bottom: 14px;
        }

        .sidebar-heading h3 {
          margin: 0;
          font-size: 14px;
        }

        .sidebar-heading p {
          margin: 4px 0 0;
          color: #888888;
          font-size: 10px;
        }

        .sidebar-heading > svg {
          color: #777777;
        }

        .upcoming-list {
          display: grid;
          gap: 7px;
        }

        .upcoming-item {
          width: 100%;
          border: 1px solid transparent;
          background: #ffffff;
          border-radius: 9px;
          padding: 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          text-align: left;
        }

        .upcoming-item:hover {
          border-color: #dddddd;
          background: #fafafa;
        }

        .date-box {
          width: 38px;
          height: 42px;
          background: #111111;
          color: #ffffff;
          border-radius: 7px;
          text-align: center;
          flex-shrink: 0;
          padding-top: 4px;
        }

        .date-box strong {
          display: block;
          font-size: 14px;
          line-height: 1;
        }

        .date-box span {
          display: block;
          font-size: 8px;
          margin-top: 4px;
          text-transform: uppercase;
        }

        .upcoming-info {
          flex: 1;
          min-width: 0;
        }

        .upcoming-info strong {
          display: block;
          font-size: 10px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .upcoming-info > span {
          display: block;
          color: #888888;
          font-size: 9px;
          margin-top: 3px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .upcoming-info small {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #666666;
          font-size: 9px;
          margin-top: 5px;
        }

        .empty-small {
          color: #888888;
          font-size: 11px;
          margin: 0;
          text-align: center;
          padding: 15px 0;
        }

        .summary-list {
          display: grid;
        }

        .summary-list div {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 0;
          border-bottom: 1px solid #eeeeee;
        }

        .summary-list div:last-child {
          border-bottom: 0;
        }

        .summary-list span {
          color: #888888;
          font-size: 10px;
        }

        .summary-list strong {
          font-size: 12px;
        }

        .type-list {
          display: grid;
          gap: 8px;
        }

        .type-list div {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #eeeeee;
          border-radius: 8px;
          padding: 10px;
          color: #555555;
          font-size: 10px;
        }

        .type-list svg {
          color: #111111;
        }

        /* EMPTY */

        .empty-state {
          background: #ffffff;
          border: 1px dashed #d7d7d7;
          border-radius: 13px;
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 35px;
        }

        .empty-icon {
          width: 54px;
          height: 54px;
          border-radius: 12px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
        }

        .empty-state h3 {
          margin: 0 0 7px;
          font-size: 15px;
        }

        .empty-state p {
          margin: 0 0 17px;
          color: #888888;
          font-size: 11px;
        }

        /* MODAL */

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .details-modal,
        .schedule-modal,
        .delete-modal {
          background: #ffffff;
          border: 1px solid #dddddd;
          border-radius: 15px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.2);
          overflow: hidden;
        }

        .details-modal {
          width: min(680px, 100%);
          max-height: 90vh;
          overflow-y: auto;
        }

        .schedule-modal {
          width: min(720px, 100%);
          max-height: 92vh;
          overflow-y: auto;
        }

        .delete-modal {
          width: min(430px, 100%);
          padding: 28px;
          text-align: center;
        }

        .modal-header {
          padding: 20px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .modal-label {
          display: block;
          color: #888888;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.7px;
          margin-bottom: 5px;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 18px;
        }

        .modal-header p {
          margin: 5px 0 0;
          color: #888888;
          font-size: 11px;
        }

        .modal-close {
          width: 34px;
          height: 34px;
          border: 1px solid #dddddd;
          border-radius: 8px;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .modal-close:hover {
          background: #111111;
          color: #ffffff;
        }

        /* CANDIDATE SUMMARY */

        .candidate-summary {
          margin: 18px 20px;
          padding: 14px;
          border: 1px solid #e4e4e4;
          border-radius: 11px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .candidate-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .candidate-summary > div:nth-child(2) {
          flex: 1;
          min-width: 0;
        }

        .candidate-summary h4 {
          margin: 0 0 4px;
          font-size: 13px;
        }

        .candidate-summary span {
          display: block;
          color: #777777;
          font-size: 10px;
        }

        .candidate-summary small {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #999999;
          font-size: 9px;
          margin-top: 6px;
        }

        .candidate-summary .status-badge {
          display: inline-flex;
        }

        /* DETAILS */

        .detail-grid {
          padding: 0 20px;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 9px;
        }

        .detail-item {
          border: 1px solid #eeeeee;
          border-radius: 9px;
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .detail-item-icon {
          width: 32px;
          height: 32px;
          border-radius: 7px;
          background: #f3f3f3;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .detail-item span {
          display: block;
          color: #999999;
          font-size: 9px;
          margin-bottom: 3px;
        }

        .detail-item strong {
          display: block;
          font-size: 10px;
          color: #333333;
        }

        .meeting-box {
          margin: 18px 20px 0;
          padding: 12px;
          border: 1px solid #dddddd;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .meeting-box > div:first-child {
          width: 36px;
          height: 36px;
          background: #111111;
          color: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .meeting-box > div:nth-child(2) {
          flex: 1;
        }

        .meeting-box strong {
          display: block;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .meeting-box span {
          color: #888888;
          font-size: 9px;
        }

        .meeting-box a {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #111111;
          font-size: 10px;
          font-weight: 700;
          text-decoration: none;
        }

        .meeting-box a:hover {
          text-decoration: underline;
        }

        .notes-box {
          margin: 18px 20px 0;
          background: #fafafa;
          border: 1px solid #eeeeee;
          border-radius: 9px;
          padding: 13px;
        }

        .notes-box strong {
          display: block;
          font-size: 11px;
          margin-bottom: 7px;
        }

        .notes-box p {
          color: #666666;
          font-size: 10px;
          line-height: 1.6;
          margin: 0;
        }

        .modal-actions,
        .modal-footer {
          padding: 18px 20px 20px;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .outline-button,
        .complete-button,
        .danger-button {
          min-height: 38px;
          border-radius: 8px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 600;
        }

        .outline-button {
          background: #ffffff;
          border: 1px solid #dddddd;
          color: #333333;
        }

        .outline-button:hover {
          border-color: #111111;
        }

        .complete-button {
          background: #111111;
          color: #ffffff;
          border: 1px solid #111111;
        }

        .danger-button {
          background: #ffffff;
          color: #555555;
          border: 1px solid #dddddd;
        }

        .danger-button:hover {
          background: #eeeeee;
        }

        /* FORM */

        .schedule-form {
          padding: 20px;
        }

        .form-section-title {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 12px;
          font-weight: 700;
          margin: 4px 0 14px;
          padding-bottom: 9px;
          border-bottom: 1px solid #eeeeee;
        }

        .form-section-title:not(:first-child) {
          margin-top: 24px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }

        .form-field.full {
          grid-column: 1 / -1;
        }

        .form-field label {
          display: block;
          color: #444444;
          font-size: 10px;
          font-weight: 700;
          margin-bottom: 6px;
        }

        .form-field label span {
          color: #777777;
        }

        .form-field input,
        .form-field textarea {
          width: 100%;
          border: 1px solid #dddddd;
          border-radius: 8px;
          padding: 9px 10px;
          outline: none;
          font-size: 11px;
          color: #111111;
          background: #ffffff;
        }

        .form-field input {
          height: 39px;
        }

        .form-field textarea {
          resize: vertical;
          min-height: 90px;
          line-height: 1.5;
        }

        .form-field input:focus,
        .form-field textarea:focus {
          border-color: #111111;
        }

        .form-field select {
          height: 39px;
        }

        .error-text {
          display: block;
          color: #666666;
          font-size: 9px;
          margin-top: 5px;
        }

        /* DELETE */

        .delete-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 15px;
          border-radius: 12px;
          background: #f0f0f0;
          color: #333333;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .delete-modal h3 {
          margin: 0 0 8px;
          font-size: 17px;
        }

        .delete-modal p {
          margin: 0;
          color: #777777;
          font-size: 11px;
          line-height: 1.6;
        }

        .delete-actions {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-top: 22px;
        }

        .danger-filled-button {
          min-height: 38px;
          padding: 0 13px;
          border: 1px solid #111111;
          background: #111111;
          color: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 600;
        }

        /* RESPONSIVE */

        @media (max-width: 1150px) {
          .interviews-layout {
            grid-template-columns: 1fr;
          }

          .interviews-sidebar {
            position: static;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
          }

          .sidebar-card {
            margin-bottom: 0;
          }
        }

        @media (max-width: 900px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .interviews-sidebar {
            grid-template-columns: 1fr 1fr;
          }

          .interviews-sidebar .sidebar-card:last-child {
            grid-column: 1 / -1;
          }

          .filter-options {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 700px) {
          .interviews-header {
            padding: 18px 16px;
            flex-direction: column;
            align-items: stretch;
          }

          .interviews-header .primary-button {
            width: 100%;
          }

          .interviews-container {
            width: calc(100% - 24px);
            padding-top: 18px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .filter-card {
            flex-wrap: wrap;
          }

          .search-box {
            flex-basis: 100%;
          }

          .filter-button {
            flex: 1;
          }

          .interview-card {
            grid-template-columns: 60px minmax(0, 1fr);
          }

          .interview-actions {
            grid-column: 2;
            justify-content: flex-start;
          }

          .date-card {
            width: 55px;
          }

          .interviews-sidebar {
            grid-template-columns: 1fr;
          }

          .interviews-sidebar .sidebar-card:last-child {
            grid-column: auto;
          }

          .filter-options {
            grid-template-columns: 1fr;
          }

          .clear-filter-button {
            width: 100%;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .candidate-summary {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .candidate-summary .status-badge {
            margin-left: 60px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-field.full {
            grid-column: auto;
          }
        }

        @media (max-width: 480px) {
          .interview-card {
            grid-template-columns: 1fr;
          }

          .interview-actions {
            grid-column: auto;
          }

          .date-card {
            width: 65px;
          }

          .list-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .meeting-box {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .meeting-box a {
            width: 100%;
            justify-content: center;
            padding-top: 8px;
            border-top: 1px solid #eeeeee;
          }

          .modal-actions,
          .modal-footer {
            flex-direction: column;
          }

          .modal-actions button,
          .modal-footer button {
            width: 100%;
          }

          .candidate-summary .status-badge {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
};

/* =========================================================
   STAT CARD
========================================================= */

const StatCard = ({ icon, label, value }) => {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
};

/* =========================================================
   INTERVIEW CARD
========================================================= */

const InterviewCard = ({
  interview,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  getTypeIcon,
  getStatusIcon,
  getStatusClass,
  formatDate,
}) => {
  return (
    <article className="interview-card">
      <div className="date-card">
        <span className="date-month">
          {new Date(`${interview.date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
              month: "short",
            }
          )}
        </span>

        <strong>
          {new Date(`${interview.date}T00:00:00`).getDate()}
        </strong>

        <small>
          {new Date(`${interview.date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
              weekday: "short",
            }
          )}
        </small>
      </div>

      <div className="interview-main">
        <div className="interview-title-row">
          <h3>{interview.candidateName}</h3>

          <span
            className={`status-badge ${getStatusClass(
              interview.status
            )}`}
          >
            {getStatusIcon(interview.status)}
            {interview.status}
          </span>
        </div>

        <p className="interview-job">
          {interview.jobTitle} • {interview.round}
        </p>

        <div className="interview-meta">
          <span>
            <Clock3 size={13} />
            {interview.time} • {interview.duration} min
          </span>

          <span>
            {getTypeIcon(interview.type)}
            {interview.type}
          </span>

          <span>
            <UserRound size={13} />
            {interview.interviewer}
          </span>

          <span>
            <MapPin size={13} />
            {interview.location}
          </span>
        </div>
      </div>

      <div className="interview-actions">
        <button
          className="icon-button"
          onClick={onView}
          title="View Details"
        >
          <Eye size={16} />
        </button>

        <button
          className="icon-button"
          onClick={onEdit}
          title="Edit Interview"
        >
          <Edit3 size={16} />
        </button>

        {interview.status === "Scheduled" && (
          <button
            className="icon-button"
            onClick={() =>
              onStatusChange(interview.id, "Completed")
            }
            title="Mark Completed"
          >
            <CheckCircle2 size={16} />
          </button>
        )}

        <button
          className="icon-button"
          onClick={onDelete}
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
};

/* =========================================================
   DETAIL ITEM
========================================================= */

const DetailItem = ({ icon, label, value }) => {
  return (
    <div className="detail-item">
      <div className="detail-item-icon">{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value || "Not provided"}</strong>
      </div>
    </div>
  );
};

/* =========================================================
   FORM INPUT
========================================================= */

const FormInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  required = false,
  full = false,
}) => {
  return (
    <div className={`form-field ${full ? "full" : ""}`}>
      <label>
        {label} {required && <span>*</span>}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={`Enter ${label.toLowerCase()}`}
      />

      {error && <small className="error-text">{error}</small>}
    </div>
  );
};

/* =========================================================
   EMPTY STATE
========================================================= */

const EmptyState = ({ onSchedule }) => {
  return (
    <div className="empty-state">
      <div>
        <div className="empty-icon">
          <CalendarDays size={24} />
        </div>

        <h3>No interviews found</h3>

        <p>
          There are no interviews matching your current filters.
        </p>

        <button className="primary-button" onClick={onSchedule}>
          <Plus size={16} />
          Schedule Interview
        </button>
      </div>
    </div>
  );
};

export default Interviews;