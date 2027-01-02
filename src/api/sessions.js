import api from "./client";

export const getSessions = (params) => api.get("/sessions", { params });
export const createSession = (data) => api.post("/sessions", data);
export const updateSession = (id, data) => api.put(`/sessions/${id}`, data);
export const setSessionStatus = (id, status, cancelReason) =>
  api.patch(`/sessions/${id}/status`, { status, cancelReason });