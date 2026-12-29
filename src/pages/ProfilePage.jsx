import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, updatePassword } from "../api/auth";
import PageBanner from "../components/PageBanner";
import { roleLabel } from "../utils/menu";

const inputClass =
  "h-11 rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200";

function Notice({ message }) {
  if (!message) return null;
  return (
    <p
      role={message.type === "error" ? "alert" : "status"}
      className={`rounded-lg p-3 text-sm font-medium ${
        message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-50 text-red-800"
      }`}
    >
      {message.text}
    </p>
  );
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  const [profile, setProfile] = useState({ name: user.name || "", phone: user.phone || "" });
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
  const [pwMsg, setPwMsg] = useState(null);
  const [savingPw, setSavingPw] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await updateProfile(profile);
      await refreshUser(); // navbar me naya naam
      setProfileMsg({ type: "success", text: res.data.message });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.response?.data?.message || "Could not update profile" });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    setPwMsg(null);
    try {
      const res = await updatePassword(pw);
      setPw({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
      setPwMsg({ type: "success", text: res.data.message });
    } catch (err) {
      setPwMsg({ type: "error", text: err.response?.data?.message || "Could not update password" });
    } finally {
      setSavingPw(false);
    }
  };

  const info = [
    ["Institutional ID", user.institutionalId],
    ["Email", user.email],
    ["Role", roleLabel[user.role]],
    ["Status", user.status],
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageBanner title="My profile" subtitle={user.email} />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Account ki maloomat */}
        <form
          onSubmit={handleProfile}
          className="flex flex-col gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Account</h2>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            {info.map(([label, value]) => (
              <div key={label}>
                <dt className="text-slate-600">{label}</dt>
                <dd className="font-semibold text-slate-900">{value || "-"}</dd>
              </div>
            ))}
          </dl>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Full name
            <input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Phone
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className={inputClass}
            />
          </label>

          <Notice message={profileMsg} />
          <button
            type="submit"
            disabled={savingProfile}
            className="h-11 rounded-lg bg-indigo-600 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {savingProfile ? "Saving..." : "Save changes"}
          </button>
        </form>

        {/* Password badalna */}
        <form
          onSubmit={handlePassword}
          className="flex flex-col gap-4 rounded-xl border border-indigo-100 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Change password</h2>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Current password
            <input
              type="password"
              autoComplete="current-password"
              value={pw.oldPassword}
              onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            New password (min 8 characters)
            <input
              type="password"
              autoComplete="new-password"
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              value={pw.confirmNewPassword}
              onChange={(e) => setPw({ ...pw, confirmNewPassword: e.target.value })}
              className={inputClass}
            />
          </label>

          <Notice message={pwMsg} />
          <button
            type="submit"
            disabled={savingPw}
            className="h-11 rounded-lg bg-indigo-600 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {savingPw ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}