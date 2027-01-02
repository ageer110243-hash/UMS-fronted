import { useCallback, useEffect, useState } from "react";
import { getSections } from "../../api/sections";
import { getSessions, createSession, setSessionStatus } from "../../api/sessions";
import { useAuth } from "../../context/AuthContext";
import { formatDateTime, formatTime } from "../../utils/format";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

const emptyForm = { startAt: "", endAt: "", topic: "", room: "", meetingLink: "" };
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function SessionsPage() {
  const { user } = useAuth();
  const myId = user._id || user.id;

  const [sections, setSections] = useState([]);
  const [sectionId, setSectionId] = useState("");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // 1. Mere sections (dropdown), pehla khud chun lo
  useEffect(() => {
    const loadSections = async () => {
      try {
        const res = await getSections(undefined, myId);
        setSections(res.data.sections);
        if (res.data.sections.length > 0) setSectionId(res.data.sections[0]._id);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load sections");
      }
    };
    loadSections();
  }, [myId]);

  // 2. Chune hue section ke sessions
  const load = useCallback(async () => {
    if (!sectionId) return;
    setLoading(true);
    setError("");
    try {
      const res = await getSessions({ sectionId });
      setSessions(res.data.sessions);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load sessions");
    } finally {
      setLoading(false);
    }
  }, [sectionId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // 3. Naya session (datetime-local ko ISO banao taake timezone sahi rahe)
  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.startAt || !form.endAt) {
      setFormError("Start and end time are required");
      return;
    }
    setSaving(true);
    try {
      await createSession({
        sectionId,
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
        topic: form.topic,
        room: form.room,
        meetingLink: form.meetingLink,
      });
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create session");
    } finally {
      setSaving(false);
    }
  };

  // 4. Complete ya Cancel
  const handleComplete = async (s) => {
    try {
      await setSessionStatus(s._id, "Completed");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update session");
    }
  };

  const handleCancel = async (s) => {
    const reason = window.prompt("Reason for cancelling this session?");
    if (!reason) return;
    try {
      await setSessionStatus(s._id, "Cancelled", reason);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel session");
    }
  };

  const columns = [
    {
      header: "When",
      render: (s) => (
        <span className="whitespace-nowrap">
          {formatDateTime(s.startAt)} to {formatTime(s.endAt)}
        </span>
      ),
    },
    { header: "Topic", render: (s) => s.topic || "-" },
    { header: "Room", render: (s) => s.room || "-" },
    {
      header: "Status",
      render: (s) => (
        <div className="flex flex-col gap-1">
          <StatusChip status={s.status} />
          {s.cancelReason && <span className="text-xs text-slate-600">{s.cancelReason}</span>}
        </div>
      ),
    },
    {
      header: "",
      render: (s) =>
        s.status === "Planned" && (
          <div className="flex gap-2">
            <button
              onClick={() => handleComplete(s)}
              className="whitespace-nowrap rounded-lg border border-green-300 px-3 py-1.5 text-sm font-medium text-green-800 hover:bg-green-50"
            >
              Mark completed
            </button>
            <button
              onClick={() => handleCancel(s)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-50"
            >
              Cancel
            </button>
          </div>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Schedule</h1>
        {sectionId && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
          >
            {showForm ? "Close" : "Add session"}
          </button>
        )}
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium sm:max-w-md">
        Section
        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={inputClass}>
          {sections.length === 0 && <option value="">No sections assigned</option>}
          {sections.map((s) => (
            <option key={s._id} value={s._id}>
              {s.courseId?.code} section {s.sectionCode} ({s.termId?.name})
            </option>
          ))}
        </select>
      </label>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Starts
            <input type="datetime-local" name="startAt" value={form.startAt} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Ends
            <input type="datetime-local" name="endAt" value={form.endAt} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
            Topic
            <input name="topic" value={form.topic} onChange={handleChange} placeholder="Introduction" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Room
            <input name="room" value={form.room} onChange={handleChange} placeholder="R5" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Meeting link (online, optional)
            <input name="meetingLink" value={form.meetingLink} onChange={handleChange} className={inputClass} />
          </label>
          {formError && (
            <div className="sm:col-span-2">
              <ErrorMessage message={formError} />
            </div>
          )}
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-lg bg-indigo-600 px-6 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save session"}
            </button>
          </div>
        </form>
      )}

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : !sectionId ? (
        <EmptyState message="You are not assigned to any section yet" />
      ) : sessions.length === 0 ? (
        <EmptyState message="No sessions for this section yet" />
      ) : (
        <DataTable columns={columns} rows={sessions} />
      )}
    </div>
  );
}