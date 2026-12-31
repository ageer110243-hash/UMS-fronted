import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSections } from "../../api/sections";
import { useAuth } from "../../context/AuthContext";
import { formatSchedule } from "../../utils/format";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

export default function MySectionsPage() {
  const { user } = useAuth();
  const myId = user._id || user.id;

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSections(undefined, myId);
        setSections(res.data.sections);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load sections");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [myId]);
const columns = [
  { header: "Course", render: (s) => `${s.courseId?.code} ${s.courseId?.title}` },
  { header: "Section", render: (s) => s.sectionCode },
  {
    header: "Term",
    render: (s) => <span className="whitespace-nowrap">{s.termId?.name}</span>,
  },
  {
    header: "Schedule",
    render: (s) =>
      s.schedule.length > 0
        ? s.schedule.map((x, i) => (
            <div key={i} className="whitespace-nowrap">
              {x.day} {x.startTime}-{x.endTime}
            </div>
          ))
        : "-",
  },
  { header: "Students", render: (s) => `${s.enrolledCount} / ${s.capacity}` },
  { header: "Status", render: (s) => <StatusChip status={s.status} /> },
  {
    header: "",
    render: (s) => (
      <Link
        to={`/professor/sections/${s._id}`}
        className="inline-block whitespace-nowrap rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
      >
        View roster
      </Link>
    ),
  },
];
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold text-slate-900">My sections</h1>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : sections.length === 0 ? (
        <EmptyState message="You are not assigned to any section yet" />
      ) : (
        <DataTable columns={columns} rows={sections} />
      )}
    </div>
  );
}