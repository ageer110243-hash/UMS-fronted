import { useCallback, useEffect, useState } from "react";
import { getSections, createSection, archiveSection } from "../../api/sections";
import { getCourses } from "../../api/courses";
import { getTerms } from "../../api/terms";
import { getUsers } from "../../api/users";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const newSlot = () => ({ day: "Mon", startTime: "09:00", endTime: "10:30", room: "" });
const emptyForm = {
  courseId: "",
  termId: "",
  sectionCode: "",
  capacity: "40",
  deliveryMode: "On-campus",
  professorIds: [],
  schedule: [newSlot()],
};
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function SectionsPage() {
  const [sections, setSections] = useState([]);
  const [courses, setCourses] = useState([]);
  const [terms, setTerms] = useState([]);
  const [professors, setProfessors] = useState([]);
  const [tab, setTab] = useState("Current"); // Current ya Archived
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getSections(tab === "Archived" ? "Archived" : undefined);
      setSections(res.data.sections);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load sections");
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  // form ke dropdowns aur checkboxes ke liye, sirf ek baar
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [c, t, p] = await Promise.all([
          getCourses("Active"),
          getTerms(),
          getUsers("professor"),
        ]);
        setCourses(c.data.courses);
        setTerms(t.data.terms.filter((x) => x.status !== "Closed"));
        setProfessors(p.data.users.filter((u) => u.status === "Active"));
      } catch (err) {
        setError(err.response?.data?.message || "Could not load form options");
      }
    };
    loadOptions();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleProfessor = (id) =>
    setForm((f) => ({
      ...f,
      professorIds: f.professorIds.includes(id)
        ? f.professorIds.filter((x) => x !== id)
        : [...f.professorIds, id],
    }));

  // schedule ke slots
  const updateSlot = (index, field, value) =>
    setForm((f) => ({
      ...f,
      schedule: f.schedule.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));
  const addSlot = () => setForm((f) => ({ ...f, schedule: [...f.schedule, newSlot()] }));
  const removeSlot = (index) =>
    setForm((f) => ({ ...f, schedule: f.schedule.filter((_, i) => i !== index) }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createSection(form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create section");
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (section) => {
    if (!window.confirm(`Archive ${section.courseId?.code} section ${section.sectionCode}?`)) return;
    try {
      await archiveSection(section._id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not archive section");
    }
  };

  const columns = [
    {
      header: "Course",
      render: (s) => (
        <span>
          <span className="font-semibold">{s.courseId?.code}</span> {s.courseId?.title}
        </span>
      ),
    },
    { header: "Section", render: (s) => s.sectionCode },
    { header: "Term", render: (s) => s.termId?.name || "-" },
    { header: "Seats", render: (s) => `${s.enrolledCount} / ${s.capacity}` },
    {
      header: "Schedule",
      render: (s) =>
        s.schedule.length > 0
          ? s.schedule.map((x) => `${x.day} ${x.startTime}-${x.endTime}`).join(", ")
          : "-",
    },
    {
      header: "Professors",
      render: (s) => s.professorIds.map((p) => p.name).join(", ") || "Not assigned",
    },
    { header: "Status", render: (s) => <StatusChip status={s.status} /> },
    {
      header: "",
      render: (s) =>
        s.status !== "Archived" && (
          <button
            onClick={() => handleArchive(s)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-50"
          >
            Archive
          </button>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Sections</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add section"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Course
            <select name="courseId" value={form.courseId} onChange={handleChange} className={inputClass}>
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.code} {c.title}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Term
            <select name="termId" value={form.termId} onChange={handleChange} className={inputClass}>
              <option value="">Select term</option>
              {terms.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Section code
            <input name="sectionCode" value={form.sectionCode} onChange={handleChange} placeholder="A" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Capacity (seats)
            <input type="number" min="1" name="capacity" value={form.capacity} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
            Delivery mode
            <select name="deliveryMode" value={form.deliveryMode} onChange={handleChange} className={inputClass}>
              <option>On-campus</option>
              <option>Online</option>
              <option>Hybrid</option>
            </select>
          </label>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium">Professors</legend>
            {professors.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">No active professors</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {professors.map((p) => (
                  <label key={p._id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.professorIds.includes(p._id)}
                      onChange={() => toggleProfessor(p._id)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                    {p.name}
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium">Weekly schedule</legend>
            <div className="mt-2 flex flex-col gap-3">
              {form.schedule.map((slot, i) => (
                <div key={i} className="grid grid-cols-2 gap-3 rounded-lg bg-indigo-50 p-3 md:grid-cols-5">
                  <select
                    aria-label="Day"
                    value={slot.day}
                    onChange={(e) => updateSlot(i, "day", e.target.value)}
                    className={inputClass}
                  >
                    {DAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  <input
                    type="time"
                    aria-label="Start time"
                    value={slot.startTime}
                    onChange={(e) => updateSlot(i, "startTime", e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="time"
                    aria-label="End time"
                    value={slot.endTime}
                    onChange={(e) => updateSlot(i, "endTime", e.target.value)}
                    className={inputClass}
                  />
                  <input
                    aria-label="Room"
                    placeholder="Room"
                    value={slot.room}
                    onChange={(e) => updateSlot(i, "room", e.target.value)}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => removeSlot(i)}
                    className="h-11 rounded-lg border border-red-200 bg-white text-sm font-medium text-red-800 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addSlot}
              className="mt-3 rounded-lg border border-indigo-300 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Add time slot
            </button>
          </fieldset>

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
              {saving ? "Saving..." : "Save section"}
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-2">
        {["Current", "Archived"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              tab === t ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : sections.length === 0 ? (
        <EmptyState message={`No ${tab.toLowerCase()} sections found`} />
      ) : (
        <DataTable columns={columns} rows={sections} />
      )}
    </div>
  );
}