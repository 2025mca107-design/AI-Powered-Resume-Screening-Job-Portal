// ============================================================
// File: frontend/src/context/AuthContext.jsx
// Authentication Context — AI Resume Screening & Job Portal
// ============================================================

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { clearAuthSession } from "../api/axios";
import {
  loginUser,
  registerUser,
  logoutUser,
} from "../api/auth";

const AuthContext = createContext(null);

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.message === "string") return data.message;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat()[0];
    if (typeof firstError === "string") return firstError;
  }

  if (error?.message) return error.message;

  return fallback;
};

const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem("user");
    const accessToken =
      localStorage.getItem("access_token") ||
      localStorage.getItem("access") ||
      localStorage.getItem("token");

    if (!storedUser || !accessToken) return null;

    const parsedUser = JSON.parse(storedUser);

    if (
      !parsedUser ||
      typeof parsedUser !== "object" ||
      Array.isArray(parsedUser)
    ) {
      return null;
    }

    return parsedUser;
  } catch {
    return null;
  }
};

const getAccessToken = (data) =>
  data?.tokens?.access ||
  data?.access ||
  data?.access_token ||
  null;

const getRefreshToken = (data) =>
  data?.tokens?.refresh ||
  data?.refresh ||
  data?.refresh_token ||
  null;

// ------------------------------------------------------------
// Provider
// ------------------------------------------------------------

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Restore an existing session on initial load.
  useEffect(() => {
    try {
      const restoredUser = getStoredUser();

      if (restoredUser) {
        setUser(restoredUser);
      } else {
        clearAuthSession();
        localStorage.removeItem("user");
        localStorage.removeItem("authUser");
      }
    } catch (error) {
      console.error("Unable to restore authentication:", error);
      setUser(null);
      setAuthError("Unable to restore your session. Please sign in again.");

      try {
        clearAuthSession();
      } catch (clearError) {
        console.error("Unable to clear authentication:", clearError);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // ----------------------------------------------------------
  // LOGIN
  // ----------------------------------------------------------

  const login = useCallback(async (credentials) => {
    setAuthError("");

    if (!credentials || typeof credentials !== "object") {
      throw new Error("Please enter your login credentials.");
    }

    try {
      const data = await loginUser(credentials);
      const accessToken = getAccessToken(data);
      const refreshToken = getRefreshToken(data);
      const loggedInUser = data?.user;

      if (!accessToken) {
        throw new Error(
          "The server did not return an access token. Check your backend login response."
        );
      }

      if (
        !loggedInUser ||
        typeof loggedInUser !== "object" ||
        Array.isArray(loggedInUser)
      ) {
        throw new Error(
          "Login response is missing valid user information. Check your backend response."
        );
      }

      // Store the new session only after validating the response.
      localStorage.setItem("access_token", accessToken);

      if (refreshToken) {
        localStorage.setItem("refresh_token", refreshToken);
      } else {
        localStorage.removeItem("refresh_token");
      }

      localStorage.setItem("user", JSON.stringify(loggedInUser));
      setUser(loggedInUser);

      return data;
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Login failed. Please try again."
      );

      setAuthError(message);
      throw new Error(message, { cause: error });
    }
  }, []);

  // ----------------------------------------------------------
  // REGISTER
  // ----------------------------------------------------------

  const register = useCallback(async (userData) => {
    setAuthError("");

    if (!userData || typeof userData !== "object") {
      throw new Error("Please provide valid registration details.");
    }

    try {
      return await registerUser(userData);
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Registration failed. Please try again."
      );

      setAuthError(message);
      throw new Error(message, { cause: error });
    }
  }, []);

  // ----------------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------------

  const logout = useCallback(async () => {
    setAuthError("");

    const refreshToken =
      localStorage.getItem("refresh_token") ||
      localStorage.getItem("refresh");

    try {
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
    } catch (error) {
      // Local logout must still happen if the API is unavailable.
      console.warn("Logout API request failed:", error);
    } finally {
      try {
        clearAuthSession();
      } catch (error) {
        console.warn("Unable to clear API auth session:", error);
      }

      const keys = [
        "access_token",
        "access",
        "token",
        "refresh_token",
        "refresh",
        "user",
        "authUser",
      ];

      keys.forEach((key) => {
        try {
          localStorage.removeItem(key);
          sessionStorage.removeItem(key);
        } catch (error) {
          console.warn(`Unable to remove ${key}:`, error);
        }
      });

      setUser(null);
    }
  }, []);

  // ----------------------------------------------------------
  // UPDATE USER
  // ----------------------------------------------------------

  const updateUser = useCallback((updatedUser) => {
    if (
      !updatedUser ||
      typeof updatedUser !== "object" ||
      Array.isArray(updatedUser)
    ) {
      throw new Error("Please provide valid user information.");
    }

    setUser((currentUser) => {
      const nextUser = { ...(currentUser || {}), ...updatedUser };

      try {
        localStorage.setItem("user", JSON.stringify(nextUser));
      } catch (error) {
        console.error("Unable to save user information:", error);
      }

      return nextUser;
    });
  }, []);

  const clearError = useCallback(() => {
    setAuthError("");
  }, []);

  const role = user?.role || user?.user_type || null;
  const isAuthenticated = Boolean(user);

  const contextValue = useMemo(
    () => ({
      user,
      role,
      loading,
      authError,
      isAuthenticated,
      login,
      register,
      logout,
      updateUser,
      clearError,
    }),
    [
      user,
      role,
      loading,
      authError,
      isAuthenticated,
      login,
      register,
      logout,
      updateUser,
      clearError,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      <style>{`
        .auth-context-status {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background: #f7f7f7;
          color: #111;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
        }

        .auth-context-status__card {
          width: min(100%, 390px);
          padding: 32px;
          border: 1px solid #e5e5e5;
          border-radius: 16px;
          background: #fff;
          text-align: center;
          box-shadow: 0 12px 35px rgba(0, 0, 0, .05);
        }

        .auth-context-status__spinner {
          width: 30px;
          height: 30px;
          margin: 0 auto 18px;
          border: 3px solid #e5e5e5;
          border-top-color: #111;
          border-radius: 50%;
          animation: auth-context-spin .75s linear infinite;
        }

        .auth-context-status__title {
          margin: 0 0 8px;
          font-size: 19px;
          font-weight: 700;
        }

        .auth-context-status__message {
          margin: 0;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }

        @keyframes auth-context-spin {
          to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .auth-context-status__spinner {
            animation: none;
          }
        }
      `}</style>

      {loading ? (
        <div
          className="auth-context-status"
          role="status"
          aria-live="polite"
        >
          <div className="auth-context-status__card">
            <div
              className="auth-context-status__spinner"
              aria-hidden="true"
            />
            <h1 className="auth-context-status__title">
              Preparing your workspace
            </h1>
            <p className="auth-context-status__message">
              Securely restoring your session. Please wait.
            </p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

// ------------------------------------------------------------
// Custom hook
// ------------------------------------------------------------

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};

export default AuthContext;
