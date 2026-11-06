// File: frontend/src/components/PlaceholderPage.jsx

import React, { useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Compass,
  FileSearch,
  Home,
  LayoutDashboard,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

/* ==========================================================
   PLACEHOLDER PAGE
   Professional black-and-white responsive design
   Single-file component with inline CSS
========================================================== */

const PAGE_CONTENT = {
  "/about": {
    eyebrow: "ABOUT NEXAHIRE",
    title: "A smarter way to build your career.",
    description:
      "NexaHire connects job seekers with opportunities and helps recruiters discover talent through a streamlined hiring experience.",
    icon: BriefcaseBusiness,
    features: [
      "Discover relevant career opportunities",
      "Organize applications in one place",
      "Help recruiters manage their hiring workflow",
    ],
    primaryLabel: "Explore Jobs",
    primaryPath: "/jobs",
    secondaryLabel: "Go to Home",
    secondaryPath: "/",
  },

  "/contact": {
    eyebrow: "CONTACT US",
    title: "We're here to help.",
    description:
      "Have a question about your account, applications, or hiring workflow? Our contact page is being prepared.",
    icon: CircleHelp,
    features: [
      "Get help with your account",
      "Find guidance for job applications",
      "Learn more about recruiter features",
    ],
    primaryLabel: "Explore Jobs",
    primaryPath: "/jobs",
    secondaryLabel: "Go to Home",
    secondaryPath: "/",
  },

  "/help": {
    eyebrow: "HELP CENTER",
    title: "Find the guidance you need.",
    description:
      "We're preparing resources to help you use the job portal, manage your profile, and navigate the recruitment process.",
    icon: CircleHelp,
    features: [
      "Account and profile guidance",
      "Resume and application assistance",
      "Recruiter dashboard support",
    ],
    primaryLabel: "Explore Jobs",
    primaryPath: "/jobs",
    secondaryLabel: "Go to Home",
    secondaryPath: "/",
  },

  "/privacy": {
    eyebrow: "PRIVACY",
    title: "Your information matters.",
    description:
      "This page is reserved for the portal's privacy policy and information about how personal data is handled.",
    icon: ShieldCheck,
    features: [
      "Personal information handling",
      "Account and profile data",
      "Resume and application information",
    ],
    primaryLabel: "Go to Home",
    primaryPath: "/",
    secondaryLabel: "Contact Us",
    secondaryPath: "/contact",
  },

  "/terms": {
    eyebrow: "TERMS OF SERVICE",
    title: "Clear expectations. Better experiences.",
    description:
      "The terms governing use of this job portal will be published here when they are ready.",
    icon: FileSearch,
    features: [
      "Account responsibilities",
      "Appropriate platform usage",
      "Service terms and conditions",
    ],
    primaryLabel: "Go to Home",
    primaryPath: "/",
    secondaryLabel: "Contact Us",
    secondaryPath: "/contact",
  },
};

const DEFAULT_CONTENT = {
  eyebrow: "COMING SOON",
  title: "Something useful is on the way.",
  description:
    "We're working on this page to make your job search and recruitment experience smoother. Check back soon for updates.",
  icon: Sparkles,
  features: [
    "A cleaner and easier experience",
    "Useful tools for your career journey",
    "More features coming soon",
  ],
  primaryLabel: "Go to Home",
  primaryPath: "/",
  secondaryLabel: "Explore Jobs",
  secondaryPath: "/jobs",
};

const CSS = `
  .placeholder-page,
  .placeholder-page * {
    box-sizing: border-box;
  }

  .placeholder-page {
    --pp-black: #111111;
    --pp-text: #242424;
    --pp-muted: #707070;
    --pp-border: #e6e6e6;
    --pp-surface: #f7f7f7;
    min-height: calc(100vh - 76px);
    padding: 64px 24px 76px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    color: var(--pp-text);
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI",
      Roboto, Helvetica, Arial, sans-serif;
  }

  .placeholder-page__container {
    width: 100%;
    max-width: 1080px;
    margin: 0 auto;
  }

  .placeholder-page__breadcrumbs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 9px;
    margin-bottom: 36px;
    color: var(--pp-muted);
    font-size: 12px;
    font-weight: 600;
  }

  .placeholder-page__breadcrumb-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #5c5c5c;
    text-decoration: none;
    transition: color 160ms ease;
  }

  .placeholder-page__breadcrumb-link:hover {
    color: var(--pp-black);
  }

  .placeholder-page__breadcrumb-current {
    color: var(--pp-black);
    overflow-wrap: anywhere;
  }

  .placeholder-page__layout {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
    align-items: center;
    gap: 70px;
  }

  .placeholder-page__content {
    min-width: 0;
  }

  .placeholder-page__eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    margin: 0 0 22px;
    color: #555555;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.8px;
    text-transform: uppercase;
  }

  .placeholder-page__eyebrow::before {
    content: "";
    width: 25px;
    height: 2px;
    background: var(--pp-black);
    border-radius: 2px;
  }

  .placeholder-page__title {
    max-width: 650px;
    margin: 0;
    color: var(--pp-black);
    font-size: clamp(36px, 5vw, 61px);
    line-height: 1.08;
    letter-spacing: -2.5px;
    font-weight: 800;
    overflow-wrap: anywhere;
  }

  .placeholder-page__description {
    max-width: 560px;
    margin: 23px 0 0;
    color: var(--pp-muted);
    font-size: 15px;
    line-height: 1.9;
  }

  .placeholder-page__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-top: 31px;
  }

  .placeholder-page__button {
    min-height: 47px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 0 18px;
    border: 1px solid var(--pp-black);
    border-radius: 9px;
    font: inherit;
    font-size: 13px;
    font-weight: 750;
    text-decoration: none;
    cursor: pointer;
    transition: background 160ms ease, color 160ms ease,
      border-color 160ms ease, transform 160ms ease;
  }

  .placeholder-page__button:active {
    transform: scale(0.98);
  }

  .placeholder-page__button--primary {
    background: var(--pp-black);
    color: #ffffff;
  }

  .placeholder-page__button--primary:hover {
    background: #333333;
    border-color: #333333;
  }

  .placeholder-page__button--secondary {
    background: #ffffff;
    color: var(--pp-black);
  }

  .placeholder-page__button--secondary:hover {
    background: #f3f3f3;
  }

  .placeholder-page__button:focus-visible,
  .placeholder-page__breadcrumb-link:focus-visible,
  .placeholder-page__back:focus-visible {
    outline: 3px solid #777777;
    outline-offset: 3px;
  }

  .placeholder-page__features {
    display: flex;
    flex-direction: column;
    gap: 13px;
    padding: 0;
    margin: 31px 0 0;
    list-style: none;
  }

  .placeholder-page__feature {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    color: #4e4e4e;
    font-size: 13px;
    line-height: 1.6;
  }

  .placeholder-page__feature-icon {
    flex-shrink: 0;
    margin-top: 1px;
    color: var(--pp-black);
  }

  .placeholder-page__visual {
    position: relative;
    min-height: 370px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 30px;
    border: 1px solid var(--pp-border);
    border-radius: 24px;
    background:
      radial-gradient(circle at 50% 45%, #ffffff 0%, #f5f5f5 72%);
    overflow: hidden;
  }

  .placeholder-page__visual::before,
  .placeholder-page__visual::after {
    position: absolute;
    content: "";
    width: 180px;
    height: 180px;
    border: 1px solid #e5e5e5;
    border-radius: 50%;
    pointer-events: none;
  }

  .placeholder-page__visual::before {
    top: -88px;
    right: -68px;
  }

  .placeholder-page__visual::after {
    bottom: -110px;
    left: -65px;
  }

  .placeholder-page__visual-inner {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 330px;
  }

  .placeholder-page__icon-box {
    width: 76px;
    height: 76px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 24px;
    border: 1px solid #dcdcdc;
    border-radius: 22px;
    background: #ffffff;
    color: var(--pp-black);
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.05);
  }

  .placeholder-page__visual-title {
    margin: 0;
    color: var(--pp-black);
    font-size: 21px;
    line-height: 1.4;
    font-weight: 800;
    text-align: center;
    letter-spacing: -0.5px;
  }

  .placeholder-page__visual-description {
    max-width: 270px;
    margin: 9px auto 24px;
    color: var(--pp-muted);
    font-size: 12px;
    line-height: 1.8;
    text-align: center;
  }

  .placeholder-page__status {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 15px;
    border: 1px solid var(--pp-border);
    border-radius: 12px;
    background: #ffffff;
  }

  .placeholder-page__status-icon {
    width: 38px;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 10px;
    background: #f0f0f0;
    color: var(--pp-black);
  }

  .placeholder-page__status-copy {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .placeholder-page__status-title {
    color: var(--pp-black);
    font-size: 12px;
    font-weight: 800;
  }

  .placeholder-page__status-description {
    color: var(--pp-muted);
    font-size: 11px;
    line-height: 1.5;
  }

  .placeholder-page__bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    flex-wrap: wrap;
    padding-top: 23px;
    margin-top: 55px;
    border-top: 1px solid var(--pp-border);
  }

  .placeholder-page__bottom-note {
    margin: 0;
    color: var(--pp-muted);
    font-size: 11px;
    line-height: 1.7;
  }

  .placeholder-page__back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 0;
    border: 0;
    background: transparent;
    color: var(--pp-black);
    font: inherit;
    font-size: 12px;
    font-weight: 750;
    cursor: pointer;
  }

  .placeholder-page__back:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  @media (max-width: 850px) {
    .placeholder-page {
      min-height: calc(100vh - 70px);
      padding: 44px 22px 54px;
    }

    .placeholder-page__layout {
      grid-template-columns: 1fr;
      gap: 42px;
    }

    .placeholder-page__visual {
      min-height: 320px;
    }

    .placeholder-page__title {
      max-width: 700px;
    }

    .placeholder-page__bottom {
      margin-top: 40px;
    }
  }

  @media (max-width: 480px) {
    .placeholder-page {
      padding: 30px 16px 38px;
    }

    .placeholder-page__breadcrumbs {
      margin-bottom: 27px;
      font-size: 11px;
    }

    .placeholder-page__layout {
      gap: 34px;
    }

    .placeholder-page__eyebrow {
      margin-bottom: 17px;
      font-size: 10px;
      letter-spacing: 1.4px;
    }

    .placeholder-page__title {
      font-size: clamp(34px, 10vw, 45px);
      letter-spacing: -1.6px;
    }

    .placeholder-page__description {
      margin-top: 17px;
      font-size: 14px;
      line-height: 1.8;
    }

    .placeholder-page__actions {
      flex-direction: column;
      align-items: stretch;
      margin-top: 24px;
    }

    .placeholder-page__button {
      width: 100%;
    }

    .placeholder-page__features {
      margin-top: 25px;
    }

    .placeholder-page__visual {
      min-height: 290px;
      padding: 23px;
      border-radius: 18px;
    }

    .placeholder-page__icon-box {
      width: 66px;
      height: 66px;
      margin-bottom: 19px;
      border-radius: 18px;
    }

    .placeholder-page__visual-title {
      font-size: 19px;
    }

    .placeholder-page__bottom {
      align-items: flex-start;
      flex-direction: column;
      gap: 10px;
      margin-top: 32px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .placeholder-page *,
    .placeholder-page *::before,
    .placeholder-page *::after {
      scroll-behavior: auto !important;
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }
`;

export default function PlaceholderPage({
  title,
  description,
  eyebrow,
  features,
  primaryLabel,
  primaryPath,
  secondaryLabel,
  secondaryPath,
  icon: CustomIcon,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname.replace(/\/+$/, "") || "/";

  const content = useMemo(() => {
    const defaults = PAGE_CONTENT[currentPath] || DEFAULT_CONTENT;

    return {
      ...defaults,
      title: title || defaults.title,
      description: description || defaults.description,
      eyebrow: eyebrow || defaults.eyebrow,
      features:
        Array.isArray(features) && features.length > 0
          ? features
          : defaults.features,
      primaryLabel: primaryLabel || defaults.primaryLabel,
      primaryPath: primaryPath || defaults.primaryPath,
      secondaryLabel: secondaryLabel || defaults.secondaryLabel,
      secondaryPath: secondaryPath || defaults.secondaryPath,
      icon: CustomIcon || defaults.icon,
    };
  }, [
    currentPath,
    title,
    description,
    eyebrow,
    features,
    primaryLabel,
    primaryPath,
    secondaryLabel,
    secondaryPath,
    CustomIcon,
  ]);

  const PageIcon = content.icon || Sparkles;

  const currentPageName = content.eyebrow
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());

  function goBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  }

  return (
    <>
      <style>{CSS}</style>

      <main className="placeholder-page">
        <div className="placeholder-page__container">
          {/* Breadcrumb navigation */}
          <nav
            className="placeholder-page__breadcrumbs"
            aria-label="Breadcrumb"
          >
            <Link
              to="/"
              className="placeholder-page__breadcrumb-link"
            >
              <Home size={14} aria-hidden="true" />
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <span
              className="placeholder-page__breadcrumb-current"
              aria-current="page"
            >
              {currentPageName}
            </span>
          </nav>

          <section className="placeholder-page__layout">
            {/* Main page content */}
            <div className="placeholder-page__content">
              <p className="placeholder-page__eyebrow">
                {content.eyebrow}
              </p>

              <h1 className="placeholder-page__title">
                {content.title}
              </h1>

              <p className="placeholder-page__description">
                {content.description}
              </p>

              <div className="placeholder-page__actions">
                <Link
                  to={content.primaryPath}
                  className="placeholder-page__button placeholder-page__button--primary"
                >
                  {content.primaryLabel}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>

                <Link
                  to={content.secondaryPath}
                  className="placeholder-page__button placeholder-page__button--secondary"
                >
                  {content.secondaryLabel}
                </Link>
              </div>

              <ul className="placeholder-page__features">
                {content.features.map((feature, index) => (
                  <li
                    key={`${feature}-${index}`}
                    className="placeholder-page__feature"
                  >
                    <CheckCircle2
                      className="placeholder-page__feature-icon"
                      size={17}
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Supporting visual panel */}
            <aside
              className="placeholder-page__visual"
              aria-label="Page information"
            >
              <div className="placeholder-page__visual-inner">
                <div className="placeholder-page__icon-box">
                  <PageIcon size={34} strokeWidth={1.7} />
                </div>

                <h2 className="placeholder-page__visual-title">
                  Your next opportunity starts here.
                </h2>

                <p className="placeholder-page__visual-description">
                  Discover tools and resources designed to support
                  your career and recruitment journey.
                </p>

                <div className="placeholder-page__status">
                  <div className="placeholder-page__status-icon">
                    <Clock3 size={19} aria-hidden="true" />
                  </div>

                  <div className="placeholder-page__status-copy">
                    <span className="placeholder-page__status-title">
                      Page in preparation
                    </span>
                    <span className="placeholder-page__status-description">
                      More information will be available here soon.
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </section>

          {/* Footer actions */}
          <footer className="placeholder-page__bottom">
            <p className="placeholder-page__bottom-note">
              <Compass
                size={13}
                style={{
                  display: "inline",
                  verticalAlign: "-2px",
                  marginRight: "5px",
                }}
                aria-hidden="true"
              />
              NexaHire — Connecting people with opportunities.
            </p>

            <button
              type="button"
              className="placeholder-page__back"
              onClick={goBack}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Go back
            </button>
          </footer>
        </div>
      </main>
    </>
  );
}
