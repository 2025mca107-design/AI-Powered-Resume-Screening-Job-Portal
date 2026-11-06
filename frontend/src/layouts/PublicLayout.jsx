import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  BriefcaseBusiness,
  ArrowRight,
  LogIn,
  UserPlus,
} from "lucide-react";

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const navigate = useNavigate();

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleGetStarted = () => {
    closeMobileMenu();
    navigate("/register");
  };

  return (
    <div className="public-layout">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="public-header">

        <div className="public-header-inner">

          {/* Logo */}

          <Link
            to="/"
            className="public-logo"
            onClick={closeMobileMenu}
          >
            <div className="logo-icon">
              JP
            </div>

            <div className="logo-text">
              <span className="logo-title">
                JobPortal
              </span>

              <span className="logo-subtitle">
                AI Resume Screening
              </span>
            </div>
          </Link>


          {/* Desktop Navigation */}

          <nav className="desktop-navigation">

            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `nav-link ${
                  isActive
                    ? "nav-link-active"
                    : ""
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `nav-link ${
                  isActive
                    ? "nav-link-active"
                    : ""
                }`
              }
            >
              About
            </NavLink>

            <NavLink
              to="/features"
              className={({ isActive }) =>
                `nav-link ${
                  isActive
                    ? "nav-link-active"
                    : ""
                }`
              }
            >
              Features
            </NavLink>

          </nav>


          {/* Desktop Actions */}

          <div className="header-actions">

            <Link
              to="/login"
              className="login-button"
            >
              <LogIn size={17} />
              <span>Login</span>
            </Link>

            <Link
              to="/register"
              className="register-button"
            >
              <UserPlus size={17} />
              <span>Get Started</span>
            </Link>

          </div>


          {/* Mobile Menu Button */}

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() =>
              setMobileMenuOpen(
                !mobileMenuOpen
              )
            }
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X size={24} />
            ) : (
              <Menu size={24} />
            )}
          </button>

        </div>


        {/* =================================================
            MOBILE NAVIGATION
        ================================================= */}

        {mobileMenuOpen && (
          <div className="mobile-navigation">

            <NavLink
              to="/"
              end
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `mobile-nav-link ${
                  isActive
                    ? "mobile-nav-link-active"
                    : ""
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `mobile-nav-link ${
                  isActive
                    ? "mobile-nav-link-active"
                    : ""
                }`
              }
            >
              About
            </NavLink>

            <NavLink
              to="/features"
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `mobile-nav-link ${
                  isActive
                    ? "mobile-nav-link-active"
                    : ""
                }`
              }
            >
              Features
            </NavLink>


            <div className="mobile-actions">

              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="mobile-login-button"
              >
                <LogIn size={17} />
                Login
              </Link>

              <button
                type="button"
                onClick={handleGetStarted}
                className="mobile-register-button"
              >
                <UserPlus size={17} />
                Get Started
              </button>

            </div>

          </div>
        )}

      </header>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="public-main">

        <Outlet />

      </main>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="public-footer">

        <div className="footer-container">

          {/* Footer Brand */}

          <div className="footer-brand">

            <Link
              to="/"
              className="footer-logo"
            >
              <div className="footer-logo-icon">
                JP
              </div>

              <span>
                JobPortal
              </span>
            </Link>

            <p className="footer-description">
              AI-powered resume screening and
              job matching platform designed
              to connect talented candidates
              with the right opportunities.
            </p>

          </div>


          {/* Platform */}

          <div className="footer-column">

            <h3>
              Platform
            </h3>

            <Link to="/">
              Home
            </Link>

            <Link to="/about">
              About
            </Link>

            <Link to="/features">
              Features
            </Link>

          </div>


          {/* Account */}

          <div className="footer-column">

            <h3>
              Account
            </h3>

            <Link to="/login">
              Login
            </Link>

            <Link to="/register">
              Register
            </Link>

          </div>


          {/* Quick CTA */}

          <div className="footer-column footer-cta">

            <h3>
              Start Your Journey
            </h3>

            <p>
              Create your profile and discover
              opportunities matched to your skills.
            </p>

            <Link
              to="/register"
              className="footer-cta-button"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>

          </div>

        </div>


        {/* Footer Bottom */}

        <div className="footer-bottom">

          <div className="footer-bottom-inner">

            <p>
              © {new Date().getFullYear()}{" "}
              JobPortal. All rights reserved.
            </p>

            <p>
              AI-Powered Resume Screening &
              Job Portal
            </p>

          </div>

        </div>

      </footer>


      {/* =====================================================
          INLINE CSS
      ===================================================== */}

      <style>{`

        /* ===================================================
           GLOBAL
        =================================================== */

        * {
          box-sizing: border-box;
        }

        .public-layout {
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

        .public-main {
          min-height: calc(100vh - 80px);
          background: #ffffff;
        }


        /* ===================================================
           HEADER
        =================================================== */

        .public-header {
          position: sticky;
          top: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.97);
          border-bottom: 1px solid #e5e5e5;
          backdrop-filter: blur(10px);
        }

        .public-header-inner {
          width: 100%;
          max-width: 1280px;
          min-height: 80px;
          margin: 0 auto;
          padding: 0 32px;

          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
        }


        /* ===================================================
           LOGO
        =================================================== */

        .public-logo {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: #111111;
          min-width: 210px;
        }

        .logo-icon {
          width: 43px;
          height: 43px;
          border-radius: 11px;
          background: #111111;
          color: #ffffff;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 14px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .logo-text {
          display: flex;
          flex-direction: column;
          line-height: 1.15;
        }

        .logo-title {
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -0.3px;
        }

        .logo-subtitle {
          margin-top: 3px;
          color: #777777;
          font-size: 10px;
          font-weight: 500;
        }


        /* ===================================================
           DESKTOP NAVIGATION
        =================================================== */

        .desktop-navigation {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          flex: 1;
        }

        .nav-link {
          position: relative;
          padding: 11px 15px;

          color: #555555;
          text-decoration: none;

          font-size: 14px;
          font-weight: 600;

          border-radius: 8px;

          transition:
            color 0.2s ease,
            background 0.2s ease;
        }

        .nav-link:hover {
          color: #111111;
          background: #f5f5f5;
        }

        .nav-link-active {
          color: #111111;
          background: #f2f2f2;
        }

        .nav-link-active::after {
          content: "";
          position: absolute;
          bottom: 3px;
          left: 50%;
          transform: translateX(-50%);
          width: 18px;
          height: 2px;
          background: #111111;
          border-radius: 2px;
        }


        /* ===================================================
           HEADER ACTIONS
        =================================================== */

        .header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 210px;
          justify-content: flex-end;
        }

        .login-button,
        .register-button {
          height: 42px;
          padding: 0 16px;

          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border-radius: 9px;

          text-decoration: none;

          font-size: 13px;
          font-weight: 700;

          transition:
            transform 0.2s ease,
            background 0.2s ease,
            border-color 0.2s ease;
        }

        .login-button {
          color: #111111;
          background: #ffffff;
          border: 1px solid #dddddd;
        }

        .login-button:hover {
          background: #f5f5f5;
          border-color: #cfcfcf;
        }

        .register-button {
          color: #ffffff;
          background: #111111;
          border: 1px solid #111111;
        }

        .register-button:hover {
          background: #292929;
          border-color: #292929;
          transform: translateY(-1px);
        }


        /* ===================================================
           MOBILE BUTTON
        =================================================== */

        .mobile-menu-button {
          display: none;

          width: 42px;
          height: 42px;

          border: 1px solid #dddddd;
          border-radius: 9px;

          background: #ffffff;
          color: #111111;

          align-items: center;
          justify-content: center;

          cursor: pointer;
        }


        /* ===================================================
           MOBILE NAVIGATION
        =================================================== */

        .mobile-navigation {
          display: none;
        }


        /* ===================================================
           FOOTER
        =================================================== */

        .public-footer {
          background: #111111;
          color: #ffffff;
          margin-top: 0;
        }

        .footer-container {
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;

          padding: 64px 32px;

          display: grid;
          grid-template-columns:
            1.7fr
            1fr
            1fr
            1.4fr;

          gap: 55px;
        }


        /* Footer Brand */

        .footer-brand {
          max-width: 390px;
        }

        .footer-logo {
          display: inline-flex;
          align-items: center;
          gap: 10px;

          color: #ffffff;
          text-decoration: none;

          font-size: 20px;
          font-weight: 800;
        }

        .footer-logo-icon {
          width: 40px;
          height: 40px;

          border-radius: 10px;

          background: #ffffff;
          color: #111111;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 13px;
          font-weight: 800;
        }

        .footer-description {
          margin: 18px 0 0;

          color: #aaaaaa;

          font-size: 13px;
          line-height: 1.8;
        }


        /* Footer Columns */

        .footer-column {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .footer-column h3 {
          margin: 0 0 18px;

          color: #ffffff;

          font-size: 14px;
          font-weight: 700;
        }

        .footer-column a {
          margin-bottom: 11px;

          color: #a9a9a9;

          text-decoration: none;

          font-size: 13px;

          transition:
            color 0.2s ease;
        }

        .footer-column a:hover {
          color: #ffffff;
        }


        /* Footer CTA */

        .footer-cta p {
          margin: 0 0 18px;

          color: #aaaaaa;

          font-size: 13px;
          line-height: 1.7;
        }

        .footer-cta-button {
          display: inline-flex !important;
          align-items: center;
          gap: 8px;

          padding: 10px 15px;

          color: #111111 !important;
          background: #ffffff;

          border-radius: 8px;

          font-weight: 700 !important;

          transition:
            transform 0.2s ease,
            background 0.2s ease;
        }

        .footer-cta-button:hover {
          background: #eeeeee !important;
          transform: translateY(-1px);
        }


        /* Footer Bottom */

        .footer-bottom {
          border-top: 1px solid #292929;
        }

        .footer-bottom-inner {
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;

          padding: 20px 32px;

          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .footer-bottom p {
          margin: 0;

          color: #858585;

          font-size: 11px;
        }


        /* ===================================================
           RESPONSIVE — TABLET
        =================================================== */

        @media (max-width: 900px) {

          .public-header-inner {
            padding: 0 22px;
          }

          .desktop-navigation {
            gap: 2px;
          }

          .nav-link {
            padding:
              10px 10px;
            font-size: 13px;
          }

          .header-actions {
            min-width: auto;
          }

          .login-button {
            padding: 0 11px;
          }

          .register-button {
            padding: 0 12px;
          }

          .footer-container {
            grid-template-columns:
              1.5fr
              1fr
              1fr;

            gap: 40px;
          }

          .footer-cta {
            grid-column: span 3;
            max-width: 500px;
          }
        }


        /* ===================================================
           RESPONSIVE — MOBILE
        =================================================== */

        @media (max-width: 700px) {

          .public-header-inner {
            min-height: 70px;
            padding: 0 17px;
          }

          .public-logo {
            min-width: auto;
          }

          .logo-icon {
            width: 40px;
            height: 40px;
          }

          .logo-title {
            font-size: 17px;
          }

          .logo-subtitle {
            display: none;
          }

          .desktop-navigation,
          .header-actions {
            display: none;
          }

          .mobile-menu-button {
            display: flex;
          }

          .mobile-navigation {
            display: flex;

            flex-direction: column;

            padding: 12px 17px 18px;

            background: #ffffff;

            border-top: 1px solid #eeeeee;

            box-shadow:
              0 8px 20px
              rgba(0, 0, 0, 0.05);
          }

          .mobile-nav-link {
            padding: 13px 14px;

            color: #555555;

            text-decoration: none;

            font-size: 14px;
            font-weight: 600;

            border-radius: 8px;

            margin-bottom: 3px;
          }

          .mobile-nav-link:hover {
            background: #f5f5f5;
            color: #111111;
          }

          .mobile-nav-link-active {
            background: #111111;
            color: #ffffff;
          }

          .mobile-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;

            margin-top: 12px;
            padding-top: 15px;

            border-top: 1px solid #eeeeee;
          }

          .mobile-login-button,
          .mobile-register-button {
            min-height: 44px;

            display: flex;
            align-items: center;
            justify-content: center;
            gap: 7px;

            border-radius: 8px;

            font-size: 13px;
            font-weight: 700;

            cursor: pointer;
          }

          .mobile-login-button {
            color: #111111;
            background: #ffffff;
            border: 1px solid #dddddd;
            text-decoration: none;
          }

          .mobile-register-button {
            color: #ffffff;
            background: #111111;
            border: 1px solid #111111;
          }

          .footer-container {
            padding:
              45px 20px;

            grid-template-columns: 1fr 1fr;

            gap: 35px;
          }

          .footer-brand {
            grid-column: span 2;
          }

          .footer-cta {
            grid-column: span 2;
          }

          .footer-bottom-inner {
            padding:
              18px 20px;

            flex-direction: column;

            align-items: flex-start;
          }
        }


        /* ===================================================
           SMALL MOBILE
        =================================================== */

        @media (max-width: 430px) {

          .logo-title {
            font-size: 16px;
          }

          .footer-container {
            grid-template-columns: 1fr;
          }

          .footer-brand,
          .footer-cta {
            grid-column: span 1;
          }

          .mobile-actions {
            grid-template-columns: 1fr;
          }

        }

      `}</style>

    </div>
  );
}