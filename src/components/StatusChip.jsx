const styles = {
  Active: "bg-green-100 text-green-800",
  Open: "bg-green-100 text-green-800",
  Enrolled: "bg-green-100 text-green-800",
  Full: "bg-amber-100 text-amber-800",
  Planned: "bg-sky-100 text-sky-800",
  Archived: "bg-red-100 text-red-800",
  Closed: "bg-red-100 text-red-800",
  Cancelled: "bg-red-100 text-red-800",
  Dropped: "bg-red-100 text-red-800",
  Completed: "bg-green-100 text-green-800",
};

export default function StatusChip({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status}
    </span>
  );
}