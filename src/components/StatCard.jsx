const cardStyles = {
  indigo: "bg-indigo-50 border-indigo-200 border-t-indigo-500 text-indigo-700",
  emerald: "bg-emerald-50 border-emerald-200 border-t-emerald-500 text-emerald-700",
  amber: "bg-amber-50 border-amber-200 border-t-amber-500 text-amber-700",
  sky: "bg-sky-50 border-sky-200 border-t-sky-500 text-sky-700",
};

export default function StatCard({ label, value, color = "indigo" }) {
  return (
    <div className={`rounded-xl border border-t-4 p-5 ${cardStyles[color]}`}>
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <p className="mt-1.5 text-3xl font-bold">{value}</p>
    </div>
  );
}