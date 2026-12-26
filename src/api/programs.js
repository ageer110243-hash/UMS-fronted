import api from "./client";

export const getPrograms = (status = "Active", departmentId) =>
  api.get("/programs", { params: { status, departmentId } });
export const createProgram = (data) => api.post("/programs", data);
export const updateProgram = (id, data) => api.put(`/programs/${id}`, data);
export const archiveProgram = (id) => api.delete(`/programs/${id}`);