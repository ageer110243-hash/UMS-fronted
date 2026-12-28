import api from "./client";

export const getAcademicYears = (status) =>
  api.get("/academic-years", { params: { status } });
export const createAcademicYear = (data) => api.post("/academic-years", data);
export const setAcademicYearStatus = (id, status) =>
  api.patch(`/academic-years/${id}/status`, { status });