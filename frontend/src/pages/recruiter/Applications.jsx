import React, { useMemo, useState } from "react";
import {
  Search,
  Filter,
  RefreshCw,
  Eye,
  Download,
  CheckCircle2,
  XCircle,
  Clock3,
  FileText,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  CalendarDays,
  ChevronDown,
  X,
  Users,
  Send,
  UserRound,
} from "lucide-react";

const Applications = () => {
  const [applications, setApplications] = useState([
    {
      id: 1,
      candidateName: "Rahul Sharma",
      email: "rahul.sharma@gmail.com",
      phone: "+91 98765 43210",
      location: "Ahmedabad, Gujarat",
      jobTitle: "Full Stack Developer",
      experience: "2 Years",
      education: "MCA",
      appliedDate: "25 Sep 2026",
      status: "Shortlisted",
      matchScore: 94,
      resume: "Rahul_Sharma_Resume.pdf",
      skills: [
        "React",
        "Django",
        "Python",
        "MongoDB",
        "REST API",
      ],
      coverLetter:
        "I am interested in the Full Stack Developer position and have experience building web applications using React, Django and MongoDB.",
    },
    {
      id: 2,
      candidateName: "Priya Patel",
      email: "priya.patel@gmail.com",
      phone: "+91 98254 12345",
      location: "Surat, Gujarat",
      jobTitle: "Full Stack Developer",
      experience: "3 Years",
      education: "MCA",
      appliedDate: "24 Sep 2026",
      status: "Under Review",
      matchScore: 91,
      resume: "Priya_Patel_Resume.pdf",
      skills: [
        "React",
        "Node.js",
        "MongoDB",
        "JavaScript",
        "Git",
      ],
      coverLetter:
        "With three years of development experience, I would like to contribute my frontend and backend skills to your organization.",
    },
    {
      id: 3,
      candidateName: "Amit Kumar",
      email: "amit.kumar@gmail.com",
      phone: "+91 98980 45678",
      location: "Vadodara, Gujarat",
      jobTitle: "Python Developer",
      experience: "1 Year",
      education: "B.Tech IT",
      appliedDate: "23 Sep 2026",
      status: "New",
      matchScore: 87,
      resume: "Amit_Kumar_Resume.pdf",
      skills: [
        "Python",
        "Django",
        "React",
        "MySQL",
        "Git",
      ],
      coverLetter:
        "I am applying for the Python Developer position. My academic projects and internship have provided me with practical Python development experience.",
    },
    {
      id: 4,
      candidateName: "Neha Shah",
      email: "neha.shah@gmail.com",
      phone: "+91 99045 67890",
      location: "Mumbai, Maharashtra",
      jobTitle: "Frontend Developer",
      experience: "4 Years",
      education: "MCA",
      appliedDate: "22 Sep 2026",
      status: "Interview",
      matchScore: 84,
      resume: "Neha_Shah_Resume.pdf",
      skills: [
        "React",
        "JavaScript",
        "HTML",
        "CSS",
        "AWS",
      ],
      coverLetter:
        "I am an experienced frontend developer with strong React and JavaScript skills and would be interested in discussing this opportunity.",
    },
    {
      id: 5,
      candidateName: "Karan Mehta",
      email: "karan.mehta@gmail.com",
      phone: "+91 98712 34567",
      location: "Rajkot, Gujarat",
      jobTitle: "Frontend Developer",
      experience: "6 Months",
      education: "BCA",
      appliedDate: "21 Sep 2026",
      status: "Rejected",
      matchScore: 72,
      resume: "Karan_Mehta_Resume.pdf",
      skills: [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
      ],
      coverLetter:
        "I am looking for an opportunity to begin my professional career as a frontend developer.",
    },
    {
      id: 6,
      candidateName: "Sneha Joshi",
      email: "sneha.joshi@gmail.com",
      phone: "+91 98123 45678",
      location: "Pune, Maharashtra",
      jobTitle: "Backend Developer",
      experience: "2 Years",
      education: "B.Tech CSE",
      appliedDate: "20 Sep 2026",
      status: "New",
      matchScore: 78,
      resume: "Sneha_Joshi_Resume.pdf",
      skills: [
        "Java",
        "Spring Boot",
        "MySQL",
        "REST API",
      ],
      coverLetter:
        "I have experience in backend application development using Java and Spring Boot and would like to be considered for this position.",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobFilter, setJobFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedApplication, setSelectedApplication] =
    useState(null);
  const [loading, setLoading] = useState(false);

  const jobTitles = [
    "All",
    ...new Set(
      applications.map((application) => application.jobTitle)
    ),
  ];

  const filteredApplications = useMemo(() => {
    let result = [...applications];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter((application) => {
        return (
          application.candidateName
            .toLowerCase()
            .includes(search) ||
          application.email
            .toLowerCase()
            .includes(search) ||
          application.jobTitle
            .toLowerCase()
            .includes(search) ||
          application.location
            .toLowerCase()
            .includes(search) ||
          application.skills.some((skill) =>
            skill.toLowerCase().includes(search)
          )
        );
      });
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (application) =>
          application.status === statusFilter
      );
    }

    if (jobFilter !== "All") {
      result = result.filter(
        (application) =>
          application.jobTitle === jobFilter
      );
    }

    if (sortBy === "scoreHigh") {
      result.sort(
        (a, b) => b.matchScore - a.matchScore
      );
    }

    if (sortBy === "scoreLow") {
      result.sort(
        (a, b) => a.matchScore - b.matchScore
      );
    }

    if (sortBy === "name") {
      result.sort((a, b) =>
        a.candidateName.localeCompare(
          b.candidateName
        )
      );
    }

    if (sortBy === "latest") {
      result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [
    applications,
    searchTerm,
    statusFilter,
    jobFilter,
    sortBy,
  ]);

  const totalApplications = applications.length;

  const newApplications = applications.filter(
    (application) => application.status === "New"
  ).length;

  const reviewApplications = applications.filter(
    (application) => application.status === "Under Review"
  ).length;

  const shortlistedApplications = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  const interviewApplications = applications.filter(
    (application) => application.status === "Interview"
  ).length;

  const updateStatus = (id, status) => {
    setApplications((previous) =>
      previous.map((application) =>
        application.id === id
          ? { ...application, status }
          : application
      )
    );

    setSelectedApplication((previous) =>
      previous?.id === id
        ? { ...previous, status }
        : previous
    );
  };

  const refreshApplications = () => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
    }, 900);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setJobFilter("All");
    setSortBy("latest");
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Shortlisted":
        return "app-status-shortlisted";

      case "Interview":
        return "app-status-interview";

      case "Rejected":
        return "app-status-rejected";

      case "Under Review":
        return "app-status-review";

      default:
        return "app-status-new";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Shortlisted":
        return <CheckCircle2 size={12} />;

      case "Interview":
        return <CalendarDays size={12} />;

      case "Rejected":
        return <XCircle size={12} />;

      case "Under Review":
        return <Clock3 size={12} />;

      default:
        return <Send size={12} />;
    }
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getScoreClass = (score) => {
    if (score >= 90) return "app-score-high";
    if (score >= 80) return "app-score-good";
    if (score >= 70) return "app-score-medium";

    return "app-score-low";
  };

  return (
    <div className="applications-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .applications-page {
          min-height: 100%;
          width: 100%;
          background: #f7f7f7;
          color: #111111;
        }

        .applications-container {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        /* =========================
           HEADER
        ========================== */

        .applications-header {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 14px;
          padding: 24px;
          margin-bottom: 20px;
        }

        .applications-header-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
        }

        .applications-title-area {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .applications-title-icon {
          width: 48px;
          height: 48px;
          background: #111111;
          color: #ffffff;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .applications-title {
          margin: 0;
          font-size: 24px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -0.5px;
        }

        .applications-subtitle {
          margin: 7px 0 0;
          color: #777777;
          font-size: 13px;
          line-height: 1.5;
        }

        .applications-header-actions {
          display: flex;
          gap: 8px;
        }

        .app-btn {
          min-height: 40px;
          padding: 0 14px;
          border-radius: 8px;
          border: 1px solid #dddddd;
          background: #ffffff;
          color: #111111;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          transition: all 0.2s ease;
        }

        .app-btn:hover {
          background: #f4f4f4;
        }

        .app-btn-primary {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
        }

        .app-btn-primary:hover {
          background: #2c2c2c;
        }

        .app-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        /* =========================
           STATISTICS
        ========================== */

        .application-stats {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .application-stat {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 11px;
          padding: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .application-stat-label {
          margin: 0;
          color: #888888;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        .application-stat-value {
          margin: 6px 0 0;
          font-size: 23px;
          font-weight: 800;
        }

        .application-stat-icon {
          width: 37px;
          height: 37px;
          border-radius: 9px;
          background: #f1f1f1;
          color: #111111;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* =========================
           FILTER
        ========================== */

        .application-filter {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 11px;
          padding: 13px;
          margin-bottom: 18px;
        }

        .application-filter-row {
          display: flex;
          gap: 9px;
          align-items: center;
        }

        .application-search {
          flex: 1;
          min-width: 220px;
          height: 42px;
          border: 1px solid #dddddd;
          background: #fafafa;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 12px;
        }

        .application-search:focus-within {
          background: #ffffff;
          border-color: #111111;
        }

        .application-search svg {
          color: #888888;
          flex-shrink: 0;
        }

        .application-search input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #111111;
          font-size: 12px;
        }

        .application-search input::placeholder {
          color: #999999;
        }

        .application-select {
          height: 42px;
          min-width: 145px;
          border: 1px solid #dddddd;
          border-radius: 8px;
          background: #ffffff;
          color: #333333;
          padding: 0 10px;
          outline: none;
          font-size: 11px;
          font-weight: 600;
        }

        .application-select:focus {
          border-color: #111111;
        }

        .application-filter-toggle {
          display: none;
        }

        .application-filter-options {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .application-reset {
          height: 42px;
          padding: 0 12px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 8px;
          color: #555555;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 700;
        }

        .application-reset:hover {
          color: #111111;
          background: #f5f5f5;
        }

        /* =========================
           TABLE CARD
        ========================== */

        .applications-table-card {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          overflow: hidden;
        }

        .applications-table-header {
          min-height: 66px;
          padding: 15px 18px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .applications-table-title {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
        }

        .applications-table-count {
          display: block;
          margin-top: 4px;
          color: #999999;
          font-size: 10px;
        }

        .applications-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .applications-table {
          width: 100%;
          min-width: 1120px;
          border-collapse: collapse;
        }

        .applications-table th {
          padding: 12px 15px;
          background: #fafafa;
          border-bottom: 1px solid #eeeeee;
          color: #888888;
          text-align: left;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          white-space: nowrap;
        }

        .applications-table td {
          padding: 14px 15px;
          border-bottom: 1px solid #eeeeee;
          vertical-align: middle;
        }

        .applications-table tbody tr:hover {
          background: #fafafa;
        }

        .applications-table tbody tr:last-child td {
          border-bottom: none;
        }

        /* =========================
           CANDIDATE
        ========================== */

        .application-candidate {
          min-width: 220px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .application-avatar {
          width: 39px;
          height: 39px;
          border-radius: 9px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
          flex-shrink: 0;
        }

        .application-candidate-name {
          margin: 0;
          font-size: 12px;
          font-weight: 800;
        }

        .application-candidate-email {
          margin: 3px 0 0;
          color: #888888;
          font-size: 9px;
        }

        .application-candidate-location {
          margin-top: 3px;
          display: flex;
          align-items: center;
          gap: 4px;
          color: #999999;
          font-size: 9px;
        }

        /* =========================
           JOB
        ========================== */

        .application-job-title {
          margin: 0;
          font-size: 11px;
          font-weight: 800;
        }

        .application-job-meta {
          margin-top: 4px;
          display: flex;
          align-items: center;
          gap: 5px;
          color: #999999;
          font-size: 9px;
        }

        /* =========================
           SCORE
        ========================== */

        .application-score-box {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .application-score {
          width: 39px;
          height: 39px;
          border-radius: 50%;
          background: #f2f2f2;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 800;
        }

        .app-score-high {
          border: 3px solid #111111;
        }

        .app-score-good {
          border: 3px solid #555555;
        }

        .app-score-medium {
          border: 3px solid #888888;
        }

        .app-score-low {
          border: 3px solid #cccccc;
        }

        .application-score-label {
          font-size: 9px;
          color: #888888;
        }

        /* =========================
           STATUS
        ========================== */

        .app-status {
          min-height: 27px;
          padding: 0 8px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          font-size: 9px;
          font-weight: 800;
        }

        .app-status-new {
          background: #f2f2f2;
          border: 1px solid #dddddd;
          color: #333333;
        }

        .app-status-review {
          background: #f7f7f7;
          border: 1px solid #dddddd;
          color: #555555;
        }

        .app-status-shortlisted {
          background: #eeeeee;
          border: 1px solid #d2d2d2;
          color: #111111;
        }

        .app-status-interview {
          background: #e8e8e8;
          border: 1px solid #cccccc;
          color: #111111;
        }

        .app-status-rejected {
          background: #fafafa;
          border: 1px solid #e5e5e5;
          color: #888888;
        }

        /* =========================
           ACTIONS
        ========================== */

        .application-actions {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .application-action {
          width: 31px;
          height: 31px;
          border-radius: 7px;
          border: 1px solid #dddddd;
          background: #ffffff;
          color: #555555;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .application-action:hover {
          background: #f3f3f3;
          color: #111111;
        }

        .application-action.primary {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
        }

        .application-action.primary:hover {
          background: #333333;
        }

        /* =========================
           EMPTY STATE
        ========================== */

        .applications-empty {
          padding: 65px 20px;
          text-align: center;
        }

        .applications-empty-icon {
          width: 54px;
          height: 54px;
          margin: 0 auto 14px;
          border-radius: 12px;
          background: #f1f1f1;
          color: #777777;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .applications-empty h3 {
          margin: 0;
          font-size: 15px;
        }

        .applications-empty p {
          margin: 6px 0 0;
          color: #888888;
          font-size: 11px;
        }

        /* =========================
           MODAL
        ========================== */

        .application-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 3000;
          background: rgba(0, 0, 0, 0.52);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .application-modal {
          width: 100%;
          max-width: 760px;
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          border: 1px solid #dddddd;
          border-radius: 14px;
          box-shadow: 0 25px 90px rgba(0, 0, 0, 0.22);
        }

        .application-modal-header {
          padding: 20px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .application-modal-candidate {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .application-modal-avatar {
          width: 52px;
          height: 52px;
          border-radius: 11px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 800;
        }

        .application-modal-name {
          margin: 0;
          font-size: 18px;
          font-weight: 800;
        }

        .application-modal-job {
          margin: 4px 0 0;
          color: #777777;
          font-size: 11px;
        }

        .application-modal-close {
          width: 34px;
          height: 34px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #555555;
        }

        .application-modal-close:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .application-modal-body {
          padding: 20px;
        }

        .application-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 9px;
          margin-bottom: 20px;
        }

        .application-detail {
          padding: 12px;
          border: 1px solid #eeeeee;
          background: #fafafa;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .application-detail svg {
          color: #666666;
          flex-shrink: 0;
        }

        .application-detail-label {
          color: #999999;
          font-size: 9px;
        }

        .application-detail-value {
          margin-top: 3px;
          color: #111111;
          font-size: 11px;
          font-weight: 700;
          word-break: break-word;
        }

        .application-modal-section {
          margin-bottom: 20px;
        }

        .application-modal-section-title {
          margin: 0 0 10px;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .application-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .application-skill {
          padding: 7px 9px;
          background: #f1f1f1;
          border: 1px solid #dddddd;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 700;
        }

        .application-cover-letter {
          padding: 14px;
          background: #fafafa;
          border-left: 3px solid #111111;
          color: #666666;
          font-size: 11px;
          line-height: 1.7;
        }

        .application-modal-footer {
          padding: 15px 20px;
          border-top: 1px solid #eeeeee;
          display: flex;
          justify-content: space-between;
          gap: 8px;
        }

        .application-footer-left,
        .application-footer-right {
          display: flex;
          gap: 8px;
        }

        /* =========================
           RESPONSIVE
        ========================== */

        @media (max-width: 1200px) {
          .application-stats {
            grid-template-columns: repeat(3, 1fr);
          }

          .application-filter-row {
            flex-wrap: wrap;
          }

          .application-search {
            flex: 1 1 100%;
          }
        }

        @media (max-width: 900px) {
          .application-filter-toggle {
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .application-filter-options {
            display: none;
            width: 100%;
            flex-wrap: wrap;
          }

          .application-filter-options.show {
            display: flex;
          }

          .application-filter-options .application-select,
          .application-filter-options .application-reset {
            flex: 1;
          }
        }

        @media (max-width: 700px) {
          .applications-header {
            padding: 18px;
          }

          .applications-header-top {
            flex-direction: column;
          }

          .applications-header-actions {
            width: 100%;
          }

          .applications-header-actions .app-btn {
            flex: 1;
          }

          .applications-title {
            font-size: 20px;
          }

          .application-stats {
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
          }

          .application-stat {
            padding: 13px;
          }

          .application-stat-value {
            font-size: 20px;
          }

          .application-detail-grid {
            grid-template-columns: 1fr;
          }

          .application-modal-footer {
            flex-direction: column;
          }

          .application-footer-left,
          .application-footer-right {
            width: 100%;
          }

          .application-footer-left .app-btn,
          .application-footer-right .app-btn {
            flex: 1;
          }
        }

        @media (max-width: 480px) {
          .application-stats {
            grid-template-columns: 1fr;
          }

          .application-filter-options.show {
            flex-direction: column;
          }

          .application-filter-options .application-select,
          .application-filter-options .application-reset {
            width: 100%;
          }

          .applications-header-actions {
            flex-direction: column;
          }

          .application-modal-overlay {
            padding: 8px;
          }
        }
      `}</style>

      <div className="applications-container">

        {/* =========================
            PAGE HEADER
        ========================== */}

        <section className="applications-header">
          <div className="applications-header-top">

            <div className="applications-title-area">

              <div className="applications-title-icon">
                <FileText size={24} />
              </div>

              <div>
                <h1 className="applications-title">
                  Applications
                </h1>

                <p className="applications-subtitle">
                  Review, filter and manage job applications
                  submitted by candidates.
                </p>
              </div>

            </div>

            <div className="applications-header-actions">

              <button
                type="button"
                className="app-btn"
                onClick={resetFilters}
              >
                <RefreshCw size={14} />
                Reset
              </button>

              <button
                type="button"
                className="app-btn app-btn-primary"
                onClick={refreshApplications}
                disabled={loading}
              >
                <RefreshCw
                  size={14}
                  className={loading ? "spin-icon" : ""}
                />

                {loading
                  ? "Refreshing..."
                  : "Refresh Applications"}
              </button>

            </div>

          </div>
        </section>

        {/* =========================
            STATISTICS
        ========================== */}

        <section className="application-stats">

          <div className="application-stat">
            <div>
              <p className="application-stat-label">
                Total
              </p>

              <p className="application-stat-value">
                {totalApplications}
              </p>
            </div>

            <div className="application-stat-icon">
              <Users size={18} />
            </div>
          </div>

          <div className="application-stat">
            <div>
              <p className="application-stat-label">
                New
              </p>

              <p className="application-stat-value">
                {newApplications}
              </p>
            </div>

            <div className="application-stat-icon">
              <Send size={18} />
            </div>
          </div>

          <div className="application-stat">
            <div>
              <p className="application-stat-label">
                Review
              </p>

              <p className="application-stat-value">
                {reviewApplications}
              </p>
            </div>

            <div className="application-stat-icon">
              <Clock3 size={18} />
            </div>
          </div>

          <div className="application-stat">
            <div>
              <p className="application-stat-label">
                Shortlisted
              </p>

              <p className="application-stat-value">
                {shortlistedApplications}
              </p>
            </div>

            <div className="application-stat-icon">
              <CheckCircle2 size={18} />
            </div>
          </div>

          <div className="application-stat">
            <div>
              <p className="application-stat-label">
                Interview
              </p>

              <p className="application-stat-value">
                {interviewApplications}
              </p>
            </div>

            <div className="application-stat-icon">
              <CalendarDays size={18} />
            </div>
          </div>

        </section>

        {/* =========================
            FILTER BAR
        ========================== */}

        <section className="application-filter">

          <div className="application-filter-row">

            <div className="application-search">
              <Search size={17} />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search candidate, job, email, location or skill..."
              />
            </div>

            <button
              type="button"
              className="application-reset application-filter-toggle"
              onClick={() =>
                setShowFilters(
                  (previous) => !previous
                )
              }
            >
              <Filter size={14} />
              Filters
            </button>

            <div
              className={`application-filter-options ${
                showFilters ? "show" : ""
              }`}
            >

              <select
                className="application-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">
                  All Status
                </option>

                <option value="New">
                  New
                </option>

                <option value="Under Review">
                  Under Review
                </option>

                <option value="Shortlisted">
                  Shortlisted
                </option>

                <option value="Interview">
                  Interview
                </option>

                <option value="Rejected">
                  Rejected
                </option>
              </select>

              <select
                className="application-select"
                value={jobFilter}
                onChange={(event) =>
                  setJobFilter(event.target.value)
                }
              >
                {jobTitles.map((job) => (
                  <option
                    key={job}
                    value={job}
                  >
                    {job === "All"
                      ? "All Jobs"
                      : job}
                  </option>
                ))}
              </select>

              <select
                className="application-select"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
              >
                <option value="latest">
                  Latest Applications
                </option>

                <option value="scoreHigh">
                  Highest Match Score
                </option>

                <option value="scoreLow">
                  Lowest Match Score
                </option>

                <option value="name">
                  Candidate Name
                </option>
              </select>

              <button
                type="button"
                className="application-reset"
                onClick={resetFilters}
              >
                <RefreshCw size={13} />
                Reset
              </button>

            </div>
          </div>
        </section>

        {/* =========================
            APPLICATIONS TABLE
        ========================== */}

        <section className="applications-table-card">

          <div className="applications-table-header">

            <div>
              <h2 className="applications-table-title">
                Candidate Applications
              </h2>

              <span className="applications-table-count">
                Showing {filteredApplications.length} of{" "}
                {applications.length} applications
              </span>
            </div>

            <button
              type="button"
              className="app-btn"
              onClick={() => {
                alert(
                  "Export functionality can be connected to the Django API."
                );
              }}
            >
              <Download size={14} />
              Export
            </button>

          </div>

          {filteredApplications.length === 0 ? (

            <div className="applications-empty">

              <div className="applications-empty-icon">
                <FileText size={23} />
              </div>

              <h3>
                No applications found
              </h3>

              <p>
                Try changing the search or filter
                criteria.
              </p>

            </div>

          ) : (

            <div className="applications-table-wrapper">

              <table className="applications-table">

                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Applied For</th>
                    <th>AI Match</th>
                    <th>Experience</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredApplications.map(
                    (application) => (

                      <tr key={application.id}>

                        {/* Candidate */}

                        <td>

                          <div className="application-candidate">

                            <div className="application-avatar">
                              {getInitials(
                                application.candidateName
                              )}
                            </div>

                            <div>

                              <p className="application-candidate-name">
                                {application.candidateName}
                              </p>

                              <p className="application-candidate-email">
                                {application.email}
                              </p>

                              <div className="application-candidate-location">
                                <MapPin size={9} />
                                {application.location}
                              </div>

                            </div>

                          </div>

                        </td>

                        {/* Job */}

                        <td>

                          <p className="application-job-title">
                            {application.jobTitle}
                          </p>

                          <div className="application-job-meta">
                            <BriefcaseBusiness size={10} />
                            Open Position
                          </div>

                        </td>

                        {/* AI Score */}

                        <td>

                          <div className="application-score-box">

                            <div
                              className={`application-score ${getScoreClass(
                                application.matchScore
                              )}`}
                            >
                              {application.matchScore}%
                            </div>

                            <span className="application-score-label">
                              Match
                            </span>

                          </div>

                        </td>

                        {/* Experience */}

                        <td>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "10px",
                              fontWeight: "700",
                            }}
                          >
                            <BriefcaseBusiness
                              size={13}
                              color="#777777"
                            />

                            {application.experience}
                          </div>

                        </td>

                        {/* Date */}

                        <td>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "10px",
                              color: "#666666",
                              fontWeight: "600",
                            }}
                          >
                            <CalendarDays
                              size={13}
                              color="#888888"
                            />

                            {application.appliedDate}
                          </div>

                        </td>

                        {/* Status */}

                        <td>

                          <span
                            className={`app-status ${getStatusClass(
                              application.status
                            )}`}
                          >
                            {getStatusIcon(
                              application.status
                            )}

                            {application.status}
                          </span>

                        </td>

                        {/* Actions */}

                        <td>

                          <div className="application-actions">

                            <button
                              type="button"
                              className="application-action"
                              title="View Application"
                              onClick={() =>
                                setSelectedApplication(
                                  application
                                )
                              }
                            >
                              <Eye size={14} />
                            </button>

                            <button
                              type="button"
                              className="application-action primary"
                              title="Shortlist"
                              onClick={() =>
                                updateStatus(
                                  application.id,
                                  "Shortlisted"
                                )
                              }
                            >
                              <CheckCircle2
                                size={14}
                              />
                            </button>

                            <button
                              type="button"
                              className="application-action"
                              title="Reject"
                              onClick={() =>
                                updateStatus(
                                  application.id,
                                  "Rejected"
                                )
                              }
                            >
                              <XCircle size={14} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </div>

      {/* =========================
          APPLICATION DETAILS MODAL
      ========================== */}

      {selectedApplication && (

        <div
          className="application-modal-overlay"
          onClick={() =>
            setSelectedApplication(null)
          }
        >

          <div
            className="application-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* Modal Header */}

            <div className="application-modal-header">

              <div className="application-modal-candidate">

                <div className="application-modal-avatar">
                  {getInitials(
                    selectedApplication.candidateName
                  )}
                </div>

                <div>

                  <h2 className="application-modal-name">
                    {selectedApplication.candidateName}
                  </h2>

                  <p className="application-modal-job">
                    Applied for{" "}
                    {selectedApplication.jobTitle}
                  </p>

                </div>

              </div>

              <button
                type="button"
                className="application-modal-close"
                onClick={() =>
                  setSelectedApplication(null)
                }
              >
                <X size={17} />
              </button>

            </div>

            {/* Modal Body */}

            <div className="application-modal-body">

              {/* Details */}

              <div className="application-detail-grid">

                <div className="application-detail">

                  <Mail size={15} />

                  <div>
                    <div className="application-detail-label">
                      Email
                    </div>

                    <div className="application-detail-value">
                      {selectedApplication.email}
                    </div>
                  </div>

                </div>

                <div className="application-detail">

                  <Phone size={15} />

                  <div>
                    <div className="application-detail-label">
                      Phone
                    </div>

                    <div className="application-detail-value">
                      {selectedApplication.phone}
                    </div>
                  </div>

                </div>

                <div className="application-detail">

                  <MapPin size={15} />

                  <div>
                    <div className="application-detail-label">
                      Location
                    </div>

                    <div className="application-detail-value">
                      {selectedApplication.location}
                    </div>
                  </div>

                </div>

                <div className="application-detail">

                  <BriefcaseBusiness size={15} />

                  <div>
                    <div className="application-detail-label">
                      Experience
                    </div>

                    <div className="application-detail-value">
                      {selectedApplication.experience}
                    </div>
                  </div>

                </div>

                <div className="application-detail">

                  <GraduationCap size={15} />

                  <div>
                    <div className="application-detail-label">
                      Education
                    </div>

                    <div className="application-detail-value">
                      {selectedApplication.education}
                    </div>
                  </div>

                </div>

                <div className="application-detail">

                  <CalendarDays size={15} />

                  <div>
                    <div className="application-detail-label">
                      Applied Date
                    </div>

                    <div className="application-detail-value">
                      {selectedApplication.appliedDate}
                    </div>
                  </div>

                </div>

              </div>

              {/* Match Score */}

              <div className="application-modal-section">

                <h3 className="application-modal-section-title">
                  AI Match Score
                </h3>

                <div
                  style={{
                    padding: "14px",
                    background: "#fafafa",
                    border: "1px solid #eeeeee",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >

                  <div
                    className={`application-score ${getScoreClass(
                      selectedApplication.matchScore
                    )}`}
                    style={{
                      width: "55px",
                      height: "55px",
                      fontSize: "13px",
                    }}
                  >
                    {selectedApplication.matchScore}%
                  </div>

                  <div>

                    <strong
                      style={{
                        fontSize: "12px",
                      }}
                    >
                      Resume compatibility
                    </strong>

                    <p
                      style={{
                        margin: "4px 0 0",
                        color: "#888888",
                        fontSize: "10px",
                        lineHeight: "1.5",
                      }}
                    >
                      AI score based on skills,
                      experience, education and
                      job requirements.
                    </p>

                  </div>

                </div>

              </div>

              {/* Skills */}

              <div className="application-modal-section">

                <h3 className="application-modal-section-title">
                  Candidate Skills
                </h3>

                <div className="application-skills">

                  {selectedApplication.skills.map(
                    (skill) => (
                      <span
                        className="application-skill"
                        key={skill}
                      >
                        {skill}
                      </span>
                    )
                  )}

                </div>

              </div>

              {/* Cover Letter */}

              <div className="application-modal-section">

                <h3 className="application-modal-section-title">
                  Cover Letter
                </h3>

                <div className="application-cover-letter">
                  {selectedApplication.coverLetter}
                </div>

              </div>

              {/* Resume */}

              <div className="application-modal-section">

                <h3 className="application-modal-section-title">
                  Resume
                </h3>

                <div
                  style={{
                    padding: "12px",
                    border: "1px solid #eeeeee",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "9px",
                    }}
                  >

                    <FileText
                      size={18}
                      color="#555555"
                    />

                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "700",
                      }}
                    >
                      {selectedApplication.resume}
                    </span>

                  </div>

                  <button
                    type="button"
                    className="app-btn"
                    onClick={() => {
                      alert(
                        "Resume download will be connected to your Django resume API."
                      );
                    }}
                  >
                    <Download size={14} />
                    Download
                  </button>

                </div>

              </div>

              {/* Current Status */}

              <div className="application-modal-section">

                <h3 className="application-modal-section-title">
                  Current Status
                </h3>

                <span
                  className={`app-status ${getStatusClass(
                    selectedApplication.status
                  )}`}
                >
                  {getStatusIcon(
                    selectedApplication.status
                  )}

                  {selectedApplication.status}
                </span>

              </div>

            </div>

            {/* Modal Footer */}

            <div className="application-modal-footer">

              <div className="application-footer-left">

                <button
                  type="button"
                  className="app-btn"
                  onClick={() =>
                    updateStatus(
                      selectedApplication.id,
                      "Rejected"
                    )
                  }
                >
                  <XCircle size={14} />
                  Reject
                </button>

                <button
                  type="button"
                  className="app-btn"
                  onClick={() =>
                    updateStatus(
                      selectedApplication.id,
                      "Under Review"
                    )
                  }
                >
                  <Clock3 size={14} />
                  Review
                </button>

              </div>

              <div className="application-footer-right">

                <button
                  type="button"
                  className="app-btn app-btn-primary"
                  onClick={() =>
                    updateStatus(
                      selectedApplication.id,
                      "Shortlisted"
                    )
                  }
                >
                  <CheckCircle2 size={14} />
                  Shortlist
                </button>

                <button
                  type="button"
                  className="app-btn"
                  onClick={() =>
                    updateStatus(
                      selectedApplication.id,
                      "Interview"
                    )
                  }
                >
                  <CalendarDays size={14} />
                  Interview
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default Applications;