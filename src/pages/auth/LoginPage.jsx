import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { homeByRole } from "../../utils/menu";

const features = ["Registration", "Attendance", "Results"];

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // pehle se login ho to apne dashboard par bhej do
  if (!authLoading && user) {
    return <Navigate to={homeByRole[user.role]} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const loggedInUser = await login(email, password);
      navigate(homeByRole[loggedInUser.role], { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none " +
    "focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Brand panel: mobile par upar, desktop par left */}
      <div className="relative flex flex-col justify-center gap-3 overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-10 text-white md:flex-1 md:gap-4 md:p-16">
        <p className="text-sm font-semibold tracking-widest text-violet-100">UMS</p>
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">
          University Management System
        </h1>
        <p className="hidden max-w-md text-lg text-violet-100 sm:block">
          Registration, attendance and results in one place for students,
          professors and staff.
        </p>
        <div className="mt-2 hidden gap-2.5 md:flex">
          {features.map((f) => (
            <span key={f} className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold">
              {f}
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -top-16 right-16 h-44 w-44 rounded-full bg-white/10" />
      </div>

      {/* Form side */}
      <div className="flex flex-1 items-center justify-center bg-[#F5F7FF] px-4 py-8 md:p-12">
        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-indigo-100 bg-white p-6 shadow-lg shadow-indigo-100 sm:p-8"
        >
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Sign in</h2>
            <p className="mt-1 text-sm text-slate-600">
              Use your university email and password.
            </p>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-900">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-900">
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-lg bg-indigo-600 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}