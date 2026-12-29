import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../../components/PageBanner";
import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { useAuth } from "../../context/AuthContext";
import { getMyEnrollments } from "../../api/enrollments";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyEnrollments("Enrolled");
        setEnrollments(res.data.enrollments);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard");
      }
    };
    load();
  }, []);

  const credits = (enrollments || []).reduce(
    (sum, e) => sum + (e.sectionId?.courseId?.creditHours || 0),
    0
  );

  return (
    <div className="flex flex-col gap-5">
      <PageBanner title="Student dashboard" subtitle={`Welcome back, ${user.name}`} />

      {error && <ErrorMessage message={error} />}
      {!enrollments && !error && <Loader />}

      {enrollments && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Enrolled courses" value={enrollments.length} color="indigo" />
            <StatCard label="Credit hours" value={credits} color="emerald" />
          </div>
          <Link
            to="/student/sections"
            className="w-fit rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            Register for sections
          </Link>
        </>
      )}
    </div>
  );
}