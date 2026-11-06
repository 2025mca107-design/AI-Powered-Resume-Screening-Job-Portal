import api from "./axios";

// ==========================================
// RECRUITER PROFILE
// ==========================================

export const getRecruiterProfile = async () => {
  const response = await api.get("/recruiter/profile/");
  return response.data;
};

export const updateRecruiterProfile = async (data) => {
  const response = await api.put("/recruiter/profile/", data);
  return response.data;
};


// ==========================================
// JOBS
// ==========================================

export const getRecruiterJobs = async () => {
  const response = await api.get("/jobs/recruiter/");
  return response.data;
};

export const createJob = async (jobData) => {
  const response = await api.post("/jobs/", jobData);
  return response.data;
};

export const updateJob = async (jobId, jobData) => {
  const response = await api.put(`/jobs/${jobId}/`, jobData);
  return response.data;
};

export const deleteJob = async (jobId) => {
  const response = await api.delete(`/jobs/${jobId}/`);
  return response.data;
};


// ==========================================
// APPLICATIONS
// ==========================================

export const getRecruiterApplications = async () => {
  const response = await api.get("/applications/recruiter/");
  return response.data;
};

export const getApplicationDetails = async (applicationId) => {
  const response = await api.get(
    `/applications/${applicationId}/`
  );

  return response.data;
};

export const updateApplicationStatus = async (
  applicationId,
  status
) => {
  const response = await api.patch(
    `/applications/${applicationId}/status/`,
    { status }
  );

  return response.data;
};


// ==========================================
// INTERVIEWS
// ==========================================

export const getRecruiterInterviews = async () => {
  const response = await api.get("/interviews/recruiter/");
  return response.data;
};

export const createInterview = async (interviewData) => {
  const response = await api.post(
    "/interviews/",
    interviewData
  );

  return response.data;
};

export const updateInterview = async (
  interviewId,
  interviewData
) => {
  const response = await api.put(
    `/interviews/${interviewId}/`,
    interviewData
  );

  return response.data;
};

export const deleteInterview = async (interviewId) => {
  const response = await api.delete(
    `/interviews/${interviewId}/`
  );

  return response.data;
};


// ==========================================
// NOTIFICATIONS
// ==========================================

export const getRecruiterNotifications = async () => {
  const response = await api.get(
    "/notifications/recruiter/"
  );

  return response.data;
};

export const markNotificationRead = async (
  notificationId
) => {
  const response = await api.patch(
    `/notifications/${notificationId}/read/`
  );

  return response.data;
};