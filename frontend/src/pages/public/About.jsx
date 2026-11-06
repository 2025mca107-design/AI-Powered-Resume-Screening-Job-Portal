import React from "react";
import {
  BrainCircuit,
  FileText,
  SearchCheck,
  Users,
  Target,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  BriefcaseBusiness,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

function About() {
  return (
    <div className="about-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .about-page {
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

        /* ==============================
           HERO
        ============================== */

        .about-hero {
          background: #111111;
          color: #ffffff;
          padding: 95px 7%;
        }

        .about-hero-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 70px;
          align-items: center;
        }

        .about-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 12px;
          border: 1px solid #3b3b3b;
          border-radius: 30px;
          color: #dddddd;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          margin-bottom: 22px;
        }

        .about-label-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #ffffff;
        }

        .about-hero h1 {
          margin: 0 0 22px;
          font-size: clamp(42px, 5vw, 68px);
          line-height: 1.05;
          letter-spacing: -2.5px;
          font-weight: 800;
        }

        .about-hero h1 span {
          color: #aaaaaa;
        }

        .about-hero-description {
          max-width: 650px;
          color: #c9c9c9;
          font-size: 16px;
          line-height: 1.85;
          margin: 0 0 32px;
        }

        .about-hero-buttons {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .about-primary-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 19px;
          background: #ffffff;
          color: #111111;
          text-decoration: none;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 700;
          transition: 0.2s ease;
        }

        .about-primary-button:hover {
          background: #e9e9e9;
        }

        .about-secondary-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 19px;
          background: transparent;
          color: #ffffff;
          text-decoration: none;
          border: 1px solid #555555;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 700;
          transition: 0.2s ease;
        }

        .about-secondary-button:hover {
          border-color: #ffffff;
        }

        .about-hero-card {
          background: #1b1b1b;
          border: 1px solid #333333;
          border-radius: 16px;
          padding: 30px;
        }

        .about-hero-icon {
          width: 54px;
          height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: #111111;
          border-radius: 12px;
          margin-bottom: 25px;
        }

        .about-hero-card h3 {
          margin: 0 0 10px;
          font-size: 21px;
        }

        .about-hero-card p {
          margin: 0;
          color: #bdbdbd;
          line-height: 1.7;
          font-size: 14px;
        }

        .about-mini-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 25px;
        }

        .about-mini-stat {
          padding: 18px;
          border: 1px solid #343434;
          border-radius: 10px;
        }

        .about-mini-stat strong {
          display: block;
          font-size: 23px;
          margin-bottom: 4px;
        }

        .about-mini-stat span {
          color: #999999;
          font-size: 12px;
        }

        /* ==============================
           COMMON SECTION
        ============================== */

        .about-section {
          padding: 90px 7%;
        }

        .about-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .about-section-header {
          max-width: 700px;
          margin-bottom: 50px;
        }

        .about-section-label {
          display: inline-block;
          color: #666666;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .about-section-title {
          margin: 0 0 15px;
          font-size: clamp(31px, 4vw, 46px);
          line-height: 1.12;
          letter-spacing: -1.4px;
        }

        .about-section-text {
          margin: 0;
          color: #666666;
          font-size: 15px;
          line-height: 1.8;
        }

        /* ==============================
           MISSION
        ============================== */

        .about-mission {
          background: #f7f7f7;
        }

        .about-mission-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
        }

        .about-mission-content h2 {
          margin: 0 0 20px;
          font-size: 39px;
          line-height: 1.15;
          letter-spacing: -1.2px;
        }

        .about-mission-content p {
          margin: 0 0 17px;
          color: #606060;
          font-size: 15px;
          line-height: 1.85;
        }

        .about-check-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 28px;
        }

        .about-check-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          font-weight: 600;
          color: #333333;
        }

        .about-check-icon {
          width: 24px;
          height: 24px;
          border: 1px solid #d0d0d0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
        }

        .about-mission-card {
          background: #111111;
          color: #ffffff;
          padding: 38px;
          border-radius: 16px;
        }

        .about-mission-card-icon {
          width: 55px;
          height: 55px;
          background: #ffffff;
          color: #111111;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 25px;
        }

        .about-mission-card h3 {
          margin: 0 0 13px;
          font-size: 23px;
        }

        .about-mission-card p {
          color: #c2c2c2;
          font-size: 14px;
          line-height: 1.8;
          margin: 0;
        }

        /* ==============================
           HOW IT WORKS
        ============================== */

        .about-process-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .about-process-card {
          border: 1px solid #e1e1e1;
          border-radius: 13px;
          padding: 28px;
          background: #ffffff;
          transition: 0.2s ease;
        }

        .about-process-card:hover {
          border-color: #bdbdbd;
          transform: translateY(-3px);
        }

        .about-process-number {
          font-size: 12px;
          font-weight: 800;
          color: #999999;
          margin-bottom: 22px;
        }

        .about-process-icon {
          width: 47px;
          height: 47px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #dddddd;
          border-radius: 10px;
          margin-bottom: 20px;
        }

        .about-process-card h3 {
          margin: 0 0 10px;
          font-size: 18px;
        }

        .about-process-card p {
          margin: 0;
          color: #707070;
          font-size: 13px;
          line-height: 1.75;
        }

        /* ==============================
           FEATURES
        ============================== */

        .about-feature-section {
          background: #f7f7f7;
        }

        .about-features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .about-feature-card {
          background: #ffffff;
          border: 1px solid #e1e1e1;
          border-radius: 12px;
          padding: 27px;
        }

        .about-feature-icon {
          width: 46px;
          height: 46px;
          border: 1px solid #dddddd;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .about-feature-card h3 {
          margin: 0 0 9px;
          font-size: 17px;
        }

        .about-feature-card p {
          margin: 0;
          color: #707070;
          font-size: 13px;
          line-height: 1.7;
        }

        /* ==============================
           USERS
        ============================== */

        .about-users-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .about-user-card {
          border: 1px solid #dddddd;
          border-radius: 14px;
          padding: 35px;
        }

        .about-user-card.dark {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .about-user-icon {
          width: 52px;
          height: 52px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f3f3f3;
          margin-bottom: 23px;
        }

        .about-user-card.dark .about-user-icon {
          background: #ffffff;
          color: #111111;
        }

        .about-user-card h3 {
          margin: 0 0 11px;
          font-size: 22px;
        }

        .about-user-card p {
          margin: 0;
          color: #6b6b6b;
          font-size: 14px;
          line-height: 1.8;
        }

        .about-user-card.dark p {
          color: #c3c3c3;
        }

        /* ==============================
           CTA
        ============================== */

        .about-cta {
          padding: 80px 7%;
          background: #111111;
          color: #ffffff;
        }

        .about-cta-container {
          max-width: 950px;
          margin: 0 auto;
          text-align: center;
        }

        .about-cta-icon {
          width: 58px;
          height: 58px;
          background: #ffffff;
          color: #111111;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 23px;
        }

        .about-cta h2 {
          margin: 0 0 15px;
          font-size: clamp(31px, 4vw, 47px);
          letter-spacing: -1.5px;
        }

        .about-cta p {
          max-width: 650px;
          margin: 0 auto 28px;
          color: #c4c4c4;
          font-size: 15px;
          line-height: 1.8;
        }

        .about-cta-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 22px;
          background: #ffffff;
          color: #111111;
          border-radius: 7px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        .about-cta-button:hover {
          background: #e7e7e7;
        }

        /* ==============================
           RESPONSIVE
        ============================== */

        @media (max-width: 950px) {
          .about-hero-container,
          .about-mission-grid {
            grid-template-columns: 1fr;
          }

          .about-hero {
            padding: 70px 6%;
          }

          .about-process-grid,
          .about-features-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 700px) {
          .about-section {
            padding: 65px 6%;
          }

          .about-process-grid,
          .about-features-grid,
          .about-users-grid {
            grid-template-columns: 1fr;
          }

          .about-hero h1 {
            letter-spacing: -1.5px;
          }

          .about-mission-content h2 {
            font-size: 31px;
          }

          .about-mini-stats {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 480px) {
          .about-hero {
            padding: 55px 20px;
          }

          .about-section {
            padding: 55px 20px;
          }

          .about-cta {
            padding: 60px 20px;
          }

          .about-hero-buttons {
            flex-direction: column;
          }

          .about-primary-button,
          .about-secondary-button {
            justify-content: center;
          }

          .about-hero-card,
          .about-mission-card,
          .about-user-card {
            padding: 25px;
          }
        }
      `}</style>

      {/* =================================================
          HERO SECTION
      ================================================= */}

      <section className="about-hero">
        <div className="about-hero-container">

          <div>
            <div className="about-label">
              <span className="about-label-dot"></span>
              About Our Platform
            </div>

            <h1>
              Smarter hiring.
              <br />
              <span>Better opportunities.</span>
            </h1>

            <p className="about-hero-description">
              AI Resume Screening & Job Portal is designed
              to connect job seekers and recruiters through
              a structured, intelligent and efficient
              recruitment platform.
            </p>

            <div className="about-hero-buttons">
              <Link
                to="/register"
                className="about-primary-button"
              >
                Get Started
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/jobs"
                className="about-secondary-button"
              >
                Explore Jobs
              </Link>
            </div>
          </div>

          <div className="about-hero-card">

            <div className="about-hero-icon">
              <BrainCircuit size={27} />
            </div>

            <h3>
              AI-Powered Recruitment
            </h3>

            <p>
              The platform helps organize resumes,
              job requirements, candidate profiles and
              applications to support a more structured
              recruitment workflow.
            </p>

            <div className="about-mini-stats">

              <div className="about-mini-stat">
                <strong>AI</strong>
                <span>
                  Resume Screening
                </span>
              </div>

              <div className="about-mini-stat">
                <strong>24/7</strong>
                <span>
                  Job Access
                </span>
              </div>

              <div className="about-mini-stat">
                <strong>1</strong>
                <span>
                  Unified Platform
                </span>
              </div>

              <div className="about-mini-stat">
                <strong>2</strong>
                <span>
                  User Roles
                </span>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* =================================================
          MISSION SECTION
      ================================================= */}

      <section className="about-section about-mission">
        <div className="about-container">

          <div className="about-mission-grid">

            <div className="about-mission-content">

              <span className="about-section-label">
                Our Mission
              </span>

              <h2>
                Making recruitment more organized and accessible.
              </h2>

              <p>
                Traditional recruitment processes can involve
                large numbers of resumes, job applications and
                candidate profiles. Our platform provides a
                centralized environment to manage these
                activities.
              </p>

              <p>
                Job seekers can manage their profiles and
                applications, while recruiters can manage job
                postings and review candidates using structured
                screening information.
              </p>

              <div className="about-check-list">

                <div className="about-check-item">
                  <span className="about-check-icon">
                    <CheckCircle2 size={14} />
                  </span>
                  Centralized job and candidate management
                </div>

                <div className="about-check-item">
                  <span className="about-check-icon">
                    <CheckCircle2 size={14} />
                  </span>
                  Resume and profile management
                </div>

                <div className="about-check-item">
                  <span className="about-check-icon">
                    <CheckCircle2 size={14} />
                  </span>
                  AI-assisted screening and matching
                </div>

                <div className="about-check-item">
                  <span className="about-check-icon">
                    <CheckCircle2 size={14} />
                  </span>
                  Application tracking
                </div>

              </div>

            </div>

            <div className="about-mission-card">

              <div className="about-mission-card-icon">
                <Target size={27} />
              </div>

              <h3>
                Our Objective
              </h3>

              <p>
                To provide a single digital platform where
                job seekers can discover suitable opportunities
                and recruiters can manage their hiring workflow
                using structured candidate and job information.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* =================================================
          HOW IT WORKS
      ================================================= */}

      <section className="about-section">

        <div className="about-container">

          <div className="about-section-header">

            <span className="about-section-label">
              How It Works
            </span>

            <h2 className="about-section-title">
              A simple recruitment workflow
            </h2>

            <p className="about-section-text">
              The platform brings together job seekers,
              recruiters, resumes and job requirements
              into a connected workflow.
            </p>

          </div>

          <div className="about-process-grid">

            <div className="about-process-card">

              <div className="about-process-number">
                01
              </div>

              <div className="about-process-icon">
                <Users size={22} />
              </div>

              <h3>
                Create Profile
              </h3>

              <p>
                Users can create an account and maintain
                their professional information and profile.
              </p>

            </div>

            <div className="about-process-card">

              <div className="about-process-number">
                02
              </div>

              <div className="about-process-icon">
                <FileText size={22} />
              </div>

              <h3>
                Add Resume
              </h3>

              <p>
                Job seekers can manage their resume and
                provide information about their skills,
                education and experience.
              </p>

            </div>

            <div className="about-process-card">

              <div className="about-process-number">
                03
              </div>

              <div className="about-process-icon">
                <SearchCheck size={22} />
              </div>

              <h3>
                Find Opportunities
              </h3>

              <p>
                Users can browse available jobs and
                identify opportunities based on their
                professional profile.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          FEATURES
      ================================================= */}

      <section className="about-section about-feature-section">

        <div className="about-container">

          <div className="about-section-header">

            <span className="about-section-label">
              Platform Capabilities
            </span>

            <h2 className="about-section-title">
              Designed for modern recruitment
            </h2>

            <p className="about-section-text">
              The system provides features for both sides
              of the recruitment process.
            </p>

          </div>

          <div className="about-features-grid">

            <div className="about-feature-card">
              <div className="about-feature-icon">
                <BrainCircuit size={21} />
              </div>

              <h3>
                AI Screening
              </h3>

              <p>
                Analyze resume information against job
                requirements to support candidate screening.
              </p>
            </div>

            <div className="about-feature-card">
              <div className="about-feature-icon">
                <BriefcaseBusiness size={21} />
              </div>

              <h3>
                Job Management
              </h3>

              <p>
                Recruiters can create and manage job
                postings from a centralized platform.
              </p>
            </div>

            <div className="about-feature-card">
              <div className="about-feature-icon">
                <FileText size={21} />
              </div>

              <h3>
                Resume Management
              </h3>

              <p>
                Job seekers can upload and manage their
                professional resume information.
              </p>
            </div>

            <div className="about-feature-card">
              <div className="about-feature-icon">
                <BarChart3 size={21} />
              </div>

              <h3>
                Candidate Insights
              </h3>

              <p>
                Structured screening information can help
                recruiters review candidate profiles.
              </p>
            </div>

            <div className="about-feature-card">
              <div className="about-feature-icon">
                <Target size={21} />
              </div>

              <h3>
                Job Matching
              </h3>

              <p>
                Candidate skills and job requirements can
                be compared to identify relevant opportunities.
              </p>
            </div>

            <div className="about-feature-card">
              <div className="about-feature-icon">
                <ShieldCheck size={21} />
              </div>

              <h3>
                Secure Access
              </h3>

              <p>
                Authentication and role-based access help
                separate job seeker and recruiter workflows.
              </p>
            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          USER TYPES
      ================================================= */}

      <section className="about-section">

        <div className="about-container">

          <div className="about-section-header">

            <span className="about-section-label">
              Who Can Use It
            </span>

            <h2 className="about-section-title">
              One platform, different workflows
            </h2>

          </div>

          <div className="about-users-grid">

            <div className="about-user-card">

              <div className="about-user-icon">
                <Users size={23} />
              </div>

              <h3>
                Job Seekers
              </h3>

              <p>
                Create a professional profile, manage
                resumes, search for jobs, view recommended
                opportunities and track applications.
              </p>

            </div>

            <div className="about-user-card dark">

              <div className="about-user-icon">
                <BriefcaseBusiness size={23} />
              </div>

              <h3>
                Recruiters
              </h3>

              <p>
                Manage company information, post jobs,
                review applicants and use screening
                information to organize candidate review.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          CTA
      ================================================= */}

      <section className="about-cta">

        <div className="about-cta-container">

          <div className="about-cta-icon">
            <Sparkles size={27} />
          </div>

          <h2>
            Ready to get started?
          </h2>

          <p>
            Create your account and explore the AI Resume
            Screening & Job Portal.
          </p>

          <Link
            to="/register"
            className="about-cta-button"
          >
            Create Account
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

    </div>
  );
}

export default About;