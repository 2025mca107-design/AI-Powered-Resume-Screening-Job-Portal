// ============================================================
// File: src/components/Loading.jsx
// Professional Responsive Loading Component
// Black & White UI | No separate CSS file
// ============================================================

import React from "react";
import { LoaderCircle, BriefcaseBusiness } from "lucide-react";

const Loading = ({
  message = "Loading, please wait...",
  subtitle = "We're preparing everything for you.",
  variant = "page",
  fullscreen = false,
  showLogo = true,
  skeletonCount = 3,
  className = "",
}) => {
  const validVariants = ["page", "inline", "overlay", "skeleton"];
  const selectedVariant = validVariants.includes(variant)
    ? variant
    : "page";

  const count = Number.isFinite(Number(skeletonCount))
    ? Math.min(8, Math.max(1, Math.floor(Number(skeletonCount))))
    : 3;

  const isOverlay = fullscreen || selectedVariant === "overlay";

  return (
    <section
      className={[
        "app-loading",
        `app-loading--${selectedVariant}`,
        isOverlay ? "app-loading--fullscreen" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message}
    >
      <style>{`
        .app-loading {
          --loading-black: #111111;
          --loading-white: #ffffff;
          --loading-muted: #747474;
          --loading-border: #e7e7e7;
          box-sizing: border-box;
          width: 100%;
          color: var(--loading-black);
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
        }

        .app-loading *,
        .app-loading *::before,
        .app-loading *::after {
          box-sizing: border-box;
        }

        .app-loading--page {
          display: grid;
          min-height: 360px;
          place-items: center;
          padding: 36px 20px;
          background: #fafafa;
        }

        .app-loading--fullscreen {
          position: fixed;
          z-index: 9999;
          inset: 0;
          display: grid;
          min-height: 100vh;
          min-height: 100dvh;
          place-items: center;
          overflow-y: auto;
          padding: 24px;
          background: rgba(255, 255, 255, .98);
        }

        .app-loading__card {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: min(100%, 400px);
          padding: 36px 28px;
          border: 1px solid var(--loading-border);
          border-radius: 18px;
          background: var(--loading-white);
          box-shadow: 0 12px 36px rgba(0, 0, 0, .045);
          text-align: center;
        }

        .app-loading__logo {
          display: grid;
          width: 52px;
          height: 52px;
          place-items: center;
          margin-bottom: 25px;
          border-radius: 14px;
          background: var(--loading-black);
          color: var(--loading-white);
        }

        .app-loading__spinner {
          width: 40px;
          height: 40px;
          margin-bottom: 22px;
          border: 3px solid #e7e7e7;
          border-top-color: var(--loading-black);
          border-right-color: var(--loading-black);
          border-radius: 50%;
          animation: app-loading-spin .8s linear infinite;
        }

        .app-loading__title {
          margin: 0;
          color: #111;
          font-size: 18px;
          font-weight: 750;
          line-height: 1.5;
          letter-spacing: -.25px;
          overflow-wrap: anywhere;
        }

        .app-loading__subtitle {
          max-width: 300px;
          margin: 9px 0 0;
          color: var(--loading-muted);
          font-size: 13px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .app-loading__dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 23px;
        }

        .app-loading__dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #222;
          animation: app-loading-pulse 1.2s ease-in-out infinite;
        }

        .app-loading__dot:nth-child(2) {
          animation-delay: .15s;
        }

        .app-loading__dot:nth-child(3) {
          animation-delay: .3s;
        }

        /* Inline variant */
        .app-loading--inline {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          min-height: 100px;
          padding: 22px;
          background: transparent;
        }

        .app-loading--inline .app-loading__spinner {
          flex: 0 0 auto;
          width: 24px;
          height: 24px;
          margin: 0;
          border-width: 2px;
        }

        .app-loading__inline-copy {
          min-width: 0;
        }

        .app-loading--inline .app-loading__title {
          font-size: 14px;
          text-align: left;
        }

        .app-loading--inline .app-loading__subtitle {
          margin-top: 3px;
          font-size: 12px;
          text-align: left;
        }

        /* Overlay variant */
        .app-loading--overlay:not(.app-loading--fullscreen) {
          position: absolute;
          z-index: 50;
          inset: 0;
          display: grid;
          min-height: 100%;
          place-items: center;
          padding: 20px;
          background: rgba(255, 255, 255, .94);
          backdrop-filter: blur(3px);
        }

        .app-loading--overlay .app-loading__card {
          padding: 28px 24px;
          box-shadow: 0 8px 28px rgba(0, 0, 0, .06);
        }

        /* Skeleton variant */
        .app-loading--skeleton {
          display: grid;
          gap: 16px;
          padding: 20px 0;
        }

        .app-loading__skeleton-card {
          padding: 22px;
          border: 1px solid var(--loading-border);
          border-radius: 14px;
          background: #fff;
        }

        .app-loading__skeleton-header {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .app-loading__skeleton-avatar {
          width: 46px;
          height: 46px;
          flex: 0 0 46px;
          border-radius: 11px;
        }

        .app-loading__skeleton-lines {
          display: grid;
          flex: 1;
          gap: 9px;
        }

        .app-loading__skeleton-line {
          height: 11px;
          border-radius: 5px;
        }

        .app-loading__skeleton-line--title {
          width: 58%;
          height: 14px;
        }

        .app-loading__skeleton-line--short {
          width: 38%;
        }

        .app-loading__skeleton-line--medium {
          width: 75%;
          margin-top: 20px;
        }

        .app-loading__skeleton-line--long {
          width: 92%;
          margin-top: 10px;
        }

        .app-loading__skeleton-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 18px;
        }

        .app-loading__skeleton-tag {
          width: 75px;
          height: 25px;
          border-radius: 6px;
        }

        .app-loading__skeleton-avatar,
        .app-loading__skeleton-line,
        .app-loading__skeleton-tag {
          background: linear-gradient(
            100deg,
            #eeeeee 25%,
            #f8f8f8 45%,
            #eeeeee 65%
          );
          background-size: 200% 100%;
          animation: app-loading-shimmer 1.5s ease-in-out infinite;
        }

        @keyframes app-loading-spin {
          to { transform: rotate(360deg); }
        }

        @keyframes app-loading-pulse {
          0%, 60%, 100% {
            opacity: .3;
            transform: translateY(0);
          }
          30% {
            opacity: 1;
            transform: translateY(-4px);
          }
        }

        @keyframes app-loading-shimmer {
          to { background-position: -200% 0; }
        }

        @media (max-width: 480px) {
          .app-loading--page {
            min-height: 280px;
            padding: 20px 14px;
          }

          .app-loading__card {
            padding: 28px 20px;
          }

          .app-loading--fullscreen {
            padding: 16px;
          }

          .app-loading__skeleton-card {
            padding: 16px;
          }

          .app-loading--inline {
            justify-content: flex-start;
            padding: 16px 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .app-loading__spinner,
          .app-loading__dot,
          .app-loading__skeleton-avatar,
          .app-loading__skeleton-line,
          .app-loading__skeleton-tag {
            animation-duration: 2.5s;
          }

          .app-loading__spinner {
            animation: none;
            border-top-color: #111;
          }

          .app-loading__dot {
            animation: none;
            opacity: .7;
          }

          .app-loading__skeleton-avatar,
          .app-loading__skeleton-line,
          .app-loading__skeleton-tag {
            animation: none;
            background: #eeeeee;
          }
        }
      `}</style>

      {/* Skeleton loading layout */}
      {selectedVariant === "skeleton" ? (
        <div className="app-loading__skeleton-list" aria-hidden="true">
          {Array.from({ length: count }, (_, index) => (
            <div
              className="app-loading__skeleton-card"
              key={index}
            >
              <div className="app-loading__skeleton-header">
                <div className="app-loading__skeleton-avatar" />

                <div className="app-loading__skeleton-lines">
                  <div className="app-loading__skeleton-line app-loading__skeleton-line--title" />
                  <div className="app-loading__skeleton-line app-loading__skeleton-line--short" />
                </div>
              </div>

              <div className="app-loading__skeleton-line app-loading__skeleton-line--medium" />
              <div className="app-loading__skeleton-line app-loading__skeleton-line--long" />

              <div className="app-loading__skeleton-tags">
                <div className="app-loading__skeleton-tag" />
                <div className="app-loading__skeleton-tag" />
                <div className="app-loading__skeleton-tag" />
              </div>
            </div>
          ))}
        </div>
      ) : selectedVariant === "inline" ? (
        /* Inline spinner for buttons, panels, and small sections */
        <>
          <LoaderCircle
            className="app-loading__spinner"
            size={24}
            aria-hidden="true"
          />
          <div className="app-loading__inline-copy">
            <p className="app-loading__title">{message}</p>
            {subtitle && (
              <p className="app-loading__subtitle">{subtitle}</p>
            )}
          </div>
        </>
      ) : (
        /* Page and overlay loading card */
        <div className="app-loading__card">
          {showLogo && (
            <div className="app-loading__logo" aria-hidden="true">
              <BriefcaseBusiness size={25} />
            </div>
          )}

          <div
            className="app-loading__spinner"
            aria-hidden="true"
          />

          <h2 className="app-loading__title">{message}</h2>

          {subtitle && (
            <p className="app-loading__subtitle">{subtitle}</p>
          )}

          <div className="app-loading__dots" aria-hidden="true">
            <span className="app-loading__dot" />
            <span className="app-loading__dot" />
            <span className="app-loading__dot" />
          </div>
        </div>
      )}
    </section>
  );
};

export default Loading;
