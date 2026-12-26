import { useAuth } from "../context/AuthContext";

export default function Navbar({ onMenu }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-indigo-100 bg-white px-4 md:px-8">
      {/* hamburger: sirf mobile par */}
      <button
        onClick={onMenu}
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <span className="hidden md:block" />

      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-700">{user.name}</span>
        <button
          onClick={logout}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Logout
        </button>
      </div>
    </header>
  );
}