export const homeByRole = {
  admin: "/admin",
  director: "/director",
  hod: "/hod",
  professor: "/professor",
  student: "/student",
};

export const roleLabel = {
  admin: "Admin",
  director: "Director",
  hod: "HOD",
  professor: "Professor",
  student: "Student",
};

export const menuByRole = {
  admin: [
    { label: "Dashboard", path: "/admin" },
    { label: "Users", path: "/admin/users" },
    { label: "Departments", path: "/admin/departments" },
    { label: "Programs", path: "/admin/programs" },
    { label: "Courses", path: "/admin/courses" },
    { label: "Academic years", path: "/admin/academic-years" },
    { label: "Terms", path: "/admin/terms" },
    { label: "Sections", path: "/admin/sections" },
  ],
  student: [
    { label: "Dashboard", path: "/student" },
    { label: "Register for sections", path: "/student/sections" },
    { label: "My enrollments", path: "/student/enrollments" },
    { label: "Timetable", path: "/student/timetable" },
  ],
  professor: [
    { label: "Dashboard", path: "/professor" },
    { label: "My sections", path: "/professor/sections" },
    { label: "Schedule", path: "/professor/schedule" },
  ],
  hod: [{ label: "Dashboard", path: "/hod" }],
  director: [{ label: "Dashboard", path: "/director" }],
};