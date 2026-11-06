import api from "./axios";

export const getJobsAcareJobs = async (params = {}) => {
  const response = await api.get("/jobsacare/jobs/", {
    params,
  });
  return response.data;
};

export const syncJobsAcareJobs = async (filters = {}) => {
  const response = await api.post("/jobsacare/sync/", filters);
  return response.data;
};

export const getJobsAcareJob = async (jobId) => {
  const response = await api.get(`/jobsacare/jobs/${jobId}/`);
  return response.data;
};

export const applyJobsAcareJob = async (jobId, applicationData) => {
  const response = await api.post(
    `/jobsacare/jobs/${jobId}/apply/`,
    applicationData
  );
  return response.data;
};
