import PageBanner from "../../components/PageBanner";
import { useAuth } from "../../context/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();
  return <PageBanner title="Admin dashboard" subtitle={`Welcome back, ${user.name}`} />;
}