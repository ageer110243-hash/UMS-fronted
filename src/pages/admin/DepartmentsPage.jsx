import { useCallback, useEffect, useState } from "react";
import { getDepartments, createDepartment, archiveDepartment } from "../../api/departments";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

const emptyForm = { code: "", name: "", description: "" };
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState("Active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // 1. List mangwana (status badle to dobara chalta hai)
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getDepartments(status);
      setDepartments(res.data.departments);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load departments");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  // 2. Form ke inputs: name ke hisaab se sahi field badalta hai
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // 3. Naya department banana
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createDepartment(form);
      setForm(emptyForm);
      setShowForm(false);
      load(); // list dobara mangwao
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create department");
    } finally {
      setSaving(false);
    }
  };

  // 4. Archive karna
  const handleArchive = async (dept) => {
    if (!window.confirm(`Archive ${dept.name}?`)) return;
    try {
      await archiveDepartment(dept._id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not archive department");
    }
  };

  const columns = [
    { header: "Code", render: (d) => <span className="font-semibold">{d.code}</span> },
    { header: "Name", render: (d) => d.name },
    { header: "Head (HOD)", render: (d) => d.headUserId?.name || "Not assigned" },
    { header: "Status", render: (d) => <StatusChip status={d.status} /> },
    {
      header: "",
      render: (d) =>
        d.status === "Active" && (
          <button
            onClick={() => handleArchive(d)}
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
        <h1 className="text-2xl font-bold text-slate-900">Departments</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add department"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Code
            <input name="code" value={form.code} onChange={handleChange} placeholder="CS" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Name
            <input name="name" value={form.name} onChange={handleChange} placeholder="Computer Science" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
            Description (optional)
            <input name="description" value={form.description} onChange={handleChange} className={inputClass} />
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
              {saving ? "Saving..." : "Save department"}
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
              status === s ? "bg-indigo-600 text-white" : "bg-white text-slate-700 border border-slate-300"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : departments.length === 0 ? (
        <EmptyState message={`No ${status.toLowerCase()} departments found`} />
      ) : (
        <DataTable columns={columns} rows={departments} />
      )}
    </div>
  );
}