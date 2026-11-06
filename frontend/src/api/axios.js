import axios from "axios";

export const clearAuthSession = () => {
  const keysToClear = [
    "access_token",
    "access",
    "token",
    "refresh_token",
    "refresh",
    "user",
  ];

  keysToClear.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

export const redirectToLogin = () => {
  const currentPath = window.location.pathname;

  if (currentPath === "/login") {
    return;
  }

  window.location.replace("/login");
};

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});


/*
=========================================================
REQUEST INTERCEPTOR
ADD JWT ACCESS TOKEN
=========================================================
*/

api.interceptors.request.use(
  (config) => {
    const requestUrl = config.url || "";
    const isPublicAuthRequest =
      requestUrl.endsWith("/auth/login/") ||
      requestUrl.endsWith("/auth/register/");

    if (isPublicAuthRequest) {
      return config;
    }

    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("access") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);


/*
=========================================================
RESPONSE INTERCEPTOR
HANDLE EXPIRED JWT
=========================================================
*/

api.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    if (error.response?.status === 401) {
      clearAuthSession();
      redirectToLogin();
    }

    return Promise.reject(error);
  }
);

export default api;