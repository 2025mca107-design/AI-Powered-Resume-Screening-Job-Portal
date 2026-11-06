import api from "./axios";

export const getJobSeekerDashboard = async () => {
  const response = await api.get("/dashboard/job-seeker/");
  return response.data;
};