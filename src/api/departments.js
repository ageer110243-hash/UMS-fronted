import api from "./client";

export const getDepartments = (status = "Active") =>
  api.get("/departments", { params: { status } });
export const createDepartment = (data) => api.post("/departments", data);
export const updateDepartment = (id, data) => api.put(`/departments/${id}`, data);
export const archiveDepartment = (id) => api.delete(`/departments/${id}`);
