import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  Edit3,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Star,
  UserRound,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const CandidateDetails = () => {
  const navigate = useNavigate();
  const { candidateId } = useParams();

  const [candidate, setCandidate] = useState(null);
  const [status, setStatus] = useState("Under Review");
  const [activeTab, setActiveTab] = useState("overview");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  /*
   * Demo candidate data.
   * Later replace this with your Django/MongoDB API response.
   */
  const candidateData = {
    id: candidateId || "CAN-1001",
    name: "Aarav Patel",
    email: "aarav.patel@example.com",
    phone: "+91 98765 43210",
    location: "Ahmedabad, Gujarat",
    title: "Full Stack Developer",
    experience: "3 Years",
    education: "MCA",
    university: "Gujarat Technological University",
    appliedDate: "24 Sep 2026",
    lastUpdated: "25 Sep 2026",
    availability: "Immediate",
    expectedSalary: "₹6.5 LPA",
    currentSalary: "₹5.2 LPA",
    noticePeriod: "Immediate",
    matchScore: 92,
    resumeScore: 88,
    profileCompletion: 96,
    status: "Under Review",
    jobTitle: "Senior Full Stack Developer",
    jobId: "JOB-1024",

    skills: [
      "React.js",
      "JavaScript",
      "Python",
      "Django",
      "MongoDB",
      "REST API",
      "Node.js",
      "HTML",
      "CSS",
      "Git",
      "JWT",
      "SQL",
    ],

    matchedSkills: [
      "React.js",
      "JavaScript",
      "Python",
      "Django",
      "MongoDB",
      "REST API",
    ],

    missingSkills: [
      "Docker",
      "AWS",
    ],

    experienceDetails: [
      {
        company: "Tech Solutions Pvt. Ltd.",
        role: "Full Stack Developer",
        duration: "Jan 2024 - Present",
        location: "Ahmedabad, Gujarat",
        description:
          "Developing scalable web applications using React, Django REST Framework and MongoDB. Working on authentication, REST APIs and responsive frontend interfaces.",
      },
      {
        company: "WebCraft Technologies",
        role: "Junior Web Developer",
        duration: "Jul 2023 - Dec 2023",
        location: "Surat, Gujarat",
        description:
          "Built responsive websites and backend APIs. Collaborated with designers and developers to deliver production-ready web applications.",
      },
    ],

    educationDetails: [
      {
        degree: "Master of Computer Applications",
        institution: "Gujarat Technological University",
        year: "2023",
        score: "8.4 CGPA",
      },
      {
        degree: "Bachelor of Computer Applications",
        institution: "Veer Narmad South Gujarat University",
        year: "2021",
        score: "8.1 CGPA",
      },
    ],

    certifications: [
      "Python Programming",
      "React.js Development",
      "Django REST Framework",
    ],

    projects: [
      {
        name: "AI Resume Screening Portal",
        technology: "React, Django, MongoDB",
        description:
          "Developed an AI-assisted resume screening platform for matching candidate resumes with job descriptions.",
      },
      {
        name: "Job Application Management System",
        technology: "React, Node.js, MongoDB",
        description:
          "Created a job portal with candidate registration, job applications and recruiter management.",
      },
    ],

    coverLetter:
      "I am interested in the Senior Full Stack Developer position. With experience in React, Django, MongoDB and REST API development, I believe my technical background aligns well with the requirements of this position.",

    resume: {
      fileName: "Aarav_Patel_Resume.pdf",
      fileSize: "1.8 MB",
      uploaded: "24 Sep 2026",
    },

    aiAnalysis: {
      technicalMatch: 94,
      experienceMatch: 91,
      educationMatch: 90,
      skillMatch: 93,
      overallMatch: 92,
    },
  };

  useEffect(() => {
    setCandidate(candidateData);
    setStatus(candidateData.status);
  }, [candidateId]);

  const filteredSkills = useMemo(() => {
    if (!candidate) return [];

    if (!searchTerm.trim()) {
      return candidate.skills;
    }

    return candidate.skills.filter((skill) =>
      skill.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [candidate, searchTerm]);

  if (!candidate) {
    return (
      <div className="candidate-loading-page">
        <div className="loading-box">
          <div className="loading-spinner"></div>
          <h3>Loading candidate...</h3>
          <p>Please wait while candidate details are loaded.</p>
        </div>

        <style>{`
          .candidate-loading-page {
            min-height: 100vh;
            background: #f7f7f7;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            font-family: Inter, Arial, sans-serif;
          }

          .loading-box {
            background: #fff;
            border: 1px solid #e5e5e5;
            border-radius: 16px;
            padding: 40px;
            text-align: center;
            max-width: 420px;
            width: 100%;
          }

          .loading-spinner {
            width: 38px;
            height: 38px;
            border: 3px solid #e5e5e5;
            border-top-color: #111;
            border-radius: 50%;
            margin: 0 auto 18px;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          .loading-box h3 {
            margin: 0 0 8px;
            color: #111;
          }

          .loading-box p {
            margin: 0;
            color: #737373;
            font-size: 14px;
          }
        `}</style>
      </div>
    );
  }

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const getScoreClass = (score) => {
    if (score >= 90) return "score-high";
    if (score >= 75) return "score-medium";
    return "score-low";
  };

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    setShowStatusModal(false);
  };

  const handleSendMessage = () => {
    if (!message.trim()) {
      alert("Please enter a message.");
      return;
    }

    alert("Message sent successfully.");
    setMessage("");
    setShowMessageModal(false);
  };

  const handleDownloadResume = () => {
    alert("Resume download will be connected with Django backend.");
  };

  return (
    <div className="candidate-page">
      {/* ================= HEADER ================= */}
      <header className="candidate-header">
        <div className="header-left">
          <button
            className="back-button"
            onClick={() => navigate(-1)}
            title="Go Back"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <div className="breadcrumb">
              Recruiter
              <ChevronRight size={14} />
              Candidates
              <ChevronRight size={14} />
              <span>{candidate.name}</span>
            </div>

            <h1>Candidate Details</h1>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="outline-button"
            onClick={() => setShowMessageModal(true)}
          >
            <MessageSquare size={17} />
            Message
          </button>

          <button
            className="black-button"
            onClick={() => setShowStatusModal(true)}
          >
            <Edit3 size={17} />
            Update Status
          </button>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className="candidate-container">
        {/* ================= PROFILE CARD ================= */}
        <section className="profile-card">
          <div className="profile-main">
            <div className="avatar-large">
              {getInitials(candidate.name)}
            </div>

            <div className="profile-info">
              <div className="name-row">
                <h2>{candidate.name}</h2>

                <span className={`status-badge status-${status
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}>
                  {status}
                </span>
              </div>

              <p className="candidate-title">{candidate.title}</p>

              <div className="contact-grid">
                <span>
                  <Mail size={15} />
                  {candidate.email}
                </span>

                <span>
                  <Phone size={15} />
                  {candidate.phone}
                </span>

                <span>
                  <MapPin size={15} />
                  {candidate.location}
                </span>

                <span>
                  <BriefcaseBusiness size={15} />
                  {candidate.experience} Experience
                </span>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <button
              className="resume-button"
              onClick={handleDownloadResume}
            >
              <Download size={17} />
              Download Resume
            </button>

            <button
              className="shortlist-button"
              onClick={() => handleStatusChange("Shortlisted")}
            >
              <CheckCircle2 size={17} />
              Shortlist
            </button>
          </div>
        </section>

        {/* ================= SCORE OVERVIEW ================= */}
        <section className="score-section">
          <div className="score-card primary-score">
            <div className="score-card-top">
              <div>
                <span className="score-label">AI Match Score</span>
                <h3>{candidate.matchScore}%</h3>
              </div>

              <div className="score-icon">
                <Zap size={21} />
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${candidate.matchScore}%` }}
              ></div>
            </div>

            <p>Overall compatibility with this job</p>
          </div>

          <div className="score-card">
            <div className="score-card-top">
              <div>
                <span className="score-label">Resume Score</span>
                <h3>{candidate.resumeScore}%</h3>
              </div>

              <div className="score-icon">
                <FileText size={21} />
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${candidate.resumeScore}%` }}
              ></div>
            </div>

            <p>Resume quality and completeness</p>
          </div>

          <div className="score-card">
            <div className="score-card-top">
              <div>
                <span className="score-label">Profile Completion</span>
                <h3>{candidate.profileCompletion}%</h3>
              </div>

              <div className="score-icon">
                <UserRound size={21} />
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${candidate.profileCompletion}%` }}
              ></div>
            </div>

            <p>Candidate profile completeness</p>
          </div>
        </section>

        {/* ================= TABS ================= */}
        <nav className="details-tabs">
          <button
            className={activeTab === "overview" ? "active" : ""}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>

          <button
            className={activeTab === "experience" ? "active" : ""}
            onClick={() => setActiveTab("experience")}
          >
            Experience
          </button>

          <button
            className={activeTab === "education" ? "active" : ""}
            onClick={() => setActiveTab("education")}
          >
            Education
          </button>

          <button
            className={activeTab === "projects" ? "active" : ""}
            onClick={() => setActiveTab("projects")}
          >
            Projects
          </button>

          <button
            className={activeTab === "resume" ? "active" : ""}
            onClick={() => setActiveTab("resume")}
          >
            Resume
          </button>
        </nav>

        {/* ================= CONTENT ================= */}
        <div className="content-layout">
          <div className="content-main">
            {/* ================= OVERVIEW ================= */}
            {activeTab === "overview" && (
              <>
                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h3>Candidate Overview</h3>
                      <p>Basic professional information</p>
                    </div>
                  </div>

                  <div className="overview-grid">
                    <div className="info-item">
                      <span>Applied For</span>
                      <strong>{candidate.jobTitle}</strong>
                    </div>

                    <div className="info-item">
                      <span>Application ID</span>
                      <strong>{candidate.id}</strong>
                    </div>

                    <div className="info-item">
                      <span>Applied Date</span>
                      <strong>{candidate.appliedDate}</strong>
                    </div>

                    <div className="info-item">
                      <span>Availability</span>
                      <strong>{candidate.availability}</strong>
                    </div>

                    <div className="info-item">
                      <span>Expected Salary</span>
                      <strong>{candidate.expectedSalary}</strong>
                    </div>

                    <div className="info-item">
                      <span>Notice Period</span>
                      <strong>{candidate.noticePeriod}</strong>
                    </div>
                  </div>
                </section>

                {/* AI ANALYSIS */}
                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h3>AI Screening Analysis</h3>
                      <p>Automated comparison with job requirements</p>
                    </div>

                    <div className="verified-label">
                      <ShieldCheck size={16} />
                      AI Verified
                    </div>
                  </div>

                  <div className="analysis-grid">
                    <div className="analysis-item">
                      <div className="analysis-top">
                        <span>Technical Match</span>
                        <strong>
                          {candidate.aiAnalysis.technicalMatch}%
                        </strong>
                      </div>

                      <div className="analysis-track">
                        <div
                          style={{
                            width: `${candidate.aiAnalysis.technicalMatch}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="analysis-item">
                      <div className="analysis-top">
                        <span>Experience Match</span>
                        <strong>
                          {candidate.aiAnalysis.experienceMatch}%
                        </strong>
                      </div>

                      <div className="analysis-track">
                        <div
                          style={{
                            width: `${candidate.aiAnalysis.experienceMatch}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="analysis-item">
                      <div className="analysis-top">
                        <span>Education Match</span>
                        <strong>
                          {candidate.aiAnalysis.educationMatch}%
                        </strong>
                      </div>

                      <div className="analysis-track">
                        <div
                          style={{
                            width: `${candidate.aiAnalysis.educationMatch}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="analysis-item">
                      <div className="analysis-top">
                        <span>Skill Match</span>
                        <strong>
                          {candidate.aiAnalysis.skillMatch}%
                        </strong>
                      </div>

                      <div className="analysis-track">
                        <div
                          style={{
                            width: `${candidate.aiAnalysis.skillMatch}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* SKILLS */}
                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h3>Technical Skills</h3>
                      <p>Skills extracted from candidate profile</p>
                    </div>
                  </div>

                  <div className="skill-search">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder="Search skills..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="skill-groups">
                    <div>
                      <div className="skill-title">
                        <span>Matched Skills</span>
                        <small>{candidate.matchedSkills.length} skills</small>
                      </div>

                      <div className="skills-list">
                        {filteredSkills.map((skill) => {
                          const matched = candidate.matchedSkills.includes(
                            skill
                          );

                          return (
                            <span
                              key={skill}
                              className={`skill-tag ${
                                matched ? "matched" : ""
                              }`}
                            >
                              {matched && <CheckCircle2 size={13} />}
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="missing-skills">
                      <div className="skill-title">
                        <span>Missing / Recommended Skills</span>
                        <small>{candidate.missingSkills.length}</small>
                      </div>

                      <div className="skills-list">
                        {candidate.missingSkills.map((skill) => (
                          <span className="skill-tag missing" key={skill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* COVER LETTER */}
                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h3>Cover Letter</h3>
                      <p>Candidate's application message</p>
                    </div>
                  </div>

                  <div className="cover-letter">
                    <FileText size={20} />
                    <p>{candidate.coverLetter}</p>
                  </div>
                </section>
              </>
            )}

            {/* ================= EXPERIENCE ================= */}
            {activeTab === "experience" && (
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Professional Experience</h3>
                    <p>Candidate's work history</p>
                  </div>
                </div>

                <div className="timeline">
                  {candidate.experienceDetails.map((item, index) => (
                    <div className="timeline-item" key={index}>
                      <div className="timeline-icon">
                        <BriefcaseBusiness size={18} />
                      </div>

                      <div className="timeline-content">
                        <div className="timeline-header">
                          <div>
                            <h4>{item.role}</h4>
                            <strong>{item.company}</strong>
                          </div>

                          <span>{item.duration}</span>
                        </div>

                        <div className="timeline-location">
                          <MapPin size={14} />
                          {item.location}
                        </div>

                        <p>{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ================= EDUCATION ================= */}
            {activeTab === "education" && (
              <>
                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h3>Education</h3>
                      <p>Academic qualifications</p>
                    </div>
                  </div>

                  <div className="education-list">
                    {candidate.educationDetails.map((item, index) => (
                      <div className="education-item" key={index}>
                        <div className="education-icon">
                          <GraduationCap size={21} />
                        </div>

                        <div className="education-info">
                          <h4>{item.degree}</h4>
                          <p>{item.institution}</p>

                          <div className="education-meta">
                            <span>{item.year}</span>
                            <span>{item.score}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h3>Certifications</h3>
                      <p>Professional certifications</p>
                    </div>
                  </div>

                  <div className="certification-list">
                    {candidate.certifications.map((certificate) => (
                      <div className="certificate-item" key={certificate}>
                        <Award size={18} />
                        <span>{certificate}</span>
                        <CheckCircle2 size={17} />
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* ================= PROJECTS ================= */}
            {activeTab === "projects" && (
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Projects</h3>
                    <p>Candidate's project portfolio</p>
                  </div>
                </div>

                <div className="project-list">
                  {candidate.projects.map((project, index) => (
                    <article className="project-card" key={index}>
                      <div className="project-icon">
                        <BriefcaseBusiness size={20} />
                      </div>

                      <div className="project-content">
                        <h4>{project.name}</h4>

                        <span className="technology">
                          {project.technology}
                        </span>

                        <p>{project.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ================= RESUME ================= */}
            {activeTab === "resume" && (
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Resume</h3>
                    <p>Uploaded candidate resume</p>
                  </div>

                  <button
                    className="small-black-button"
                    onClick={handleDownloadResume}
                  >
                    <Download size={15} />
                    Download
                  </button>
                </div>

                <div className="resume-preview">
                  <div className="resume-icon">
                    <FileText size={30} />
                  </div>

                  <div className="resume-details">
                    <h4>{candidate.resume.fileName}</h4>
                    <p>
                      {candidate.resume.fileSize} • Uploaded{" "}
                      {candidate.resume.uploaded}
                    </p>
                  </div>

                  <button
                    className="outline-button"
                    onClick={handleDownloadResume}
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>

                <div className="resume-placeholder">
                  <FileText size={40} />
                  <h4>Resume Preview</h4>
                  <p>
                    PDF preview will be displayed here when connected to the
                    backend file storage.
                  </p>
                </div>
              </section>
            )}
          </div>

          {/* ================= SIDEBAR ================= */}
          <aside className="content-sidebar">
            {/* APPLICATION STATUS */}
            <section className="side-card">
              <div className="side-heading">
                <h3>Application Status</h3>
                <Clock3 size={18} />
              </div>

              <div className="current-status">
                <span className="side-label">Current Status</span>

                <div className="status-large">
                  <span className={`status-dot ${status
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}></span>

                  {status}
                </div>
              </div>

              <div className="status-actions">
                <button
                  onClick={() => handleStatusChange("Shortlisted")}
                  className="side-action"
                >
                  <CheckCircle2 size={16} />
                  Shortlist
                </button>

                <button
                  onClick={() => handleStatusChange("Rejected")}
                  className="side-action danger"
                >
                  <XCircle size={16} />
                  Reject
                </button>
              </div>
            </section>

            {/* JOB INFORMATION */}
            <section className="side-card">
              <div className="side-heading">
                <h3>Job Information</h3>
                <BriefcaseBusiness size={18} />
              </div>

              <div className="job-info">
                <span>Position</span>
                <strong>{candidate.jobTitle}</strong>

                <span>Job ID</span>
                <strong>{candidate.jobId}</strong>

                <span>Applied</span>
                <strong>{candidate.appliedDate}</strong>
              </div>

              <button
                className="view-job-button"
                onClick={() => navigate("/recruiter/jobs")}
              >
                View Job
                <ChevronRight size={16} />
              </button>
            </section>

            {/* QUICK ACTIONS */}
            <section className="side-card">
              <div className="side-heading">
                <h3>Quick Actions</h3>
                <Zap size={18} />
              </div>

              <div className="quick-actions">
                <button onClick={() => setShowMessageModal(true)}>
                  <MessageSquare size={17} />
                  Send Message
                </button>

                <button onClick={handleDownloadResume}>
                  <Download size={17} />
                  Download Resume
                </button>

                <button
                  onClick={() => handleStatusChange("Interview Scheduled")}
                >
                  <CalendarDays size={17} />
                  Schedule Interview
                </button>

                <button
                  onClick={() => alert("Candidate comparison feature coming soon.")}
                >
                  <Star size={17} />
                  Add to Comparison
                </button>
              </div>
            </section>

            {/* CANDIDATE SUMMARY */}
            <section className="side-card">
              <div className="side-heading">
                <h3>Candidate Summary</h3>
                <UserRound size={18} />
              </div>

              <div className="summary-list">
                <div>
                  <span>Experience</span>
                  <strong>{candidate.experience}</strong>
                </div>

                <div>
                  <span>Education</span>
                  <strong>{candidate.education}</strong>
                </div>

                <div>
                  <span>Expected Salary</span>
                  <strong>{candidate.expectedSalary}</strong>
                </div>

                <div>
                  <span>Availability</span>
                  <strong>{candidate.availability}</strong>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* ================= STATUS MODAL ================= */}
      {showStatusModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowStatusModal(false)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3>Update Application Status</h3>
                <p>Choose the candidate's current application stage.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowStatusModal(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="status-options">
              {[
                "New",
                "Under Review",
                "Shortlisted",
                "Interview Scheduled",
                "Hired",
                "Rejected",
              ].map((item) => (
                <button
                  key={item}
                  className={`status-option ${
                    status === item ? "selected" : ""
                  }`}
                  onClick={() => handleStatusChange(item)}
                >
                  <span>{item}</span>

                  {status === item && (
                    <CheckCircle2 size={18} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= MESSAGE MODAL ================= */}
      {showMessageModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowMessageModal(false)}
        >
          <div
            className="modal-card message-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3>Message Candidate</h3>
                <p>
                  Send a message to {candidate.name}.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowMessageModal(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="message-recipient">
              <div className="mini-avatar">
                {getInitials(candidate.name)}
              </div>

              <div>
                <strong>{candidate.name}</strong>
                <span>{candidate.email}</span>
              </div>
            </div>

            <div className="form-group">
              <label>Message</label>

              <textarea
                rows="7"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
              ></textarea>

              <small>
                {message.length}/1000 characters
              </small>
            </div>

            <div className="modal-footer">
              <button
                className="outline-button"
                onClick={() => setShowMessageModal(false)}
              >
                Cancel
              </button>

              <button
                className="black-button"
                onClick={handleSendMessage}
              >
                <Send size={16} />
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CSS ================= */}
      <style>{`
        * {
          box-sizing: border-box;
        }

        .candidate-page {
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
        textarea {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        /* HEADER */

        .candidate-header {
          min-height: 82px;
          background: #ffffff;
          border-bottom: 1px solid #e5e5e5;
          padding: 18px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .back-button {
          width: 42px;
          height: 42px;
          border: 1px solid #dedede;
          background: #ffffff;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #111111;
          transition: 0.2s ease;
        }

        .back-button:hover {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #858585;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .breadcrumb span {
          color: #333333;
        }

        .candidate-header h1 {
          font-size: 24px;
          line-height: 1.2;
          margin: 0;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .outline-button,
        .black-button,
        .resume-button,
        .shortlist-button,
        .small-black-button {
          min-height: 40px;
          padding: 0 15px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s ease;
        }

        .outline-button {
          border: 1px solid #d9d9d9;
          background: #ffffff;
          color: #111111;
        }

        .outline-button:hover {
          border-color: #111111;
          background: #f5f5f5;
        }

        .black-button {
          border: 1px solid #111111;
          background: #111111;
          color: #ffffff;
        }

        .black-button:hover {
          background: #2c2c2c;
        }

        /* CONTAINER */

        .candidate-container {
          width: min(1480px, calc(100% - 48px));
          margin: 0 auto;
          padding: 28px 0 60px;
        }

        /* PROFILE */

        .profile-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 15px;
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 20px;
        }

        .profile-main {
          display: flex;
          align-items: center;
          gap: 18px;
          min-width: 0;
        }

        .avatar-large {
          width: 82px;
          height: 82px;
          min-width: 82px;
          border-radius: 50%;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 25px;
          font-weight: 700;
        }

        .profile-info {
          min-width: 0;
        }

        .name-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .name-row h2 {
          font-size: 24px;
          margin: 0;
          letter-spacing: -0.4px;
        }

        .candidate-title {
          color: #555555;
          margin: 6px 0 13px;
          font-size: 14px;
        }

        .status-badge {
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          border: 1px solid #dedede;
          background: #f6f6f6;
          color: #333333;
        }

        .status-shortlisted,
        .status-hired {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .status-rejected {
          background: #eeeeee;
          color: #555555;
        }

        .contact-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 9px 18px;
        }

        .contact-grid span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #666666;
          font-size: 12px;
        }

        .profile-actions {
          display: flex;
          gap: 9px;
          flex-shrink: 0;
        }

        .resume-button {
          background: #ffffff;
          border: 1px solid #d9d9d9;
          color: #111111;
        }

        .resume-button:hover {
          border-color: #111111;
        }

        .shortlist-button {
          background: #111111;
          color: #ffffff;
          border: 1px solid #111111;
        }

        .shortlist-button:hover {
          background: #2a2a2a;
        }

        /* SCORES */

        .score-section {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }

        .score-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 14px;
          padding: 20px;
        }

        .primary-score {
          border-color: #111111;
        }

        .score-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .score-label {
          display: block;
          color: #707070;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .score-card h3 {
          margin: 0;
          font-size: 30px;
          letter-spacing: -1px;
        }

        .score-icon {
          width: 40px;
          height: 40px;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .progress-track,
        .analysis-track {
          width: 100%;
          height: 7px;
          background: #eeeeee;
          border-radius: 999px;
          overflow: hidden;
          margin-top: 17px;
        }

        .progress-fill,
        .analysis-track div {
          height: 100%;
          background: #111111;
          border-radius: inherit;
          transition: width 0.5s ease;
        }

        .score-card p {
          margin: 10px 0 0;
          color: #858585;
          font-size: 11px;
        }

        /* TABS */

        .details-tabs {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 12px;
          display: flex;
          gap: 3px;
          padding: 5px;
          margin-bottom: 20px;
          overflow-x: auto;
        }

        .details-tabs button {
          border: 0;
          background: transparent;
          color: #666666;
          padding: 11px 18px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
        }

        .details-tabs button:hover {
          background: #f4f4f4;
          color: #111111;
        }

        .details-tabs button.active {
          background: #111111;
          color: #ffffff;
        }

        /* CONTENT */

        .content-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 20px;
          align-items: start;
        }

        .content-main {
          min-width: 0;
        }

        .content-card,
        .side-card {
          background: #ffffff;
          border: 1px solid #e3e3e3;
          border-radius: 14px;
          padding: 22px;
          margin-bottom: 18px;
        }

        .card-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .card-heading h3 {
          margin: 0;
          font-size: 17px;
        }

        .card-heading p {
          margin: 5px 0 0;
          color: #858585;
          font-size: 12px;
        }

        .verified-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #dcdcdc;
          border-radius: 999px;
          padding: 6px 10px;
          font-size: 11px;
          font-weight: 600;
        }

        /* OVERVIEW */

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          border: 1px solid #e6e6e6;
          background: #e6e6e6;
          border-radius: 10px;
          overflow: hidden;
        }

        .info-item {
          background: #ffffff;
          padding: 15px;
        }

        .info-item span {
          display: block;
          color: #888888;
          font-size: 11px;
          margin-bottom: 6px;
        }

        .info-item strong {
          display: block;
          font-size: 13px;
          color: #222222;
        }

        /* ANALYSIS */

        .analysis-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 22px 30px;
        }

        .analysis-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .analysis-top span {
          font-size: 12px;
          color: #555555;
        }

        .analysis-top strong {
          font-size: 13px;
        }

        .analysis-track {
          margin-top: 0;
        }

        /* SKILLS */

        .skill-search {
          height: 42px;
          border: 1px solid #dddddd;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 12px;
          margin-bottom: 20px;
          color: #888888;
        }

        .skill-search input {
          width: 100%;
          height: 100%;
          border: 0;
          outline: 0;
          font-size: 13px;
          color: #111111;
        }

        .skill-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .skill-title span {
          font-size: 12px;
          font-weight: 700;
        }

        .skill-title small {
          color: #888888;
          font-size: 10px;
        }

        .skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .skill-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #dddddd;
          padding: 7px 10px;
          border-radius: 7px;
          background: #fafafa;
          color: #444444;
          font-size: 11px;
        }

        .skill-tag.matched {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
        }

        .missing-skills {
          border-top: 1px solid #eeeeee;
          margin-top: 22px;
          padding-top: 20px;
        }

        .skill-tag.missing {
          background: #ffffff;
          border-style: dashed;
        }

        /* COVER LETTER */

        .cover-letter {
          background: #fafafa;
          border: 1px solid #e7e7e7;
          border-radius: 10px;
          padding: 18px;
          display: flex;
          gap: 13px;
        }

        .cover-letter svg {
          flex-shrink: 0;
        }

        .cover-letter p {
          margin: 0;
          color: #555555;
          font-size: 13px;
          line-height: 1.7;
        }

        /* TIMELINE */

        .timeline {
          position: relative;
        }

        .timeline-item {
          display: flex;
          gap: 16px;
          position: relative;
          padding-bottom: 28px;
        }

        .timeline-item:not(:last-child)::after {
          content: "";
          position: absolute;
          left: 19px;
          top: 40px;
          bottom: 0;
          width: 1px;
          background: #dedede;
        }

        .timeline-icon {
          width: 40px;
          height: 40px;
          min-width: 40px;
          border: 1px solid #dcdcdc;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          z-index: 1;
        }

        .timeline-content {
          flex: 1;
        }

        .timeline-header {
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .timeline-header h4 {
          margin: 0 0 5px;
          font-size: 15px;
        }

        .timeline-header strong {
          font-size: 12px;
          color: #666666;
        }

        .timeline-header > span {
          color: #888888;
          font-size: 11px;
          white-space: nowrap;
        }

        .timeline-location {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #888888;
          font-size: 11px;
          margin-top: 9px;
        }

        .timeline-content p {
          margin: 12px 0 0;
          color: #666666;
          font-size: 12px;
          line-height: 1.6;
        }

        /* EDUCATION */

        .education-list {
          display: grid;
          gap: 12px;
        }

        .education-item {
          display: flex;
          gap: 14px;
          border: 1px solid #e6e6e6;
          border-radius: 11px;
          padding: 16px;
        }

        .education-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .education-info h4 {
          margin: 0 0 5px;
          font-size: 14px;
        }

        .education-info p {
          margin: 0;
          color: #666666;
          font-size: 12px;
        }

        .education-meta {
          display: flex;
          gap: 10px;
          margin-top: 10px;
        }

        .education-meta span {
          border: 1px solid #dddddd;
          padding: 5px 8px;
          border-radius: 6px;
          font-size: 10px;
          color: #555555;
        }

        /* CERTIFICATIONS */

        .certification-list {
          display: grid;
          gap: 9px;
        }

        .certificate-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          border: 1px solid #e5e5e5;
          border-radius: 9px;
        }

        .certificate-item span {
          flex: 1;
          font-size: 12px;
        }

        /* PROJECTS */

        .project-list {
          display: grid;
          gap: 13px;
        }

        .project-card {
          display: flex;
          gap: 14px;
          border: 1px solid #e5e5e5;
          border-radius: 11px;
          padding: 16px;
        }

        .project-icon {
          width: 42px;
          height: 42px;
          min-width: 42px;
          background: #111111;
          color: #ffffff;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .project-content h4 {
          margin: 0 0 6px;
          font-size: 14px;
        }

        .project-content p {
          color: #666666;
          font-size: 12px;
          line-height: 1.6;
          margin: 10px 0 0;
        }

        .technology {
          display: inline-block;
          font-size: 10px;
          background: #f1f1f1;
          border-radius: 5px;
          padding: 5px 7px;
          color: #555555;
        }

        /* RESUME */

        .small-black-button {
          min-height: 36px;
          background: #111111;
          color: #ffffff;
          border: 1px solid #111111;
        }

        .resume-preview {
          border: 1px solid #e2e2e2;
          border-radius: 11px;
          padding: 15px;
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .resume-icon {
          width: 48px;
          height: 48px;
          border-radius: 9px;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .resume-details {
          flex: 1;
        }

        .resume-details h4 {
          margin: 0 0 5px;
          font-size: 13px;
        }

        .resume-details p {
          margin: 0;
          color: #888888;
          font-size: 11px;
        }

        .resume-placeholder {
          min-height: 350px;
          margin-top: 18px;
          border: 1px dashed #d4d4d4;
          border-radius: 11px;
          background: #fafafa;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 30px;
          color: #888888;
        }

        .resume-placeholder h4 {
          color: #444444;
          margin: 14px 0 7px;
        }

        .resume-placeholder p {
          max-width: 400px;
          font-size: 12px;
          line-height: 1.6;
          margin: 0;
        }

        /* SIDEBAR */

        .content-sidebar {
          position: sticky;
          top: 20px;
        }

        .side-card {
          padding: 18px;
        }

        .side-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 13px;
          border-bottom: 1px solid #eeeeee;
          margin-bottom: 16px;
        }

        .side-heading h3 {
          margin: 0;
          font-size: 14px;
        }

        .side-heading svg {
          color: #777777;
        }

        .side-label {
          display: block;
          font-size: 10px;
          color: #888888;
          margin-bottom: 6px;
        }

        .status-large {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 700;
          font-size: 14px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #999999;
        }

        .status-dot.shortlisted,
        .status-dot.hired {
          background: #111111;
        }

        .status-dot.rejected {
          background: #777777;
        }

        .status-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 16px;
        }

        .side-action {
          height: 36px;
          border: 1px solid #dcdcdc;
          border-radius: 8px;
          background: #ffffff;
          font-size: 11px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .side-action:hover {
          border-color: #111111;
        }

        .side-action.danger:hover {
          background: #f4f4f4;
        }

        .job-info {
          display: grid;
          grid-template-columns: 1fr;
          gap: 6px;
        }

        .job-info span {
          color: #888888;
          font-size: 10px;
          margin-top: 5px;
        }

        .job-info strong {
          font-size: 12px;
          line-height: 1.4;
        }

        .view-job-button {
          width: 100%;
          margin-top: 15px;
          height: 37px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 8px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
        }

        .view-job-button:hover {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .quick-actions {
          display: grid;
          gap: 7px;
        }

        .quick-actions button {
          border: 1px solid #e2e2e2;
          background: #ffffff;
          min-height: 39px;
          border-radius: 8px;
          padding: 0 11px;
          display: flex;
          align-items: center;
          gap: 9px;
          text-align: left;
          font-size: 11px;
          color: #333333;
        }

        .quick-actions button:hover {
          background: #f5f5f5;
          border-color: #cccccc;
        }

        .summary-list {
          display: grid;
          gap: 13px;
        }

        .summary-list div {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .summary-list span {
          color: #888888;
          font-size: 11px;
        }

        .summary-list strong {
          font-size: 11px;
          text-align: right;
        }

        /* MODALS */

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.48);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal-card {
          width: min(520px, 100%);
          background: #ffffff;
          border-radius: 15px;
          border: 1px solid #dddddd;
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.18);
          overflow: hidden;
        }

        .message-modal {
          width: min(580px, 100%);
        }

        .modal-header {
          padding: 20px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 17px;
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
          background: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-close:hover {
          background: #111111;
          color: #ffffff;
        }

        .status-options {
          padding: 18px;
          display: grid;
          gap: 8px;
        }

        .status-option {
          min-height: 46px;
          border: 1px solid #dddddd;
          background: #ffffff;
          border-radius: 9px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          font-weight: 600;
          color: #333333;
        }

        .status-option:hover,
        .status-option.selected {
          border-color: #111111;
          background: #f5f5f5;
        }

        .message-recipient {
          margin: 18px 20px 0;
          padding: 13px;
          border: 1px solid #e5e5e5;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .mini-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #111111;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
        }

        .message-recipient strong {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .message-recipient span {
          display: block;
          color: #888888;
          font-size: 10px;
        }

        .form-group {
          padding: 20px;
        }

        .form-group label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .form-group textarea {
          width: 100%;
          resize: vertical;
          min-height: 140px;
          border: 1px solid #dddddd;
          border-radius: 9px;
          padding: 12px;
          outline: none;
          font-size: 12px;
          line-height: 1.5;
        }

        .form-group textarea:focus {
          border-color: #111111;
        }

        .form-group small {
          display: block;
          text-align: right;
          color: #999999;
          margin-top: 5px;
          font-size: 10px;
        }

        .modal-footer {
          padding: 15px 20px 20px;
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        /* RESPONSIVE */

        @media (max-width: 1150px) {
          .content-layout {
            grid-template-columns: 1fr;
          }

          .content-sidebar {
            position: static;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 18px;
          }

          .content-sidebar .side-card {
            margin-bottom: 0;
          }
        }

        @media (max-width: 850px) {
          .candidate-header {
            padding: 16px 20px;
            align-items: flex-start;
          }

          .header-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .profile-card {
            flex-direction: column;
            align-items: stretch;
          }

          .profile-actions {
            width: 100%;
          }

          .profile-actions button {
            flex: 1;
          }

          .score-section {
            grid-template-columns: 1fr;
          }

          .overview-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .content-sidebar {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .candidate-container {
            width: min(100% - 24px, 1480px);
            padding-top: 18px;
          }

          .candidate-header {
            flex-direction: column;
            padding: 15px 12px;
          }

          .header-left {
            width: 100%;
          }

          .header-actions {
            width: 100%;
            flex-direction: row;
          }

          .header-actions button {
            flex: 1;
          }

          .candidate-header h1 {
            font-size: 19px;
          }

          .breadcrumb {
            font-size: 10px;
          }

          .profile-card,
          .content-card,
          .side-card,
          .score-card {
            padding: 16px;
          }

          .profile-main {
            align-items: flex-start;
          }

          .avatar-large {
            width: 60px;
            height: 60px;
            min-width: 60px;
            font-size: 18px;
          }

          .name-row h2 {
            font-size: 19px;
          }

          .profile-actions {
            flex-direction: column;
          }

          .contact-grid {
            flex-direction: column;
            gap: 7px;
          }

          .overview-grid,
          .analysis-grid {
            grid-template-columns: 1fr;
          }

          .details-tabs {
            border-radius: 9px;
          }

          .details-tabs button {
            padding: 10px 13px;
            font-size: 11px;
          }

          .timeline-header {
            flex-direction: column;
            gap: 6px;
          }

          .resume-preview {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .resume-preview .outline-button {
            width: 100%;
          }

          .modal-overlay {
            padding: 10px;
          }
        }

        @media (max-width: 420px) {
          .header-actions {
            flex-direction: column;
          }

          .header-actions button {
            width: 100%;
          }

          .name-row {
            align-items: flex-start;
            flex-direction: column;
            gap: 7px;
          }

          .score-card h3 {
            font-size: 26px;
          }

          .status-actions {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default CandidateDetails;