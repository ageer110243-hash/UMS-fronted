export default function PageBanner({ title, subtitle, tag }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-5 text-white">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-violet-100">{subtitle}</p>}
      </div>
      {tag && (
        <span className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold">
          {tag}
        </span>
      )}
    </div>
  );
}