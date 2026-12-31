import api from "./client";

export const getSections = (status) => api.get("/sections", { params: { status } });
export const createSection = (data) => api.post("/sections", data);
export const archiveSection = (id) => api.delete(`/sections/${id}`);
export const getSection = (id) => api.get(`/sections/${id}`);
