import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeByRole } from "../utils/menu";

export default function NotFoundPage() {
  const { user } = useAuth();
  const home = user ? homeByRole[user.role] : "/login"; // login ho to apne dashboard par

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5F7FF] px-6 text-center">
      <p className="text-6xl font-bold text-indigo-600">404</p>
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="max-w-sm text-slate-600">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to={home}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
      >
        {user ? "Go to dashboard" : "Go to sign in"}
      </Link>
    </div>
  );
}