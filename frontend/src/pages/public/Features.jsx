import React from "react";
import { Link } from "react-router-dom";
import {
  BrainCircuit,
  FileText,
  Search,
  BriefcaseBusiness,
  Users,
  BarChart3,
  ShieldCheck,
  UserRound,
  Send,
  Target,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Building2,
  ClipboardCheck,
  Zap,
} from "lucide-react";

function Features() {
  return (
    <div className="features-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .features-page {
          width: 100%;
          min-height: 100vh;
          background: #ffffff;
          color: #111111;
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Arial,
            sans-serif;
        }

        /* ==========================================
           HERO
        ========================================== */

        .features-hero {
          background: #111111;
          color: #ffffff;
          padding: 95px 7%;
        }

        .features-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .features-hero-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 70px;
          align-items: center;
        }

        .features-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 13px;
          border: 1px solid #3c3c3c;
          border-radius: 30px;
          color: #d0d0d0;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          margin-bottom: 22px;
        }

        .features-label-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #ffffff;
        }

        .features-hero h1 {
          margin: 0 0 22px;
          font-size: clamp(42px, 5vw, 67px);
          line-height: 1.05;
          letter-spacing: -2.5px;
          font-weight: 800;
        }

        .features-hero h1 span {
          color: #999999;
        }

        .features-hero-description {
          max-width: 650px;
          color: #c4c4c4;
          font-size: 16px;
          line-height: 1.85;
          margin: 0 0 30px;
        }

        .features-hero-buttons {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .features-primary-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 20px;
          background: #ffffff;
          color: #111111;
          text-decoration: none;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 700;
          transition: 0.2s ease;
        }

        .features-primary-button:hover {
          background: #e8e8e8;
        }

        .features-secondary-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 20px;
          background: transparent;
          color: #ffffff;
          border: 1px solid #4a4a4a;
          border-radius: 7px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          transition: 0.2s ease;
        }

        .features-secondary-button:hover {
          border-color: #ffffff;
        }

        /* HERO CARD */

        .features-hero-card {
          background: #1b1b1b;
          border: 1px solid #343434;
          border-radius: 16px;
          padding: 30px;
        }

        .features-hero-icon {
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: #111111;
          border-radius: 12px;
          margin-bottom: 23px;
        }

        .features-hero-card h3 {
          margin: 0 0 10px;
          font-size: 21px;
        }

        .features-hero-card p {
          margin: 0;
          color: #bdbdbd;
          font-size: 14px;
          line-height: 1.75;
        }

        .features-hero-list {
          margin-top: 25px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .features-hero-list-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 0;
          border-bottom: 1px solid #303030;
          color: #d2d2d2;
          font-size: 13px;
        }

        .features-hero-list-item:last-child {
          border-bottom: none;
        }

        /* ==========================================
           COMMON SECTION
        ========================================== */

        .features-section {
          padding: 90px 7%;
        }

        .features-section-gray {
          background: #f7f7f7;
        }

        .features-section-header {
          max-width: 720px;
          margin-bottom: 50px;
        }

        .features-section-label {
          display: inline-block;
          color: #666666;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .features-section-title {
          margin: 0 0 15px;
          font-size: clamp(32px, 4vw, 46px);
          line-height: 1.12;
          letter-spacing: -1.5px;
        }

        .features-section-description {
          margin: 0;
          color: #666666;
          font-size: 15px;
          line-height: 1.8;
        }

        /* ==========================================
           MAIN FEATURES
        ========================================== */

        .features-main-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .features-main-card {
          background: #ffffff;
          border: 1px solid #dfdfdf;
          border-radius: 13px;
          padding: 28px;
          transition: 0.2s ease;
        }

        .features-main-card:hover {
          transform: translateY(-4px);
          border-color: #bcbcbc;
        }

        .features-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #dddddd;
          border-radius: 10px;
          margin-bottom: 21px;
        }

        .features-main-card h3 {
          margin: 0 0 10px;
          font-size: 18px;
        }

        .features-main-card p {
          margin: 0;
          color: #6b6b6b;
          font-size: 13px;
          line-height: 1.75;
        }

        /* ==========================================
           AI SECTION
        ========================================== */

        .features-ai-section {
          background: #111111;
          color: #ffffff;
        }

        .features-ai-grid {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 65px;
          align-items: center;
        }

        .features-ai-content .features-section-label {
          color: #999999;
        }

        .features-ai-content h2 {
          margin: 0 0 18px;
          font-size: clamp(32px, 4vw, 46px);
          line-height: 1.12;
          letter-spacing: -1.4px;
        }

        .features-ai-content p {
          margin: 0 0 25px;
          color: #bdbdbd;
          font-size: 14px;
          line-height: 1.85;
        }

        .features-ai-list {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .features-ai-list-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: #d6d6d6;
          font-size: 13px;
          line-height: 1.6;
        }

        .features-ai-check {
          flex-shrink: 0;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #ffffff;
          color: #111111;
          margin-top: 1px;
        }

        .features-ai-card {
          background: #1b1b1b;
          border: 1px solid #343434;
          border-radius: 16px;
          padding: 30px;
        }

        .features-ai-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .features-ai-card-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .features-ai-card-title-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: #111111;
          border-radius: 9px;
        }

        .features-ai-card-title h3 {
          margin: 0;
          font-size: 16px;
        }

        .features-ai-status {
          padding: 6px 9px;
          border: 1px solid #414141;
          border-radius: 20px;
          color: #bbbbbb;
          font-size: 10px;
          font-weight: 700;
        }

        .features-ai-score {
          border: 1px solid #383838;
          border-radius: 11px;
          padding: 20px;
          margin-bottom: 13px;
        }

        .features-ai-score-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 11px;
        }

        .features-ai-score-top span:first-child {
          color: #c6c6c6;
          font-size: 12px;
        }

        .features-ai-score-value {
          font-size: 17px;
          font-weight: 800;
        }

        .features-progress {
          height: 7px;
          background: #373737;
          border-radius: 20px;
          overflow: hidden;
        }

        .features-progress-inner {
          height: 100%;
          background: #ffffff;
          border-radius: 20px;
          width: 92%;
        }

        .features-ai-keywords {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 18px;
        }

        .features-ai-keyword {
          padding: 7px 10px;
          border: 1px solid #414141;
          border-radius: 5px;
          color: #c7c7c7;
          font-size: 11px;
        }

        /* ==========================================
           JOB SEEKER / RECRUITER
        ========================================== */

        .features-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .features-role-card {
          border: 1px solid #dddddd;
          border-radius: 14px;
          padding: 35px;
          background: #ffffff;
        }

        .features-role-card.dark {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .features-role-icon {
          width: 54px;
          height: 54px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f2f2f2;
          margin-bottom: 23px;
        }

        .features-role-card.dark .features-role-icon {
          background: #ffffff;
          color: #111111;
        }

        .features-role-card h3 {
          margin: 0 0 12px;
          font-size: 22px;
        }

        .features-role-card > p {
          margin: 0 0 22px;
          color: #6c6c6c;
          font-size: 14px;
          line-height: 1.8;
        }

        .features-role-card.dark > p {
          color: #c0c0c0;
        }

        .features-role-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .features-role-list-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #333333;
          font-size: 13px;
          font-weight: 600;
        }

        .features-role-card.dark .features-role-list-item {
          color: #dddddd;
        }

        .features-role-list-item svg {
          flex-shrink: 0;
        }

        /* ==========================================
           WORKFLOW
        ========================================== */

        .features-workflow {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
        }

        .features-workflow-card {
          position: relative;
          border: 1px solid #dfdfdf;
          border-radius: 12px;
          padding: 25px;
          background: #ffffff;
        }

        .features-workflow-number {
          color: #a0a0a0;
          font-size: 11px;
          font-weight: 800;
          margin-bottom: 20px;
        }

        .features-workflow-icon {
          width: 44px;
          height: 44px;
          border: 1px solid #dddddd;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 18px;
        }

        .features-workflow-card h3 {
          margin: 0 0 9px;
          font-size: 16px;
        }

        .features-workflow-card p {
          margin: 0;
          color: #707070;
          font-size: 12px;
          line-height: 1.7;
        }

        /* ==========================================
           SECURITY
        ========================================== */

        .features-security-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .features-security-card {
          background: #ffffff;
          border: 1px solid #dfdfdf;
          border-radius: 12px;
          padding: 27px;
        }

        .features-security-card h3 {
          margin: 18px 0 9px;
          font-size: 17px;
        }

        .features-security-card p {
          margin: 0;
          color: #6e6e6e;
          font-size: 13px;
          line-height: 1.7;
        }

        /* ==========================================
           CTA
        ========================================== */

        .features-cta {
          background: #111111;
          color: #ffffff;
          padding: 80px 7%;
        }

        .features-cta-content {
          max-width: 850px;
          margin: 0 auto;
          text-align: center;
        }

        .features-cta-icon {
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: #111111;
          border-radius: 13px;
          margin: 0 auto 23px;
        }

        .features-cta h2 {
          margin: 0 0 15px;
          font-size: clamp(31px, 4vw, 47px);
          letter-spacing: -1.5px;
        }

        .features-cta p {
          max-width: 650px;
          margin: 0 auto 28px;
          color: #c2c2c2;
          font-size: 15px;
          line-height: 1.8;
        }

        .features-cta-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 22px;
          background: #ffffff;
          color: #111111;
          text-decoration: none;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 800;
        }

        .features-cta-button:hover {
          background: #e8e8e8;
        }

        /* ==========================================
           RESPONSIVE
        ========================================== */

        @media (max-width: 1000px) {
          .features-hero-grid,
          .features-ai-grid {
            grid-template-columns: 1fr;
          }

          .features-main-grid,
          .features-security-grid {
            grid-template-columns: 1fr 1fr;
          }

          .features-workflow {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 720px) {
          .features-hero {
            padding: 65px 6%;
          }

          .features-section {
            padding: 65px 6%;
          }

          .features-main-grid,
          .features-security-grid,
          .features-role-grid,
          .features-workflow {
            grid-template-columns: 1fr;
          }

          .features-hero h1 {
            letter-spacing: -1.5px;
          }

          .features-ai-grid {
            gap: 40px;
          }

          .features-role-card {
            padding: 28px;
          }
        }

        @media (max-width: 480px) {
          .features-hero {
            padding: 55px 20px;
          }

          .features-section {
            padding: 55px 20px;
          }

          .features-cta {
            padding: 60px 20px;
          }

          .features-hero-buttons {
            flex-direction: column;
          }

          .features-primary-button,
          .features-secondary-button {
            justify-content: center;
          }

          .features-hero-card,
          .features-ai-card {
            padding: 23px;
          }
        }
      `}</style>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="features-hero">
        <div className="features-container">
          <div className="features-hero-grid">

            <div>
              <div className="features-label">
                <span className="features-label-dot"></span>
                Platform Features
              </div>

              <h1>
                Powerful tools for
                <br />
                <span>smarter recruitment.</span>
              </h1>

              <p className="features-hero-description">
                Explore the features of our AI Resume Screening
                & Job Portal designed to connect job seekers,
                recruiters, resumes, jobs and applications in
                one organized platform.
              </p>

              <div className="features-hero-buttons">
                <Link
                  to="/register"
                  className="features-primary-button"
                >
                  Get Started
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/jobs"
                  className="features-secondary-button"
                >
                  Browse Jobs
                </Link>
              </div>
            </div>

            <div className="features-hero-card">

              <div className="features-hero-icon">
                <Sparkles size={27} />
              </div>

              <h3>
                Everything in one platform
              </h3>

              <p>
                Manage recruitment activities through
                dedicated features for job seekers and
                recruiters.
              </p>

              <div className="features-hero-list">

                <div className="features-hero-list-item">
                  <CheckCircle2 size={17} />
                  Resume Management
                </div>

                <div className="features-hero-list-item">
                  <CheckCircle2 size={17} />
                  AI Resume Screening
                </div>

                <div className="features-hero-list-item">
                  <CheckCircle2 size={17} />
                  Job Search & Matching
                </div>

                <div className="features-hero-list-item">
                  <CheckCircle2 size={17} />
                  Application Tracking
                </div>

                <div className="features-hero-list-item">
                  <CheckCircle2 size={17} />
                  Recruiter Job Management
                </div>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN FEATURES
      ===================================================== */}

      <section className="features-section">
        <div className="features-container">

          <div className="features-section-header">
            <span className="features-section-label">
              Core Features
            </span>

            <h2 className="features-section-title">
              Everything you need for the recruitment journey
            </h2>

            <p className="features-section-description">
              The platform provides structured features for
              managing profiles, resumes, jobs, applications
              and AI-assisted screening.
            </p>
          </div>

          <div className="features-main-grid">

            <div className="features-main-card">
              <div className="features-icon">
                <BrainCircuit size={22} />
              </div>

              <h3>
                AI Resume Screening
              </h3>

              <p>
                Analyze resume information against job
                requirements and organize screening data
                for recruiter review.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <Search size={22} />
              </div>

              <h3>
                Smart Job Search
              </h3>

              <p>
                Search available opportunities using job,
                location, type and experience-related filters.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <FileText size={22} />
              </div>

              <h3>
                Resume Management
              </h3>

              <p>
                Manage professional resume information,
                skills, education, experience and uploaded
                resume documents.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <BriefcaseBusiness size={22} />
              </div>

              <h3>
                Job Posting
              </h3>

              <p>
                Recruiters can create and manage job
                opportunities with requirements and
                descriptions.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <Send size={22} />
              </div>

              <h3>
                Applications
              </h3>

              <p>
                Job seekers can apply for opportunities
                and track their application information
                from the platform.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <BarChart3 size={22} />
              </div>

              <h3>
                Dashboard Analytics
              </h3>

              <p>
                Dashboard information provides an organized
                view of jobs, applications, resumes and
                recruitment activities.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <Users size={22} />
              </div>

              <h3>
                Candidate Management
              </h3>

              <p>
                Recruiters can review candidate information
                and organize applicants through their
                recruitment workflow.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <Target size={22} />
              </div>

              <h3>
                Job Matching
              </h3>

              <p>
                Compare candidate skills and job requirements
                to support relevant job and candidate matching.
              </p>
            </div>

            <div className="features-main-card">
              <div className="features-icon">
                <Building2 size={22} />
              </div>

              <h3>
                Company Management
              </h3>

              <p>
                Recruiters can maintain company information
                associated with their job postings and
                recruitment activities.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* =====================================================
          AI SCREENING
      ===================================================== */}

      <section className="features-section features-ai-section">
        <div className="features-container">

          <div className="features-ai-grid">

            <div className="features-ai-content">

              <span className="features-section-label">
                Artificial Intelligence
              </span>

              <h2>
                AI-assisted resume screening
              </h2>

              <p>
                The AI screening feature is designed to
                compare resume information with job
                requirements and provide structured
                screening information for recruiters.
              </p>

              <div className="features-ai-list">

                <div className="features-ai-list-item">
                  <span className="features-ai-check">
                    <CheckCircle2 size={13} />
                  </span>

                  Resume information analysis
                </div>

                <div className="features-ai-list-item">
                  <span className="features-ai-check">
                    <CheckCircle2 size={13} />
                  </span>

                  Skills and job requirement comparison
                </div>

                <div className="features-ai-list-item">
                  <span className="features-ai-check">
                    <CheckCircle2 size={13} />
                  </span>

                  Candidate screening information
                </div>

                <div className="features-ai-list-item">
                  <span className="features-ai-check">
                    <CheckCircle2 size={13} />
                  </span>

                  AI-assisted matching information
                </div>

              </div>

            </div>

            <div className="features-ai-card">

              <div className="features-ai-card-header">

                <div className="features-ai-card-title">

                  <div className="features-ai-card-title-icon">
                    <BrainCircuit size={21} />
                  </div>

                  <h3>
                    Resume Analysis
                  </h3>

                </div>

                <span className="features-ai-status">
                  AI SCREENING
                </span>

              </div>

              <div className="features-ai-score">

                <div className="features-ai-score-top">
                  <span>
                    Resume / Job Match
                  </span>

                  <span className="features-ai-score-value">
                    92%
                  </span>
                </div>

                <div className="features-progress">
                  <div className="features-progress-inner"></div>
                </div>

              </div>

              <div className="features-ai-score">

                <div className="features-ai-score-top">
                  <span>
                    Required Skills
                  </span>

                  <span className="features-ai-score-value">
                    8 / 9
                  </span>
                </div>

                <div className="features-ai-keywords">

                  <span className="features-ai-keyword">
                    React
                  </span>

                  <span className="features-ai-keyword">
                    Python
                  </span>

                  <span className="features-ai-keyword">
                    Django
                  </span>

                  <span className="features-ai-keyword">
                    MongoDB
                  </span>

                  <span className="features-ai-keyword">
                    REST API
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* =====================================================
          ROLE BASED FEATURES
      ===================================================== */}

      <section className="features-section">
        <div className="features-container">

          <div className="features-section-header">

            <span className="features-section-label">
              For Every User
            </span>

            <h2 className="features-section-title">
              Features designed around your role
            </h2>

            <p className="features-section-description">
              Job seekers and recruiters have separate
              workflows while using the same connected
              recruitment platform.
            </p>

          </div>

          <div className="features-role-grid">

            {/* JOB SEEKER */}

            <div className="features-role-card">

              <div className="features-role-icon">
                <UserRound size={24} />
              </div>

              <h3>
                For Job Seekers
              </h3>

              <p>
                Build your professional profile, manage your
                resume and discover relevant opportunities.
              </p>

              <div className="features-role-list">

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Profile Management
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Resume Upload
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Job Search
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Recommended Jobs
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Job Applications
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Application Tracking
                </div>

              </div>

            </div>

            {/* RECRUITER */}

            <div className="features-role-card dark">

              <div className="features-role-icon">
                <BriefcaseBusiness size={24} />
              </div>

              <h3>
                For Recruiters
              </h3>

              <p>
                Manage job postings, review candidates and
                organize the recruitment process.
              </p>

              <div className="features-role-list">

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Company Profile
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Post Jobs
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Manage Jobs
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  View Applicants
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  AI Screening
                </div>

                <div className="features-role-list-item">
                  <CheckCircle2 size={16} />
                  Candidate Management
                </div>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* =====================================================
          WORKFLOW
      ===================================================== */}

      <section className="features-section features-section-gray">
        <div className="features-container">

          <div className="features-section-header">

            <span className="features-section-label">
              Recruitment Workflow
            </span>

            <h2 className="features-section-title">
              From profile to application
            </h2>

            <p className="features-section-description">
              A connected workflow helps users move through
              the major stages of recruitment.
            </p>

          </div>

          <div className="features-workflow">

            <div className="features-workflow-card">

              <div className="features-workflow-number">
                STEP 01
              </div>

              <div className="features-workflow-icon">
                <UserRound size={20} />
              </div>

              <h3>
                Create Profile
              </h3>

              <p>
                Register and maintain professional information.
              </p>

            </div>

            <div className="features-workflow-card">

              <div className="features-workflow-number">
                STEP 02
              </div>

              <div className="features-workflow-icon">
                <FileText size={20} />
              </div>

              <h3>
                Add Resume
              </h3>

              <p>
                Upload and manage resume information.
              </p>

            </div>

            <div className="features-workflow-card">

              <div className="features-workflow-number">
                STEP 03
              </div>

              <div className="features-workflow-icon">
                <Search size={20} />
              </div>

              <h3>
                Find Jobs
              </h3>

              <p>
                Search opportunities based on requirements.
              </p>

            </div>

            <div className="features-workflow-card">

              <div className="features-workflow-number">
                STEP 04
              </div>

              <div className="features-workflow-icon">
                <Send size={20} />
              </div>

              <h3>
                Apply
              </h3>

              <p>
                Submit applications and track their status.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* =====================================================
          SECURITY
      ===================================================== */}

      <section className="features-section">

        <div className="features-container">

          <div className="features-section-header">

            <span className="features-section-label">
              Platform Access
            </span>

            <h2 className="features-section-title">
              Structured and secure access
            </h2>

            <p className="features-section-description">
              The platform separates user workflows using
              authentication and role-based access.
            </p>

          </div>

          <div className="features-security-grid">

            <div className="features-security-card">

              <div className="features-icon">
                <ShieldCheck size={22} />
              </div>

              <h3>
                Authentication
              </h3>

              <p>
                User accounts provide authenticated access
                to platform functionality.
              </p>

            </div>

            <div className="features-security-card">

              <div className="features-icon">
                <Users size={22} />
              </div>

              <h3>
                Role-Based Access
              </h3>

              <p>
                Job seeker and recruiter workflows are
                separated according to user roles.
              </p>

            </div>

            <div className="features-security-card">

              <div className="features-icon">
                <ClipboardCheck size={22} />
              </div>

              <h3>
                Organized Records
              </h3>

              <p>
                Jobs, resumes, applications and screening
                information can be managed through structured
                platform workflows.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          FINAL CTA
      ===================================================== */}

      <section className="features-cta">

        <div className="features-cta-content">

          <div className="features-cta-icon">
            <Zap size={27} />
          </div>

          <h2>
            Start your recruitment journey
          </h2>

          <p>
            Create an account to explore jobs, manage
            resumes and use the recruitment features
            available on the platform.
          </p>

          <Link
            to="/register"
            className="features-cta-button"
          >
            Create Account
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

    </div>
  );
}

export default Features;