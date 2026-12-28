import api from "./client";

export const getTerms = () => api.get("/terms");
export const createTerm = (data) => api.post("/terms", data);
export const setTermStatus = (id, status) =>
  api.patch(`/terms/${id}/status`, { status });