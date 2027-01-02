import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import LoginPage from "../pages/auth/LoginPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import StudentDashboard from "../pages/student/StudentDashboard";
import ProfessorDashboard from "../pages/professor/ProfessorDashboard";
import HodDashboard from "../pages/hod/HodDashboard";
import DirectorDashboard from "../pages/director/DirectorDashboard";
import NotFoundPage from "../pages/NotFoundPage";
import DepartmentsPage from "../pages/admin/DepartmentsPage";
import ProgramsPage from "../pages/admin/ProgramsPage";
import CoursesPage from "../pages/admin/CoursesPage";
import AcademicYearsPage from "../pages/admin/AcademicYearsPage";
import TermsPage from "../pages/admin/TermsPage";
import SectionsPage from "../pages/admin/SectionsPage";
import UsersPage from "../pages/admin/UsersPage";
import BrowseSectionsPage from "../pages/student/BrowseSectionsPage";
import MyEnrollmentsPage from "../pages/student/MyEnrollmentsPage";
import ProfilePage from "../pages/ProfilePage";
import RosterPage from "../pages/professor/RosterPage";
import MySectionsPage from "../pages/professor/MySectionsPage";
import SessionsPage from "../pages/professor/SessionsPage";
import TimetablePage from "../pages/student/TimetablePage";


export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/profile" element={<ProfilePage />} /> 
          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/departments" element={<DepartmentsPage />} />
             <Route path="/admin/programs" element={<ProgramsPage />} />
             <Route path="/admin/courses" element={<CoursesPage />} />
             <Route path="/admin/academic-years" element={<AcademicYearsPage />} />
             <Route path="/admin/terms" element={<TermsPage />} />
            <Route path="/admin/sections" element={<SectionsPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
             

          </Route>
         <Route element={<RoleRoute roles={["student"]} />}>
           <Route path="/profile" element={<ProfilePage />} /> 
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/sections" element={<BrowseSectionsPage />} />
          <Route path="/student/enrollments" element={<MyEnrollmentsPage />} />
          <Route path="/student/timetable" element={<TimetablePage />} />
          </Route>
          <Route element={<RoleRoute roles={["professor"]} />}>
            <Route path="/professor" element={<ProfessorDashboard />} />
            <Route path="/profile" element={<ProfilePage />} /> 
             <Route path="/professor/sections" element={<MySectionsPage />} />
            <Route path="/professor/sections/:sectionId" element={<RosterPage />} />
            <Route path="/professor/schedule" element={<SessionsPage />} />
          </Route>

          <Route element={<RoleRoute roles={["hod"]} />}>
            <Route path="/hod" element={<HodDashboard />} />
          </Route>
          <Route element={<RoleRoute roles={["director"]} />}>
            <Route path="/director" element={<DirectorDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}