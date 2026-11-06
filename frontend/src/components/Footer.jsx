// ============================================================
// File: src/components/Footer.jsx
// AI-Powered Resume Screening & Job Portal
// Professional Responsive Black & White Footer
// ============================================================

import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
  Github,
  Linkedin,
  Instagram,
  Send,
  ArrowUp,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const Footer = ({
  companyName = "NexaHire",
  email = "support@nexahire.example",
  phone = "",
  address = "",
  showNewsletter = true,
}) => {
  const currentYear = new Date().getFullYear();

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState({
    type: "",
    message: "",
  });

  const footerGroups = [
    {
      title: "For Job Seekers",
      links: [
        { label: "Find Jobs", to: "/jobs" },
        { label: "Recommended Jobs", to: "/job-seeker/recommended-jobs" },
        { label: "Saved Jobs", to: "/job-seeker/saved-jobs" },
        { label: "My Applications", to: "/job-seeker/applications" },
        { label: "Upload Resume", to: "/job-seeker/resume" },
      ],
    },
    {
      title: "For Recruiters",
      links: [
        { label: "Recruiter Dashboard", to: "/recruiter/dashboard" },
        { label: "Manage Jobs", to: "/recruiter/jobs" },
        { label: "Find Candidates", to: "/recruiter/candidates" },
        { label: "AI Shortlisting", to: "/recruiter/ai-shortlisting" },
      ],
    },
    {
      title: "Quick Links",
      links: [
        { label: "Home", to: "/" },
        { label: "About Us", to: "/about" },
        { label: "Contact", to: "/contact" },
        { label: "Login", to: "/login" },
        { label: "Register", to: "/register" },
      ],
    },
  ];

  const socialLinks = [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/",
      icon: Linkedin,
    },
    {
      label: "GitHub",
      href: "https://github.com/",
      icon: Github,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/",
      icon: Instagram,
    },
  ];

  const handleNewsletterSubmit = (event) => {
    event.preventDefault();

    const emailValue = newsletterEmail.trim();

    if (!emailValue) {
      setNewsletterStatus({
        type: "error",
        message: "Please enter your email address.",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailPattern.test(emailValue)) {
      setNewsletterStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    // Connect this handler to your backend newsletter API
    // before treating the visitor as subscribed.
    setNewsletterStatus({
      type: "success",
      message: "Your email is valid. Newsletter API integration is required to subscribe.",
    });
  };

  const handleBackToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <footer className="nh-footer">
      <style>{`
        .nh-footer {
          --nh-black: #111111;
          --nh-white: #ffffff;
          --nh-muted: #a5a5a5;
          --nh-line: #303030;
          background: var(--nh-black);
          color: var(--nh-white);
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
          width: 100%;
          margin-top: auto;
        }

        .nh-footer *,
        .nh-footer *::before,
        .nh-footer *::after {
          box-sizing: border-box;
        }

        .nh-footer a {
          color: inherit;
          text-decoration: none;
        }

        .nh-footer__container {
          width: min(100% - 48px, 1240px);
          margin-inline: auto;
        }

        .nh-footer__main {
          display: grid;
          grid-template-columns: minmax(240px, 1.35fr) 2fr;
          gap: 64px;
          padding-block: 64px 52px;
        }

        .nh-footer__brand {
          max-width: 360px;
        }

        .nh-footer__logo {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          font-size: 23px;
          font-weight: 800;
          letter-spacing: -0.8px;
        }

        .nh-footer__logo-icon {
          display: grid;
          width: 44px;
          height: 44px;
          place-items: center;
          background: var(--nh-white);
          color: var(--nh-black);
          border-radius: 12px;
        }

        .nh-footer__description {
          margin: 0 0 22px;
          color: #b9b9b9;
          font-size: 14px;
          line-height: 1.9;
        }

        .nh-footer__contact {
          display: grid;
          gap: 13px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .nh-footer__contact li {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: #c6c6c6;
          font-size: 13px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .nh-footer__contact svg {
          flex: 0 0 auto;
          margin-top: 2px;
          color: var(--nh-white);
        }

        .nh-footer__contact a:hover {
          color: var(--nh-white);
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .nh-footer__groups {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 28px;
        }

        .nh-footer__heading {
          margin: 0 0 22px;
          font-size: 14px;
          font-weight: 750;
          letter-spacing: 0.1px;
        }

        .nh-footer__links {
          display: grid;
          gap: 15px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .nh-footer__link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--nh-muted) !important;
          font-size: 13px;
          line-height: 1.6;
          transition: color 160ms ease;
        }

        .nh-footer__link:hover,
        .nh-footer__link:focus-visible {
          color: var(--nh-white) !important;
          outline: none;
        }

        .nh-footer__link-arrow {
          opacity: 0;
          transform: translateX(-4px);
          transition: opacity 160ms ease, transform 160ms ease;
        }

        .nh-footer__link:hover .nh-footer__link-arrow,
        .nh-footer__link:focus-visible .nh-footer__link-arrow {
          opacity: 1;
          transform: translateX(0);
        }

        .nh-footer__newsletter {
          border-top: 1px solid var(--nh-line);
          border-bottom: 1px solid var(--nh-line);
          padding-block: 30px;
        }

        .nh-footer__newsletter-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
        }

        .nh-footer__newsletter-copy {
          max-width: 440px;
        }

        .nh-footer__newsletter-copy h3 {
          margin: 0 0 8px;
          font-size: 18px;
          font-weight: 750;
        }

        .nh-footer__newsletter-copy p {
          margin: 0;
          color: var(--nh-muted);
          font-size: 13px;
          line-height: 1.7;
        }

        .nh-footer__form {
          display: flex;
          gap: 8px;
          width: min(100%, 450px);
        }

        .nh-footer__input {
          min-width: 0;
          flex: 1;
          height: 46px;
          padding: 0 14px;
          border: 1px solid #484848;
          border-radius: 8px;
          background: #1d1d1d;
          color: var(--nh-white);
          font: inherit;
          font-size: 13px;
          outline: none;
          transition: border-color 160ms ease;
        }

        .nh-footer__input::placeholder {
          color: #929292;
        }

        .nh-footer__input:focus {
          border-color: var(--nh-white);
          box-shadow: 0 0 0 2px rgba(255, 255, 255, .12);
        }

        .nh-footer__submit {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 46px;
          padding: 0 17px;
          border: 1px solid var(--nh-white);
          border-radius: 8px;
          background: var(--nh-white);
          color: var(--nh-black);
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          transition: background 160ms ease, color 160ms ease;
        }

        .nh-footer__submit:hover {
          background: transparent;
          color: var(--nh-white);
        }

        .nh-footer__feedback {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          margin: 12px 0 0;
          font-size: 12px;
          line-height: 1.6;
        }

        .nh-footer__feedback svg {
          flex: 0 0 auto;
          margin-top: 1px;
        }

        .nh-footer__feedback--error {
          color: #ffb4b4;
        }

        .nh-footer__feedback--success {
          color: #d4d4d4;
        }

        .nh-footer__bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding-block: 24px;
        }

        .nh-footer__copyright {
          margin: 0;
          color: var(--nh-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .nh-footer__socials {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .nh-footer__social {
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border: 1px solid #414141;
          border-radius: 9px;
          color: #d1d1d1 !important;
          transition: background 160ms ease, color 160ms ease,
            border-color 160ms ease;
        }

        .nh-footer__social:hover,
        .nh-footer__social:focus-visible {
          border-color: var(--nh-white);
          background: var(--nh-white);
          color: var(--nh-black) !important;
          outline: none;
        }

        .nh-footer__bottom-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .nh-footer__legal {
          color: var(--nh-muted) !important;
          font-size: 12px;
          transition: color 160ms ease;
        }

        .nh-footer__legal:hover {
          color: var(--nh-white) !important;
        }

        .nh-footer__top {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 0;
          background: transparent;
          color: #d1d1d1;
          font: inherit;
          font-size: 12px;
          cursor: pointer;
        }

        .nh-footer__top:hover {
          color: var(--nh-white);
        }

        @media (max-width: 900px) {
          .nh-footer__main {
            grid-template-columns: 1fr;
            gap: 42px;
            padding-block: 48px;
          }

          .nh-footer__brand {
            max-width: 520px;
          }

          .nh-footer__newsletter-inner {
            align-items: flex-start;
            flex-direction: column;
            gap: 20px;
          }

          .nh-footer__form {
            width: 100%;
            max-width: 540px;
          }
        }

        @media (max-width: 600px) {
          .nh-footer__container {
            width: min(100% - 32px, 1240px);
          }

          .nh-footer__main {
            gap: 36px;
            padding-block: 38px;
          }

          .nh-footer__groups {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 30px 20px;
          }

          .nh-footer__groups > section:last-child {
            grid-column: 1 / -1;
          }

          .nh-footer__newsletter {
            padding-block: 26px;
          }

          .nh-footer__form {
            flex-direction: column;
          }

          .nh-footer__submit {
            width: 100%;
          }

          .nh-footer__bottom {
            align-items: flex-start;
            flex-direction: column;
            gap: 18px;
            padding-block: 22px;
          }

          .nh-footer__bottom-right {
            flex-wrap: wrap;
            gap: 14px;
          }
        }

        @media (max-width: 360px) {
          .nh-footer__groups {
            grid-template-columns: 1fr;
          }

          .nh-footer__groups > section:last-child {
            grid-column: auto;
          }

          .nh-footer__logo {
            font-size: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nh-footer *,
          .nh-footer *::before,
          .nh-footer *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Main footer content */}
      <div className="nh-footer__container">
        <div className="nh-footer__main">
          {/* Brand and contact */}
          <section className="nh-footer__brand" aria-label="Company information">
            <Link className="nh-footer__logo" to="/" aria-label={`${companyName} home`}>
              <span className="nh-footer__logo-icon">
                <BriefcaseBusiness size={23} aria-hidden="true" />
              </span>
              <span>{companyName}</span>
            </Link>

            <p className="nh-footer__description">
              Find the right opportunity or the right candidate with smarter
              job discovery and AI-assisted resume screening. Build your next
              career move with confidence.
            </p>

            <ul className="nh-footer__contact">
              {email && (
                <li>
                  <Mail size={16} aria-hidden="true" />
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}

              {phone && (
                <li>
                  <Phone size={16} aria-hidden="true" />
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                    {phone}
                  </a>
                </li>
              )}

              {address && (
                <li>
                  <MapPin size={16} aria-hidden="true" />
                  <span>{address}</span>
                </li>
              )}
            </ul>
          </section>

          {/* Navigation groups */}
          <nav className="nh-footer__groups" aria-label="Footer navigation">
            {footerGroups.map((group) => (
              <section key={group.title}>
                <h2 className="nh-footer__heading">{group.title}</h2>

                <ul className="nh-footer__links">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link className="nh-footer__link" to={link.to}>
                        <span>{link.label}</span>
                        <ArrowUpRight
                          className="nh-footer__link-arrow"
                          size={13}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>
      </div>

      {/* Newsletter */}
      {showNewsletter && (
        <section
          className="nh-footer__newsletter"
          aria-labelledby="nh-footer-newsletter-title"
        >
          <div className="nh-footer__container nh-footer__newsletter-inner">
            <div className="nh-footer__newsletter-copy">
              <h3 id="nh-footer-newsletter-title">
                Stay ahead in your career
              </h3>
              <p>
                Get job search tips and platform updates delivered to your inbox.
              </p>
            </div>

            <div style={{ width: "100%", maxWidth: 450 }}>
              <form
                className="nh-footer__form"
                onSubmit={handleNewsletterSubmit}
                noValidate
              >
                <label
                  htmlFor="nh-footer-email"
                  style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    padding: 0,
                    margin: -1,
                    overflow: "hidden",
                    clip: "rect(0, 0, 0, 0)",
                    whiteSpace: "nowrap",
                    border: 0,
                  }}
                >
                  Email address
                </label>

                <input
                  id="nh-footer-email"
                  className="nh-footer__input"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(event) => {
                    setNewsletterEmail(event.target.value);
                    setNewsletterStatus({ type: "", message: "" });
                  }}
                  maxLength={254}
                  aria-invalid={newsletterStatus.type === "error"}
                  aria-describedby={
                    newsletterStatus.message ? "nh-footer-feedback" : undefined
                  }
                />

                <button className="nh-footer__submit" type="submit">
                  Subscribe
                  <Send size={15} aria-hidden="true" />
                </button>
              </form>

              {newsletterStatus.message && (
                <p
                  id="nh-footer-feedback"
                  className={`nh-footer__feedback ${
                    newsletterStatus.type === "error"
                      ? "nh-footer__feedback--error"
                      : "nh-footer__feedback--success"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {newsletterStatus.type === "error" ? (
                    <AlertCircle size={15} aria-hidden="true" />
                  ) : (
                    <CheckCircle2 size={15} aria-hidden="true" />
                  )}
                  <span>{newsletterStatus.message}</span>
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Copyright and social links */}
      <div className="nh-footer__container">
        <div className="nh-footer__bottom">
          <p className="nh-footer__copyright">
            © {currentYear} {companyName}. All rights reserved.
          </p>

          <div className="nh-footer__socials" aria-label="Social media links">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                className="nh-footer__social"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${label}`}
                title={label}
              >
                <Icon size={17} aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="nh-footer__bottom-right">
            <Link className="nh-footer__legal" to="/privacy">
              Privacy Policy
            </Link>

            <Link className="nh-footer__legal" to="/terms">
              Terms
            </Link>

            <button
              className="nh-footer__top"
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
            >
              Back to top
              <ArrowUp size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
