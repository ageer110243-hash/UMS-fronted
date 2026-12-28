import { useCallback, useEffect, useState } from "react";
import { getUsers, createUser, setUserStatus, setUserDepartment } from "../../api/users";
import { getDepartments } from "../../api/departments";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

const ROLES = ["admin", "director", "hod", "professor", "student"];
const STATUSES = ["Active", "Pending", "Suspended", "Locked", "Archived"];
const NEEDS_DEPARTMENT = ["hod", "professor", "student"];

const emptyForm = {
  institutionalId: "",
  name: "",
  email: "",
  password: "",
  role: "student",
  departmentId: "",
};
const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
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
      const res = await getUsers(roleFilter || undefined);
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    load();
  }, [load]);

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

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const body = { ...form };
      if (!body.departmentId) delete body.departmentId; // khali id backend ko mat bhejo
      await createUser(body);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create user");
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await setUserStatus(id, status);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  };

  const handleDepartment = async (id, departmentId) => {
    if (!departmentId) return;
    try {
      await setUserDepartment(id, departmentId);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not assign department");
    }
  };

  const selectClass = "rounded-lg border border-slate-300 px-2 py-1 text-sm";

  const columns = [
    { header: "ID", render: (u) => <span className="font-semibold">{u.institutionalId}</span> },
    { header: "Name", render: (u) => u.name },
    { header: "Email", render: (u) => u.email },
    {
      header: "Role",
      render: (u) => (
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
          {u.role}
        </span>
      ),
    },
    {
      header: "Department",
      render: (u) =>
        NEEDS_DEPARTMENT.includes(u.role) ? (
          <select
            aria-label={`Department of ${u.name}`}
            value={u.departmentId?._id || ""}
            onChange={(e) => handleDepartment(u._id, e.target.value)}
            className={selectClass}
          >
            <option value="">Not assigned</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        ) : (
          "-"
        ),
    },
    {
      header: "Status",
      render: (u) => (
        <select
          aria-label={`Status of ${u.name}`}
          value={u.status}
          onChange={(e) => handleStatus(u._id, e.target.value)}
          className={selectClass}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="h-11 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? "Close" : "Add user"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Institutional ID
            <input name="institutionalId" value={form.institutionalId} onChange={handleChange} placeholder="STU-003" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Full name
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password (min 8 characters)
            <input type="password" name="password" value={form.password} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Role
            <select name="role" value={form.role} onChange={handleChange} className={inputClass}>
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          {NEEDS_DEPARTMENT.includes(form.role) && (
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Department (optional)
              <select name="departmentId" value={form.departmentId} onChange={handleChange} className={inputClass}>
                <option value="">Not assigned</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
          )}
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
              {saving ? "Saving..." : "Save user"}
            </button>
          </div>
        </form>
      )}

      <label className="flex items-center gap-3 text-sm font-medium">
        Show role
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 rounded-lg border border-slate-300 px-3"
        >
          <option value="">All</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : users.length === 0 ? (
        <EmptyState message="No users found" />
      ) : (
        <DataTable columns={columns} rows={users} />
      )}
    </div>
  );
}