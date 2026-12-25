import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeByRole } from "../utils/menu";

export default function RoleRoute({ roles }) {
  const { user } = useAuth();

  // role match nahi: apne hi page par wapas bhej do
  if (!roles.includes(user.role)) {
    return <Navigate to={homeByRole[user.role]} replace />;
  }
  return <Outlet />;
}