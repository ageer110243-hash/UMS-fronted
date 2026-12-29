import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { menuByRole, roleLabel } from "../utils/menu";

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
const items = [...(menuByRole[user.role] || []), { label: "Profile", path: "/profile" }];
  return (
    <>
      {/* mobile par menu khula ho to peeche ka andhera */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 shrink-0 transform bg-gradient-to-b from-indigo-900 to-indigo-950 p-4 transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-400 font-bold text-indigo-950">
            U
          </span>
          <span className="text-lg font-bold text-white">UMS {roleLabel[user.role]}</span>
        </div>

        <nav className="flex flex-col gap-1">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? "bg-white text-indigo-900" : "text-indigo-100 hover:bg-white/10"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}