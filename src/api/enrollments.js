import api from "./client";

export const getMyEnrollments = (status) =>
  api.get("/enrollments/my", { params: { status } });
export const enroll = (sectionId) => api.post("/enrollments", { sectionId });
export const dropEnrollment = (id) => api.patch(`/enrollments/${id}/drop`);
export const getSectionRoster = (sectionId) =>
  api.get(`/enrollments/section/${sectionId}`);