export const inputClass =
  "w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm text-forest transition-colors placeholder:text-slate-400 outline-none focus:border-leaf focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50 disabled:text-slate-500";

export default function Field({ label, error, hint, children }) {
  return (
    <label className="block text-sm">
      {label ? <span className="font-medium text-forest">{label}</span> : null}
      <div className={label ? "mt-1.5" : ""}>{children}</div>
      {hint && !error ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}
