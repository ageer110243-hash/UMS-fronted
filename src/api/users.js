import api from "./client";

export const getUsers = (role) => api.get("/auth/users", { params: { role } });
export const createUser = (data) => api.post("/auth/users", data);
export const setUserStatus = (id, status) =>
  api.patch(`/auth/users/${id}/status`, { status });
export const setUserDepartment = (id, departmentId) =>
  api.patch(`/auth/users/${id}/department`, { departmentId });