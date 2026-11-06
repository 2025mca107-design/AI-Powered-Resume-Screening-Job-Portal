import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

// ============================================================
// GLOBAL BLACK-AND-WHITE DESIGN
// ============================================================

const globalStyles = `
  :root {
    font-family: Inter, Arial, Helvetica, sans-serif;
    color: #171717;
    background: #f7f7f7;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-optical-sizing: auto;
    --color-black: #111111;
    --color-white: #ffffff;
    --color-gray: #737373;
    --color-border: #e5e5e5;
    --color-background: #f7f7f7;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html {
    min-width: 320px;
    min-height: 100%;
    scroll-behavior: smooth;
  }

  body {
    margin: 0;
    min-width: 320px;
    min-height: 100vh;
    background: var(--color-background);
  }

  body, button, input, textarea, select {
    font-family: Inter, Arial, Helvetica, sans-serif;
  }

  button, input, textarea, select {
    font-size: inherit;
  }

  button {
    cursor: pointer;
  }

  button:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  img, svg {
    max-width: 100%;
  }

  img {
    display: block;
  }

  h1, h2, h3, h4, h5, h6, p {
    margin-top: 0;
  }

  input, textarea, select {
    max-width: 100%;
  }

  input:focus-visible,
  textarea:focus-visible,
  select:focus-visible,
  button:focus-visible,
  a:focus-visible {
    outline: 3px solid #737373;
    outline-offset: 3px;
  }

  ::selection {
    color: #ffffff;
    background: #171717;
  }

  #root {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .app-loading-screen {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 18px;
    padding: 24px;
    background: #f7f7f7;
    color: #171717;
  }

  .app-loading-logo {
    width: 54px;
    height: 54px;
    display: grid;
    place-items: center;
    border-radius: 15px;
    background: #111111;
    color: #ffffff;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -1px;
  }

  .app-loading-spinner {
    width: 28px;
    height: 28px;
    border: 3px solid #e5e5e5;
    border-top-color: #111111;
    border-radius: 50%;
    animation: app-spin 0.8s linear infinite;
  }

  .app-loading-text {
    margin: 0;
    color: #737373;
    font-size: 14px;
  }

  @keyframes app-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      scroll-behavior: auto !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

// ============================================================
// ERROR FALLBACK
// ============================================================

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    // Log details for local development and debugging.
    console.error("Application rendering error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: "24px",
            background: "#f7f7f7",
            color: "#171717",
          }}
        >
          <section
            role="alert"
            style={{
              width: "100%",
              maxWidth: "460px",
              padding: "36px",
              border: "1px solid #e5e5e5",
              borderRadius: "18px",
              background: "#ffffff",
              textAlign: "center",
              boxShadow: "0 12px 40px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                width: "54px",
                height: "54px",
                margin: "0 auto 20px",
                display: "grid",
                placeItems: "center",
                borderRadius: "15px",
                background: "#111111",
                color: "#ffffff",
                fontSize: "24px",
                fontWeight: 800,
              }}
            >
              N
            </div>

            <h1 style={{ marginBottom: "12px", fontSize: "24px" }}>
              Something went wrong
            </h1>

            <p
              style={{
                marginBottom: "24px",
                color: "#737373",
                fontSize: "14px",
                lineHeight: 1.7,
              }}
            >
              The application encountered an unexpected display error.
              Reload the page to try again. If the problem continues,
              check the browser console and terminal for details.
            </p>

            <button
              type="button"
              onClick={this.handleReload}
              style={{
                width: "100%",
                minHeight: "46px",
                border: "none",
                borderRadius: "9px",
                background: "#111111",
                color: "#ffffff",
                fontWeight: 600,
              }}
            >
              Reload application
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

// ============================================================
// APPLICATION ENTRY POINT
// ============================================================

function Main() {
  return (
    <>
      <style>{globalStyles}</style>

      <AppErrorBoundary>
        <AuthProvider>
          <React.Suspense
            fallback={
              <main
                className="app-loading-screen"
                aria-live="polite"
                aria-busy="true"
              >
                <div className="app-loading-logo" aria-label="NexaHire">
                  N
                </div>

                <div className="app-loading-spinner" aria-hidden="true" />

                <p className="app-loading-text">
                  Loading your workspace...
                </p>
              </main>
            }
          >
            <App />
          </React.Suspense>
        </AuthProvider>
      </AppErrorBoundary>
    </>
  );
}

// ============================================================
// MOUNT REACT APPLICATION
// ============================================================

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    'Root element not found. Add <div id="root"></div> to index.html.'
  );
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <Main />
  </React.StrictMode>
);
