import { useAuth } from "../../context/AuthContext";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-indigo-700">Welcome {user.name} (Admin)</h1>
      <button onClick={logout} className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-white">
        Logout
      </button>
    </div>
  );
}