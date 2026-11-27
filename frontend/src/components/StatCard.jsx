export default function StatCard({ label, value, hint, icon: Icon, tone = "default" }) {
  const tones = {
    default: "bg-emerald-50 text-emerald-800 border-emerald-100",
    healthy: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    info: "bg-sky-50 text-sky-700 border-sky-200",
  };

  return (
    <article className="flex items-start justify-between rounded-xl border border-emerald-100 bg-white p-4.5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-emerald-900/70 uppercase">{label}</p>
        <p className="text-2xl font-bold tracking-tight text-forest">{value}</p>
        {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
      </div>
      {Icon ? (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tones[tone] || tones.default}`}>
          <Icon className="h-5 w-5" />
        </div>
      ) : null}
    </article>
  );
}
