import { useEffect, useState } from "react";
import PageBanner from "../../components/PageBanner";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { useAuth } from "../../context/AuthContext";
import { getUsers } from "../../api/users";
import { getDepartments } from "../../api/departments";
import { getCourses } from "../../api/courses";
import { getSections } from "../../api/sections";

const cardStyles = {
  indigo: "bg-indigo-50 border-indigo-200 border-t-indigo-500 text-indigo-700",
  emerald: "bg-emerald-50 border-emerald-200 border-t-emerald-500 text-emerald-700",
  amber: "bg-amber-50 border-amber-200 border-t-amber-500 text-amber-700",
  sky: "bg-sky-50 border-sky-200 border-t-sky-500 text-sky-700",
};

function StatCard({ label, value, color }) {
  return (
    <div className={`rounded-xl border border-t-4 p-5 ${cardStyles[color]}`}>
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <p className="mt-1.5 text-3xl font-bold">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [u, d, c, s] = await Promise.all([
          getUsers(),
          getDepartments(),
          getCourses("Active"),
          getSections(),
        ]);
        setStats({
          users: u.data.users.length,
          departments: d.data.departments.length,
          courses: c.data.courses.length,
          openSections: s.data.sections.filter((x) => x.status === "Open").length,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard");
      }
    };
    load();
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <PageBanner title="Admin dashboard" subtitle={`Welcome back, ${user.name}`} />
      {error && <ErrorMessage message={error} />}
      {!stats && !error && <Loader />}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Users" value={stats.users} color="indigo" />
          <StatCard label="Departments" value={stats.departments} color="emerald" />
          <StatCard label="Active courses" value={stats.courses} color="amber" />
          <StatCard label="Open sections" value={stats.openSections} color="sky" />
        </div>
      )}
    </div>
  );
}