import { useCallback, useEffect, useState } from "react";
import { getTerms, createTerm, setTermStatus } from "../../api/terms";
import { getAcademicYears } from "../../api/academicYears";
import { formatDate } from "../../utils/format";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  academicYearId: "",
  name: "",
  startDate: "",
  endDate: "",
  registrationStart: "",
  registrationEnd: "",
  resultPublishDate: "",
};
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function TermsPage() {
  const [terms, setTerms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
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
      const res = await getTerms();
      setTerms(res.data.terms);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load terms");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // dropdown ke liye academic years (Closed year me term nahi ban sakti)
  useEffect(() => {
    const loadYears = async () => {
      try {
        const res = await getAcademicYears();
        setAcademicYears(res.data.academicYears.filter((y) => y.status !== "Closed"));
      } catch (err) {
        setError(err.response?.data?.message || "Could not load academic years");
      }
    };
    loadYears();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createTerm(form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create term");
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await setTermStatus(id, status);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  };

  const columns = [
    { header: "Term", render: (t) => <span className="font-semibold">{t.name}</span> },
    { header: "Academic year", render: (t) => t.academicYearId?.name || "-" },
    { header: "Term dates", render: (t) => `${formatDate(t.startDate)} to ${formatDate(t.endDate)}` },
    {
      header: "Registration",
      render: (t) => `${formatDate(t.registrationStart)} to ${formatDate(t.registrationEnd)}`,
    },
    {
      header: "Status",
      render: (t) => (
        <select
          value={t.status}
          onChange={(e) => handleStatus(t._id, e.target.value)}
          aria-label={`Status of ${t.name}`}
          className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
        >
          <option>Planned</option>
          <option>Active</option>
          <option>Closed</option>
        </select>
      ),
    },
  ];

  const dateField = (name, label, optional) => (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      {optional && <span className="text-slate-500"> (optional)</span>}
      <input type="date" name={name} value={form[name]} onChange={handleChange} className={inputClass} />
    </label>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Terms</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add term"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Academic year
            <select name="academicYearId" value={form.academicYearId} onChange={handleChange} className={inputClass}>
              <option value="">Select academic year</option>
              {academicYears.map((y) => (
                <option key={y._id} value={y._id}>
                  {y.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Term name
            <input name="name" value={form.name} onChange={handleChange} placeholder="Spring 2027" className={inputClass} />
          </label>
          {dateField("startDate", "Term start")}
          {dateField("endDate", "Term end")}
          {dateField("registrationStart", "Registration opens")}
          {dateField("registrationEnd", "Registration closes")}
          {dateField("resultPublishDate", "Result publish date", true)}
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
              {saving ? "Saving..." : "Save term"}
            </button>
          </div>
        </form>
      )}

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : terms.length === 0 ? (
        <EmptyState message="No terms found" />
      ) : (
        <DataTable columns={columns} rows={terms} />
      )}
    </div>
  );
}