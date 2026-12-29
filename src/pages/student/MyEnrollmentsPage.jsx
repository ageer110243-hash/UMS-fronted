import { useCallback, useEffect, useState } from "react";
import { getMyEnrollments, dropEnrollment } from "../../api/enrollments";
import { formatDate } from "../../utils/format";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

export default function MyEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [status, setStatus] = useState("Enrolled"); // Enrolled ya Dropped
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getMyEnrollments(status);
      setEnrollments(res.data.enrollments);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load enrollments");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDrop = async (enrollment) => {
    const course = enrollment.sectionId?.courseId;
    if (!window.confirm(`Drop ${course?.code}?`)) return;
    try {
      await dropEnrollment(enrollment._id);
      load();
    } catch (err) {
      // backend ka message, jaise "The add/drop period is over"
      setError(err.response?.data?.message || "Could not drop");
    }
  };

  // kul credit hours (sirf Enrolled tab me dikhayenge)
  const totalCredits = enrollments.reduce(
    (sum, e) => sum + (e.sectionId?.courseId?.creditHours || 0),
    0
  );

  const columns = [
    {
      header: "Course",
      render: (e) => `${e.sectionId?.courseId?.code} ${e.sectionId?.courseId?.title}`,
    },
    { header: "Section", render: (e) => e.sectionId?.sectionCode },
    { header: "Term", render: (e) => e.sectionId?.termId?.name },
    { header: "Credits", render: (e) => e.sectionId?.courseId?.creditHours },
    { header: "Enrolled on", render: (e) => formatDate(e.enrolledAt) },
    { header: "Status", render: (e) => <StatusChip status={e.status} /> },
    {
      header: "",
      render: (e) =>
        e.status === "Enrolled" && (
          <button
            onClick={() => handleDrop(e)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-50"
          >
            Drop
          </button>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">My enrollments</h1>
        {status === "Enrolled" && (
          <span className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-sm font-semibold text-indigo-800">
            Total credit hours: {totalCredits}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {["Enrolled", "Dropped"].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              status === s
                ? "bg-indigo-600 text-white"
                : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : enrollments.length === 0 ? (
        <EmptyState message={`No ${status.toLowerCase()} courses`} />
      ) : (
        <DataTable columns={columns} rows={enrollments} />
      )}
    </div>
  );
}