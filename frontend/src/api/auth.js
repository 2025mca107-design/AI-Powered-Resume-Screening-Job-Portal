import api from "./axios";


// =====================================================
// REGISTER
// =====================================================

export const registerUser = async (userData) => {
  const response = await api.post(
    "/auth/register/",
    userData
  );

  return response.data;
};

// =====================================================
// LOGIN
// =====================================================

export const loginUser = async (credentials) => {
  const response = await api.post(
    "/auth/login/",
    credentials
  );

  return response.data;
};


// =====================================================
// LOGOUT
// =====================================================

export const logoutUser = async (refreshToken) => {
  const response = await api.post(
    "/auth/logout/",
    {
      refresh: refreshToken,
    }
  );

  return response.data;
};


// =====================================================
// REFRESH TOKEN
// =====================================================

export const refreshAccessToken = async (
  refreshToken
) => {
  const response = await api.post(
    "/auth/token/refresh/",
    {
      refresh: refreshToken,
    }
  );

  return response.data;
};


// =====================================================
// FORGOT PASSWORD
// =====================================================

export const forgotPassword = async (
  email
) => {
  const response = await api.post(
    "/auth/forgot-password/",
    {
      email,
    }
  );

  return response.data;
};


// =====================================================
// RESET PASSWORD
// =====================================================

export const resetPassword = async (
  resetData
) => {
  const response = await api.post(
    "/auth/reset-password/",
    resetData
  );

  return response.data;
};


// =====================================================
// CHANGE PASSWORD
// =====================================================

export const changePassword = async (
  passwordData
) => {
  const response = await api.post(
    "/auth/change-password/",
    passwordData
  );

  return response.data;
};