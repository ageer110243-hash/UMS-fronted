import api from "./client";

export const getCourses = (status = "Active", departmentId) =>
  api.get("/courses", { params: { status, departmentId } });
export const createCourse = (data) => api.post("/courses", data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data);
export const archiveCourse = (id) => api.delete(`/courses/${id}`);