import api from "./axios";

/*
=========================================================
ADMIN DASHBOARD API
=========================================================
*/

/*
GET ADMIN DASHBOARD STATISTICS
Backend:
GET /admin/dashboard/
*/
export const getAdminDashboard = async () => {
  const response = await api.get("/admin/dashboard/");
  return response.data;
};


/*
GET ADMIN FOOTER STATISTICS
Backend:
GET /admin/footer-stats/
*/
export const getFooterStats = async () => {
  const response = await api.get("/admin/footer-stats/");
  return response.data;
};


/*
GET RECENT USERS
Backend:
GET /admin/recent-users/
*/
export const getRecentUsers = async () => {
  const response = await api.get("/admin/recent-users/");
  return response.data;
};


/*
GET ADMIN USERS
Backend:
GET /admin/users/
*/
export const getAdminUsers = async () => {
  const response = await api.get("/admin/users/");
  return response.data;
};


/*
GET ADMIN JOBS
Backend:
GET /admin/jobs/
*/
export const getAdminJobs = async () => {
  const response = await api.get("/admin/jobs/");
  return response.data;
};


/*
GET ADMIN APPLICATIONS
Backend:
GET /admin/applications/
*/
export const getAdminApplications = async () => {
  const response = await api.get("/admin/applications/");
  return response.data;
};


/*
GET ADMIN SYSTEM LOGS
Backend:
GET /admin/logs/
*/
export const getAdminLogs = async () => {
  const response = await api.get("/admin/logs/");
  return response.data;
};


/*
GET SINGLE USER
Backend:
GET /admin/users/:id/
*/
export const getAdminUser = async (id) => {
  const response = await api.get(`/admin/users/${id}/`);
  return response.data;
};


/*
GET SINGLE JOB
Backend:
GET /admin/jobs/:id/
*/
export const getAdminJob = async (id) => {
  const response = await api.get(`/admin/jobs/${id}/`);
  return response.data;
};


/*
DELETE USER
Backend:
DELETE /admin/users/:id/
*/
export const deleteAdminUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}/`);
  return response.data;
};


/*
DELETE JOB
Backend:
DELETE /admin/jobs/:id/
*/
export const deleteAdminJob = async (id) => {
  const response = await api.delete(`/admin/jobs/${id}/`);
  return response.data;
};
