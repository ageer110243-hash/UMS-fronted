import { useCallback, useEffect, useState } from "react";
import { getCourses, createCourse, archiveCourse } from "../../api/courses";
import { getDepartments } from "../../api/departments";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

const emptyForm = {
  code: "",
  title: "",
  description: "",
  creditHours: "3",
  departmentId: "",
  prerequisiteCourseIds: [],
};
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);             // table ki list
  const [activeCourses, setActiveCourses] = useState([]); // prerequisites ke checkboxes
  const [departments, setDepartments] = useState([]);     // department ke dropdown
  const [status, setStatus] = useState("Active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // 1. Table ki list (status badle to dobara)
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getCourses(status);
      setCourses(res.data.courses);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load courses");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  // 2. Sirf Active courses, checkboxes ke liye (Archived course prerequisite nahi ban sakta)
  const loadActiveCourses = useCallback(async () => {
    try {
      const res = await getCourses("Active");
      setActiveCourses(res.data.courses);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load courses");
    }
  }, []);

  useEffect(() => {
    loadActiveCourses();
  }, [loadActiveCourses]);

  // 3. Departments, sirf ek baar
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const res = await getDepartments();
        setDepartments(res.data.departments);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load departments");
      }
    };
    loadDepartments();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Checkbox: id array me nahi hai to jod do, hai to hata do
  const togglePrerequisite = (id) => {
    setForm((f) => ({
      ...f,
      prerequisiteCourseIds: f.prerequisiteCourseIds.includes(id)
        ? f.prerequisiteCourseIds.filter((x) => x !== id)
        : [...f.prerequisiteCourseIds, id],
    }));
  };

  // 4. Naya course banana
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createCourse(form);
      setForm(emptyForm);
      setShowForm(false);
      load();
      loadActiveCourses(); // naya course agle course ka prerequisite ban sake
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create course");
    } finally {
      setSaving(false);
    }
  };

  // 5. Archive karna
  const handleArchive = async (course) => {
    if (!window.confirm(`Archive ${course.code}?`)) return;
    try {
      await archiveCourse(course._id);
      load();
      loadActiveCourses();
    } catch (err) {
      setError(err.response?.data?.message || "Could not archive course");
    }
  };

  const columns = [
    { header: "Code", render: (c) => <span className="font-semibold">{c.code}</span> },
    { header: "Title", render: (c) => c.title },
    { header: "Department", render: (c) => c.departmentId?.name || "-" },
    { header: "Credits", render: (c) => c.creditHours },
    {
      header: "Prerequisites",
      render: (c) =>
        c.prerequisiteCourseIds.length > 0
          ? c.prerequisiteCourseIds.map((p) => p.code).join(", ")
          : "None",
    },
    { header: "Status", render: (c) => <StatusChip status={c.status} /> },
    {
      header: "",
      render: (c) =>
        c.status === "Active" && (
          <button
            onClick={() => handleArchive(c)}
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
        <h1 className="text-2xl font-bold text-slate-900">Courses</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add course"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Code
            <input name="code" value={form.code} onChange={handleChange} placeholder="CS101" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Title
            <input name="title" value={form.title} onChange={handleChange} placeholder="Programming Fundamentals" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Department
            <select name="departmentId" value={form.departmentId} onChange={handleChange} className={inputClass}>
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Credit hours
            <input type="number" min="1" name="creditHours" value={form.creditHours} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
            Description (optional)
            <input name="description" value={form.description} onChange={handleChange} className={inputClass} />
          </label>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium">Prerequisites (optional)</legend>
            {activeCourses.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">No courses yet</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {activeCourses.map((c) => (
                  <label key={c._id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.prerequisiteCourseIds.includes(c._id)}
                      onChange={() => togglePrerequisite(c._id)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                    {c.code}
                  </label>
                ))}
              </div>
            )}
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
              {saving ? "Saving..." : "Save course"}
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-2">
        {["Active", "Archived"].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              status === s ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : courses.length === 0 ? (
        <EmptyState message={`No ${status.toLowerCase()} courses found`} />
      ) : (
        <DataTable columns={columns} rows={courses} />
      )}
    </div>
  );
}