import React, { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  BrainCircuit,
  UserRound,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronDown,
  X,
  FileText,
  Sparkles,
  Users,
  Clock3,
  Award,
  RefreshCw,
  Download,
} from "lucide-react";

const AIShortlisting = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [scoreFilter, setScoreFilter] = useState("All");
  const [sortBy, setSortBy] = useState("score");
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);

  const [candidates, setCandidates] = useState([
    {
      id: 1,
      name: "Rahul Sharma",
      email: "rahul.sharma@gmail.com",
      phone: "+91 98765 43210",
      location: "Ahmedabad, Gujarat",
      experience: "2 Years",
      education: "MCA",
      appliedFor: "Full Stack Developer",
      score: 94,
      status: "Shortlisted",
      skills: [
        "React",
        "Django",
        "Python",
        "MongoDB",
        "REST API",
      ],
      matchedSkills: 5,
      totalSkills: 6,
      appliedDate: "25 Sep 2026",
      summary:
        "Strong full-stack development background with relevant experience in React, Django and MongoDB.",
    },
    {
      id: 2,
      name: "Priya Patel",
      email: "priya.patel@gmail.com",
      phone: "+91 98254 12345",
      location: "Surat, Gujarat",
      experience: "3 Years",
      education: "MCA",
      appliedFor: "Full Stack Developer",
      score: 91,
      status: "Shortlisted",
      skills: [
        "React",
        "Node.js",
        "MongoDB",
        "JavaScript",
        "Git",
      ],
      matchedSkills: 5,
      totalSkills: 6,
      appliedDate: "24 Sep 2026",
      summary:
        "Experienced developer with strong JavaScript and database knowledge.",
    },
    {
      id: 3,
      name: "Amit Kumar",
      email: "amit.kumar@gmail.com",
      phone: "+91 98980 45678",
      location: "Vadodara, Gujarat",
      experience: "1 Year",
      education: "B.Tech IT",
      appliedFor: "Full Stack Developer",
      score: 87,
      status: "Under Review",
      skills: [
        "React",
        "Python",
        "Django",
        "MySQL",
        "HTML",
      ],
      matchedSkills: 4,
      totalSkills: 6,
      appliedDate: "23 Sep 2026",
      summary:
        "Good technical foundation with relevant internship and project experience.",
    },
    {
      id: 4,
      name: "Neha Shah",
      email: "neha.shah@gmail.com",
      phone: "+91 99045 67890",
      location: "Mumbai, Maharashtra",
      experience: "4 Years",
      education: "MCA",
      appliedFor: "Full Stack Developer",
      score: 84,
      status: "Under Review",
      skills: [
        "React",
        "Node.js",
        "PostgreSQL",
        "AWS",
        "JavaScript",
      ],
      matchedSkills: 4,
      totalSkills: 6,
      appliedDate: "22 Sep 2026",
      summary:
        "Experienced software professional with cloud and frontend expertise.",
    },
    {
      id: 5,
      name: "Karan Mehta",
      email: "karan.mehta@gmail.com",
      phone: "+91 98712 34567",
      location: "Rajkot, Gujarat",
      experience: "6 Months",
      education: "BCA",
      appliedFor: "Full Stack Developer",
      score: 72,
      status: "Under Review",
      skills: [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
      ],
      matchedSkills: 3,
      totalSkills: 6,
      appliedDate: "21 Sep 2026",
      summary:
        "Entry-level candidate with good frontend fundamentals.",
    },
    {
      id: 6,
      name: "Sneha Joshi",
      email: "sneha.joshi@gmail.com",
      phone: "+91 98123 45678",
      location: "Pune, Maharashtra",
      experience: "2 Years",
      education: "B.Tech CSE",
      appliedFor: "Full Stack Developer",
      score: 68,
      status: "Rejected",
      skills: [
        "Java",
        "Spring Boot",
        "MySQL",
        "HTML",
      ],
      matchedSkills: 2,
      totalSkills: 6,
      appliedDate: "20 Sep 2026",
      summary:
        "Backend-oriented candidate with limited match to current frontend requirements.",
    },
  ]);

  const filteredCandidates = useMemo(() => {
    let result = [...candidates];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter(
        (candidate) =>
          candidate.name.toLowerCase().includes(search) ||
          candidate.email.toLowerCase().includes(search) ||
          candidate.location.toLowerCase().includes(search) ||
          candidate.skills.some((skill) =>
            skill.toLowerCase().includes(search)
          )
      );
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (candidate) => candidate.status === statusFilter
      );
    }

    if (scoreFilter === "90+") {
      result = result.filter((candidate) => candidate.score >= 90);
    }

    if (scoreFilter === "80-89") {
      result = result.filter(
        (candidate) =>
          candidate.score >= 80 && candidate.score <= 89
      );
    }

    if (scoreFilter === "70-79") {
      result = result.filter(
        (candidate) =>
          candidate.score >= 70 && candidate.score <= 79
      );
    }

    if (scoreFilter === "Below 70") {
      result = result.filter(
        (candidate) => candidate.score < 70
      );
    }

    if (sortBy === "score") {
      result.sort((a, b) => b.score - a.score);
    }

    if (sortBy === "name") {
      result.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    if (sortBy === "recent") {
      result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [
    candidates,
    searchTerm,
    statusFilter,
    scoreFilter,
    sortBy,
  ]);

  const shortlistedCount = candidates.filter(
    (candidate) => candidate.status === "Shortlisted"
  ).length;

  const reviewCount = candidates.filter(
    (candidate) => candidate.status === "Under Review"
  ).length;

  const rejectedCount = candidates.filter(
    (candidate) => candidate.status === "Rejected"
  ).length;

  const averageScore =
    candidates.length > 0
      ? Math.round(
          candidates.reduce(
            (total, candidate) => total + candidate.score,
            0
          ) / candidates.length
        )
      : 0;

  const updateCandidateStatus = (id, status) => {
    setCandidates((previous) =>
      previous.map((candidate) =>
        candidate.id === id
          ? { ...candidate, status }
          : candidate
      )
    );

    setSelectedCandidate((previous) =>
      previous?.id === id
        ? { ...previous, status }
        : previous
    );
  };

  const runAIAnalysis = () => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
    }, 1200);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setScoreFilter("All");
    setSortBy("score");
  };

  const getScoreClass = (score) => {
    if (score >= 90) return "score-high";
    if (score >= 80) return "score-good";
    if (score >= 70) return "score-medium";
    return "score-low";
  };

  const getStatusClass = (status) => {
    if (status === "Shortlisted") {
      return "status-shortlisted";
    }

    if (status === "Rejected") {
      return "status-rejected";
    }

    return "status-review";
  };

  return (
    <div className="ai-shortlisting-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .ai-shortlisting-page {
          min-height: 100%;
          width: 100%;
          background: #f7f7f7;
          color: #111111;
        }

        .ai-container {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        /* =========================
           HEADER
        ========================== */

        .ai-header {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 14px;
          padding: 24px;
          margin-bottom: 20px;
        }

        .ai-header-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
        }

        .ai-title-area {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .ai-title-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          background: #111111;
          color: #ffffff;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ai-title {
          margin: 0;
          font-size: 24px;
          line-height: 1.2;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .ai-subtitle {
          margin: 7px 0 0;
          color: #777777;
          font-size: 13px;
          line-height: 1.5;
          max-width: 700px;
        }

        .ai-actions {
          display: flex;
          gap: 9px;
          flex-shrink: 0;
        }

        .ai-btn {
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

        .ai-btn:hover {
          background: #f4f4f4;
        }

        .ai-btn-primary {
          border-color: #111111;
          background: #111111;
          color: #ffffff;
        }

        .ai-btn-primary:hover {
          background: #2a2a2a;
        }

        .ai-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* =========================
           STATISTICS
        ========================== */

        .ai-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 20px;
        }

        .ai-stat-card {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          padding: 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .ai-stat-left {
          min-width: 0;
        }

        .ai-stat-label {
          margin: 0;
          font-size: 11px;
          color: #888888;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.7px;
        }

        .ai-stat-value {
          margin: 7px 0 0;
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .ai-stat-description {
          margin: 4px 0 0;
          font-size: 10px;
          color: #999999;
        }

        .ai-stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: #f2f2f2;
          color: #111111;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* =========================
           FILTER BAR
        ========================== */

        .ai-filter-card {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          padding: 14px;
          margin-bottom: 18px;
        }

        .ai-filter-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ai-search-box {
          flex: 1;
          min-width: 220px;
          height: 42px;
          border: 1px solid #dddddd;
          background: #fafafa;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 0 12px;
        }

        .ai-search-box:focus-within {
          border-color: #111111;
          background: #ffffff;
        }

        .ai-search-box svg {
          color: #888888;
          flex-shrink: 0;
        }

        .ai-search-box input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          font-size: 12px;
          color: #111111;
        }

        .ai-search-box input::placeholder {
          color: #999999;
        }

        .ai-select {
          height: 42px;
          min-width: 145px;
          padding: 0 11px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 8px;
          color: #333333;
          outline: none;
          font-size: 12px;
          font-weight: 600;
        }

        .ai-select:focus {
          border-color: #111111;
        }

        .filter-toggle {
          display: none;
        }

        .reset-btn {
          height: 42px;
          padding: 0 12px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 700;
          color: #555555;
        }

        .reset-btn:hover {
          color: #111111;
          background: #f5f5f5;
        }

        /* =========================
           TABLE
        ========================== */

        .ai-table-card {
          background: #ffffff;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          overflow: hidden;
        }

        .ai-table-header {
          padding: 17px 18px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .ai-table-title {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
        }

        .ai-result-count {
          font-size: 11px;
          color: #888888;
        }

        .ai-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .ai-table {
          width: 100%;
          min-width: 1050px;
          border-collapse: collapse;
        }

        .ai-table th {
          padding: 12px 16px;
          text-align: left;
          background: #fafafa;
          border-bottom: 1px solid #eeeeee;
          color: #888888;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          white-space: nowrap;
        }

        .ai-table td {
          padding: 15px 16px;
          border-bottom: 1px solid #eeeeee;
          vertical-align: middle;
        }

        .ai-table tbody tr {
          transition: background 0.15s ease;
        }

        .ai-table tbody tr:hover {
          background: #fafafa;
        }

        .ai-table tbody tr:last-child td {
          border-bottom: none;
        }

        /* =========================
           CANDIDATE
        ========================== */

        .candidate-info {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 220px;
        }

        .candidate-avatar {
          width: 38px;
          height: 38px;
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

        .candidate-name {
          margin: 0;
          font-size: 12px;
          font-weight: 800;
          color: #111111;
        }

        .candidate-email {
          margin: 3px 0 0;
          font-size: 10px;
          color: #888888;
        }

        .candidate-location {
          margin: 4px 0 0;
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 9px;
          color: #999999;
        }

        /* =========================
           SCORE
        ========================== */

        .score-wrapper {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 120px;
        }

        .score-circle {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
          background: #f1f1f1;
        }

        .score-high {
          border: 3px solid #111111;
        }

        .score-good {
          border: 3px solid #444444;
        }

        .score-medium {
          border: 3px solid #888888;
        }

        .score-low {
          border: 3px solid #c5c5c5;
        }

        .score-text {
          display: flex;
          flex-direction: column;
        }

        .score-label {
          font-size: 10px;
          color: #777777;
          font-weight: 600;
        }

        .score-match {
          margin-top: 2px;
          font-size: 9px;
          color: #999999;
        }

        /* =========================
           SKILLS
        ========================== */

        .skills-container {
          max-width: 240px;
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }

        .skill-tag {
          padding: 5px 7px;
          background: #f4f4f4;
          border: 1px solid #e8e8e8;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 700;
          color: #555555;
        }

        /* =========================
           STATUS
        ========================== */

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 27px;
          padding: 0 8px;
          border-radius: 6px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .status-shortlisted {
          background: #eeeeee;
          color: #111111;
          border: 1px solid #d5d5d5;
        }

        .status-review {
          background: #f7f7f7;
          color: #555555;
          border: 1px solid #dddddd;
        }

        .status-rejected {
          background: #fafafa;
          color: #888888;
          border: 1px solid #e5e5e5;
        }

        /* =========================
           ACTIONS
        ========================== */

        .candidate-actions {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .small-action {
          width: 32px;
          height: 32px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #555555;
          transition: all 0.2s ease;
        }

        .small-action:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .small-action.primary {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
        }

        .small-action.primary:hover {
          background: #333333;
        }

        .small-action.reject:hover {
          background: #f0f0f0;
        }

        /* =========================
           EMPTY STATE
        ========================== */

        .empty-state {
          padding: 60px 20px;
          text-align: center;
        }

        .empty-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 14px;
          border-radius: 12px;
          background: #f1f1f1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #777777;
        }

        .empty-state h3 {
          margin: 0;
          font-size: 15px;
        }

        .empty-state p {
          margin: 7px 0 0;
          font-size: 11px;
          color: #888888;
        }

        /* =========================
           MODAL
        ========================== */

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .candidate-modal {
          width: 100%;
          max-width: 720px;
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          border-radius: 14px;
          border: 1px solid #dddddd;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.2);
        }

        .modal-header {
          padding: 20px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .modal-candidate {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .modal-avatar {
          width: 52px;
          height: 52px;
          background: #111111;
          color: #ffffff;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .modal-name {
          margin: 0;
          font-size: 18px;
          font-weight: 800;
        }

        .modal-role {
          margin: 4px 0 0;
          color: #777777;
          font-size: 11px;
        }

        .modal-close {
          width: 34px;
          height: 34px;
          border: 1px solid #dddddd;
          border-radius: 7px;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #555555;
        }

        .modal-close:hover {
          background: #f5f5f5;
          color: #111111;
        }

        .modal-body {
          padding: 20px;
        }

        .modal-score-section {
          padding: 18px;
          background: #f7f7f7;
          border: 1px solid #e7e7e7;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 18px;
        }

        .modal-score {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          border: 5px solid #111111;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          font-weight: 800;
          flex-shrink: 0;
        }

        .modal-score-title {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
        }

        .modal-score-description {
          margin: 5px 0 0;
          font-size: 11px;
          line-height: 1.5;
          color: #777777;
        }

        .modal-section {
          margin-bottom: 20px;
        }

        .modal-section-title {
          margin: 0 0 10px;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .modal-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 9px;
        }

        .modal-info {
          padding: 11px;
          background: #fafafa;
          border: 1px solid #eeeeee;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .modal-info svg {
          color: #666666;
          flex-shrink: 0;
        }

        .modal-info-content {
          min-width: 0;
        }

        .modal-info-label {
          font-size: 9px;
          color: #999999;
        }

        .modal-info-value {
          margin-top: 2px;
          font-size: 11px;
          color: #111111;
          font-weight: 700;
          word-break: break-word;
        }

        .modal-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .modal-skill {
          padding: 7px 10px;
          border-radius: 6px;
          background: #f1f1f1;
          border: 1px solid #dddddd;
          font-size: 10px;
          font-weight: 700;
        }

        .modal-summary {
          padding: 13px;
          background: #fafafa;
          border-left: 3px solid #111111;
          font-size: 11px;
          line-height: 1.6;
          color: #666666;
        }

        .modal-footer {
          padding: 15px 20px;
          border-top: 1px solid #eeeeee;
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        /* =========================
           RESPONSIVE
        ========================== */

        @media (max-width: 1100px) {
          .ai-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .ai-filter-row {
            flex-wrap: wrap;
          }

          .ai-search-box {
            flex: 1 1 100%;
          }
        }

        @media (max-width: 800px) {
          .ai-header-top {
            flex-direction: column;
          }

          .ai-actions {
            width: 100%;
          }

          .ai-actions .ai-btn {
            flex: 1;
          }

          .filter-toggle {
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ai-filter-row {
            display: grid;
            grid-template-columns: 1fr auto;
          }

          .ai-search-box {
            grid-column: 1 / -1;
          }

          .ai-filter-options {
            display: none;
            grid-column: 1 / -1;
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
          }

          .ai-filter-options.show {
            display: grid;
          }

          .ai-select,
          .reset-btn {
            width: 100%;
          }
        }

        @media (max-width: 600px) {
          .ai-header {
            padding: 18px;
          }

          .ai-title {
            font-size: 20px;
          }

          .ai-title-icon {
            width: 42px;
            height: 42px;
          }

          .ai-stats {
            grid-template-columns: 1fr 1fr;
            gap: 8px;
          }

          .ai-stat-card {
            padding: 13px;
          }

          .ai-stat-value {
            font-size: 21px;
          }

          .ai-stat-icon {
            width: 34px;
            height: 34px;
          }

          .ai-filter-options.show {
            grid-template-columns: 1fr;
          }

          .modal-overlay {
            padding: 10px;
          }

          .modal-grid {
            grid-template-columns: 1fr;
          }

          .modal-footer {
            flex-direction: column;
          }

          .modal-footer .ai-btn {
            width: 100%;
          }
        }

        @media (max-width: 420px) {
          .ai-stats {
            grid-template-columns: 1fr;
          }

          .ai-actions {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="ai-container">
        {/* =========================
            PAGE HEADER
        ========================== */}
        <section className="ai-header">
          <div className="ai-header-top">
            <div className="ai-title-area">
              <div className="ai-title-icon">
                <BrainCircuit size={24} />
              </div>

              <div>
                <h1 className="ai-title">
                  AI Candidate Shortlisting
                </h1>

                <p className="ai-subtitle">
                  Analyze applications using AI-powered
                  resume matching and identify candidates
                  based on skills, experience and job
                  requirements.
                </p>
              </div>
            </div>

            <div className="ai-actions">
              <button
                type="button"
                className="ai-btn"
                onClick={resetFilters}
              >
                <RefreshCw size={15} />
                Reset
              </button>

              <button
                type="button"
                className="ai-btn ai-btn-primary"
                onClick={runAIAnalysis}
                disabled={loading}
              >
                <Sparkles size={15} />

                {loading
                  ? "Analyzing..."
                  : "Run AI Analysis"}
              </button>
            </div>
          </div>
        </section>

        {/* =========================
            STATISTICS
        ========================== */}
        <section className="ai-stats">
          <div className="ai-stat-card">
            <div className="ai-stat-left">
              <p className="ai-stat-label">
                Total Candidates
              </p>

              <p className="ai-stat-value">
                {candidates.length}
              </p>

              <p className="ai-stat-description">
                Applications received
              </p>
            </div>

            <div className="ai-stat-icon">
              <Users size={19} />
            </div>
          </div>

          <div className="ai-stat-card">
            <div className="ai-stat-left">
              <p className="ai-stat-label">
                Shortlisted
              </p>

              <p className="ai-stat-value">
                {shortlistedCount}
              </p>

              <p className="ai-stat-description">
                AI recommended candidates
              </p>
            </div>

            <div className="ai-stat-icon">
              <CheckCircle2 size={19} />
            </div>
          </div>

          <div className="ai-stat-card">
            <div className="ai-stat-left">
              <p className="ai-stat-label">
                Under Review
              </p>

              <p className="ai-stat-value">
                {reviewCount}
              </p>

              <p className="ai-stat-description">
                Pending recruiter review
              </p>
            </div>

            <div className="ai-stat-icon">
              <Clock3 size={19} />
            </div>
          </div>

          <div className="ai-stat-card">
            <div className="ai-stat-left">
              <p className="ai-stat-label">
                Average Match
              </p>

              <p className="ai-stat-value">
                {averageScore}%
              </p>

              <p className="ai-stat-description">
                Overall AI compatibility
              </p>
            </div>

            <div className="ai-stat-icon">
              <Award size={19} />
            </div>
          </div>
        </section>

        {/* =========================
            FILTERS
        ========================== */}
        <section className="ai-filter-card">
          <div className="ai-filter-row">
            <div className="ai-search-box">
              <Search size={17} />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search candidate, email, location or skill..."
              />
            </div>

            <button
              type="button"
              className="reset-btn filter-toggle"
              onClick={() =>
                setShowFilters((previous) => !previous)
              }
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <div
              className={`ai-filter-options ${
                showFilters ? "show" : ""
              }`}
            >
              <select
                className="ai-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">
                  All Status
                </option>

                <option value="Shortlisted">
                  Shortlisted
                </option>

                <option value="Under Review">
                  Under Review
                </option>

                <option value="Rejected">
                  Rejected
                </option>
              </select>

              <select
                className="ai-select"
                value={scoreFilter}
                onChange={(event) =>
                  setScoreFilter(event.target.value)
                }
              >
                <option value="All">
                  All Scores
                </option>

                <option value="90+">
                  90% and above
                </option>

                <option value="80-89">
                  80% - 89%
                </option>

                <option value="70-79">
                  70% - 79%
                </option>

                <option value="Below 70">
                  Below 70%
                </option>
              </select>

              <select
                className="ai-select"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
              >
                <option value="score">
                  Sort by AI Score
                </option>

                <option value="recent">
                  Most Recent
                </option>

                <option value="name">
                  Candidate Name
                </option>
              </select>

              <button
                type="button"
                className="reset-btn"
                onClick={resetFilters}
              >
                <RefreshCw size={14} />
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* =========================
            CANDIDATE TABLE
        ========================== */}
        <section className="ai-table-card">
          <div className="ai-table-header">
            <div>
              <h2 className="ai-table-title">
                AI Screening Results
              </h2>

              <span className="ai-result-count">
                Showing {filteredCandidates.length} of{" "}
                {candidates.length} candidates
              </span>
            </div>

            <button
              type="button"
              className="ai-btn"
              onClick={() => {
                alert(
                  "Candidate export functionality can be connected to your Django API."
                );
              }}
            >
              <Download size={14} />
              Export
            </button>
          </div>

          {filteredCandidates.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Users size={23} />
              </div>

              <h3>
                No candidates found
              </h3>

              <p>
                Try changing your search or filter
                criteria.
              </p>
            </div>
          ) : (
            <div className="ai-table-wrapper">
              <table className="ai-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>AI Match</th>
                    <th>Skills</th>
                    <th>Experience</th>
                    <th>Education</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCandidates.map(
                    (candidate) => {
                      const initials =
                        `${candidate.name
                          .split(" ")[0]
                          ?.charAt(0)}${
                          candidate.name
                            .split(" ")
                            .slice(-1)[0]
                            ?.charAt(0)
                        }`.toUpperCase();

                      return (
                        <tr key={candidate.id}>
                          {/* Candidate */}
                          <td>
                            <div className="candidate-info">
                              <div className="candidate-avatar">
                                {initials}
                              </div>

                              <div>
                                <p className="candidate-name">
                                  {candidate.name}
                                </p>

                                <p className="candidate-email">
                                  {candidate.email}
                                </p>

                                <div className="candidate-location">
                                  <MapPin size={10} />
                                  {candidate.location}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* AI Score */}
                          <td>
                            <div className="score-wrapper">
                              <div
                                className={`score-circle ${getScoreClass(
                                  candidate.score
                                )}`}
                              >
                                {candidate.score}%
                              </div>

                              <div className="score-text">
                                <span className="score-label">
                                  Match
                                </span>

                                <span className="score-match">
                                  {candidate.matchedSkills}/
                                  {
                                    candidate.totalSkills
                                  } skills
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Skills */}
                          <td>
                            <div className="skills-container">
                              {candidate.skills
                                .slice(0, 4)
                                .map((skill) => (
                                  <span
                                    className="skill-tag"
                                    key={skill}
                                  >
                                    {skill}
                                  </span>
                                ))}

                              {candidate.skills.length >
                                4 && (
                                <span className="skill-tag">
                                  +
                                  {candidate.skills.length -
                                    4}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Experience */}
                          <td>
                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                fontSize: "11px",
                                fontWeight: "700",
                              }}
                            >
                              <BriefcaseBusiness
                                size={14}
                                color="#777777"
                              />

                              {candidate.experience}
                            </span>
                          </td>

                          {/* Education */}
                          <td>
                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                fontSize: "11px",
                                fontWeight: "700",
                              }}
                            >
                              <GraduationCap
                                size={14}
                                color="#777777"
                              />

                              {candidate.education}
                            </span>
                          </td>

                          {/* Status */}
                          <td>
                            <span
                              className={`status-badge ${getStatusClass(
                                candidate.status
                              )}`}
                            >
                              {candidate.status ===
                              "Shortlisted" ? (
                                <CheckCircle2 size={11} />
                              ) : candidate.status ===
                                "Rejected" ? (
                                <XCircle size={11} />
                              ) : (
                                <Clock3 size={11} />
                              )}

                              {candidate.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td>
                            <div className="candidate-actions">
                              <button
                                type="button"
                                className="small-action"
                                title="View Candidate"
                                onClick={() =>
                                  setSelectedCandidate(
                                    candidate
                                  )
                                }
                              >
                                <Eye size={15} />
                              </button>

                              <button
                                type="button"
                                className="small-action primary"
                                title="Shortlist"
                                onClick={() =>
                                  updateCandidateStatus(
                                    candidate.id,
                                    "Shortlisted"
                                  )
                                }
                              >
                                <CheckCircle2
                                  size={15}
                                />
                              </button>

                              <button
                                type="button"
                                className="small-action reject"
                                title="Reject"
                                onClick={() =>
                                  updateCandidateStatus(
                                    candidate.id,
                                    "Rejected"
                                  )
                                }
                              >
                                <XCircle size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* =========================
            MODAL
        ========================== */}
        {selectedCandidate && (
          <div
            className="modal-overlay"
            onClick={() =>
              setSelectedCandidate(null)
            }
          >
            <div
              className="candidate-modal"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              {/* Modal Header */}
              <div className="modal-header">
                <div className="modal-candidate">
                  <div className="modal-avatar">
                    {selectedCandidate.name
                      .split(" ")
                      .map((part) =>
                        part.charAt(0)
                      )
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h2 className="modal-name">
                      {selectedCandidate.name}
                    </h2>

                    <p className="modal-role">
                      {selectedCandidate.appliedFor}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="modal-close"
                  onClick={() =>
                    setSelectedCandidate(null)
                  }
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="modal-body">
                {/* AI Score */}
                <div className="modal-score-section">
                  <div className="modal-score">
                    {selectedCandidate.score}%
                  </div>

                  <div>
                    <h3 className="modal-score-title">
                      AI Match Score
                    </h3>

                    <p className="modal-score-description">
                      The AI system calculated this
                      compatibility score using job
                      requirements, candidate skills,
                      experience and education.
                    </p>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="modal-section">
                  <h3 className="modal-section-title">
                    Candidate Information
                  </h3>

                  <div className="modal-grid">
                    <div className="modal-info">
                      <Mail size={15} />

                      <div className="modal-info-content">
                        <div className="modal-info-label">
                          Email
                        </div>

                        <div className="modal-info-value">
                          {selectedCandidate.email}
                        </div>
                      </div>
                    </div>

                    <div className="modal-info">
                      <Phone size={15} />

                      <div className="modal-info-content">
                        <div className="modal-info-label">
                          Phone
                        </div>

                        <div className="modal-info-value">
                          {selectedCandidate.phone}
                        </div>
                      </div>
                    </div>

                    <div className="modal-info">
                      <MapPin size={15} />

                      <div className="modal-info-content">
                        <div className="modal-info-label">
                          Location
                        </div>

                        <div className="modal-info-value">
                          {selectedCandidate.location}
                        </div>
                      </div>
                    </div>

                    <div className="modal-info">
                      <BriefcaseBusiness size={15} />

                      <div className="modal-info-content">
                        <div className="modal-info-label">
                          Experience
                        </div>

                        <div className="modal-info-value">
                          {selectedCandidate.experience}
                        </div>
                      </div>
                    </div>

                    <div className="modal-info">
                      <GraduationCap size={15} />

                      <div className="modal-info-content">
                        <div className="modal-info-label">
                          Education
                        </div>

                        <div className="modal-info-value">
                          {selectedCandidate.education}
                        </div>
                      </div>
                    </div>

                    <div className="modal-info">
                      <FileText size={15} />

                      <div className="modal-info-content">
                        <div className="modal-info-label">
                          Applied Date
                        </div>

                        <div className="modal-info-value">
                          {selectedCandidate.appliedDate}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="modal-section">
                  <h3 className="modal-section-title">
                    Detected Skills
                  </h3>

                  <div className="modal-skills">
                    {selectedCandidate.skills.map(
                      (skill) => (
                        <span
                          className="modal-skill"
                          key={skill}
                        >
                          {skill}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* AI Summary */}
                <div className="modal-section">
                  <h3 className="modal-section-title">
                    AI Screening Summary
                  </h3>

                  <div className="modal-summary">
                    {selectedCandidate.summary}
                  </div>
                </div>

                {/* Status */}
                <div className="modal-section">
                  <h3 className="modal-section-title">
                    Current Status
                  </h3>

                  <span
                    className={`status-badge ${getStatusClass(
                      selectedCandidate.status
                    )}`}
                  >
                    {selectedCandidate.status ===
                    "Shortlisted" ? (
                      <CheckCircle2 size={12} />
                    ) : selectedCandidate.status ===
                      "Rejected" ? (
                      <XCircle size={12} />
                    ) : (
                      <Clock3 size={12} />
                    )}

                    {selectedCandidate.status}
                  </span>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="modal-footer">
                <button
                  type="button"
                  className="ai-btn"
                  onClick={() =>
                    updateCandidateStatus(
                      selectedCandidate.id,
                      "Rejected"
                    )
                  }
                >
                  <XCircle size={14} />
                  Reject
                </button>

                <button
                  type="button"
                  className="ai-btn ai-btn-primary"
                  onClick={() =>
                    updateCandidateStatus(
                      selectedCandidate.id,
                      "Shortlisted"
                    )
                  }
                >
                  <CheckCircle2 size={14} />
                  Shortlist Candidate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIShortlisting;