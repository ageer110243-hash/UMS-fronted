import api from "./client";

export const getUsers = (role) => api.get("/auth/users", { params: { role } });