import api from "./client";

export const login = (email, password) => api.post("/auth/login", { email, password });
export const logout = () => api.post("/auth/logout");
export const getMe = () => api.get("/auth/me");
export const updatePassword = (data) => api.put("/auth/update-password", data);
export const updateProfile = (data) =>
  api.put("/auth/profile", data);
