import { useCallback, useEffect, useState } from "react";
import {
  getAcademicYears,
  createAcademicYear,
  setAcademicYearStatus,
} from "../../api/academicYears";
import { formatDate } from "../../utils/format";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

const emptyForm = { name: "", startDate: "", endDate: "" };
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function AcademicYearsPage() {
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // 1. List mangwana
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAcademicYears();
      setAcademicYears(res.data.academicYears);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load academic years");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // 2. Naya academic year banana
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createAcademicYear(form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create academic year");
    } finally {
      setSaving(false);
    }
  };

  // 3. Status badalna (Planned, Active, Closed)
  const handleStatus = async (id, status) => {
    try {
      await setAcademicYearStatus(id, status);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  };

  const columns = [
    { header: "Name", render: (y) => <span className="font-semibold">{y.name}</span> },
    { header: "Start", render: (y) => formatDate(y.startDate) },
    { header: "End", render: (y) => formatDate(y.endDate) },
    {
      header: "Status",
      render: (y) => (
        <select
          value={y.status}
          onChange={(e) => handleStatus(y._id, e.target.value)}
          aria-label={`Status of ${y.name}`}
          className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
        >
          <option>Planned</option>
          <option>Active</option>
          <option>Closed</option>
        </select>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Academic years</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add academic year"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
            Name
            <input name="name" value={form.name} onChange={handleChange} placeholder="2026-2027" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Start date
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            End date
            <input type="date" name="endDate" value={form.endDate} onChange={handleChange} className={inputClass} />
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
              {saving ? "Saving..." : "Save academic year"}
            </button>
          </div>
        </form>
      )}

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : academicYears.length === 0 ? (
        <EmptyState message="No academic years found" />
      ) : (
        <DataTable columns={columns} rows={academicYears} />
      )}
    </div>
  );
}