import { useCallback, useEffect, useState } from "react";
import { getPrograms, createProgram, archiveProgram } from "../../api/programs";
import { getDepartments } from "../../api/departments";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

const emptyForm = {
  code: "",
  name: "",
  departmentId: "",
  degreeLevel: "BS",
  durationYears: "4",
};
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function ProgramsPage() {
  const [programs, setPrograms] = useState([]);       // table ki list
  const [departments, setDepartments] = useState([]); // form ke dropdown ke liye
  const [status, setStatus] = useState("Active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // 1. Programs ki list (status badle to dobara)
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPrograms(status);
      setPrograms(res.data.programs);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load programs");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  // 2. Departments ki list, sirf ek baar (dropdown ke liye)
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

  // 3. Naya program banana
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createProgram(form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create program");
    } finally {
      setSaving(false);
    }
  };

  // 4. Archive karna
  const handleArchive = async (program) => {
    if (!window.confirm(`Archive ${program.name}?`)) return;
    try {
      await archiveProgram(program._id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not archive program");
    }
  };

  const columns = [
    { header: "Code", render: (p) => <span className="font-semibold">{p.code}</span> },
    { header: "Name", render: (p) => p.name },
    { header: "Department", render: (p) => p.departmentId?.name || "-" },
    { header: "Degree", render: (p) => p.degreeLevel },
    { header: "Years", render: (p) => p.durationYears },
    { header: "Status", render: (p) => <StatusChip status={p.status} /> },
    {
      header: "",
      render: (p) =>
        p.status === "Active" && (
          <button
            onClick={() => handleArchive(p)}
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
        <h1 className="text-2xl font-bold text-slate-900">Programs</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add program"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Code
            <input name="code" value={form.code} onChange={handleChange} placeholder="BSIT" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Name
            <input name="name" value={form.name} onChange={handleChange} placeholder="BS Information Technology" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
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
            Degree level
            <select name="degreeLevel" value={form.degreeLevel} onChange={handleChange} className={inputClass}>
              <option value="BS">BS</option>
              <option value="MS">MS</option>
              <option value="PhD">PhD</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Duration (years)
            <input type="number" min="1" name="durationYears" value={form.durationYears} onChange={handleChange} className={inputClass} />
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
              {saving ? "Saving..." : "Save program"}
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
      ) : programs.length === 0 ? (
        <EmptyState message={`No ${status.toLowerCase()} programs found`} />
      ) : (
        <DataTable columns={columns} rows={programs} />
      )}
    </div>
  );
}