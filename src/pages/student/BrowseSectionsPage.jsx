import { useCallback, useEffect, useState } from "react";
import { getSections } from "../../api/sections";
import { enroll } from "../../api/enrollments";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

export default function BrowseSectionsPage() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(null); // { type: "success" ya "error", text }
  const [busyId, setBusyId] = useState(null);   // kis section ka button abhi chal raha hai

  const load = useCallback(async () => {
    try {
      const res = await getSections();
      setSections(res.data.sections);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load sections");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRegister = async (section) => {
    setBusyId(section._id);
    setMessage(null);
    try {
      const res = await enroll(section._id);
      setMessage({ type: "success", text: res.data.message });
    } catch (err) {
      // backend ka message seedha dikhao, jaise "Section is full"
      setMessage({ type: "error", text: err.response?.data?.message || "Could not register" });
    } finally {
      setBusyId(null);
      load(); // seats dobara mangwao
    }
  };

  const columns = [
    { header: "Course", render: (s) => `${s.courseId?.code} ${s.courseId?.title}` },
    { header: "Section", render: (s) => s.sectionCode },
    { header: "Term", render: (s) => s.termId?.name },
    { header: "Seats", render: (s) => `${s.enrolledCount} / ${s.capacity}` },
    { header: "Status", render: (s) => s.status },
    {
      header: "",
      render: (s) =>
        s.status === "Full" ? (
          <button disabled className="h-9 rounded-lg bg-slate-200 px-4 text-sm font-semibold text-slate-600">
            Full
          </button>
        ) : (
          <button
            onClick={() => handleRegister(s)}
            disabled={busyId === s._id}
            className="h-9 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busyId === s._id ? "Registering..." : "Register"}
          </button>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold text-slate-900">Register for sections</h1>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-lg p-3 text-sm font-medium ${
            message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </p>
      )}

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : sections.length === 0 ? (
        <EmptyState message="No sections found" />
      ) : (
        <DataTable columns={columns} rows={sections} />
      )}
    </div>
  );
}