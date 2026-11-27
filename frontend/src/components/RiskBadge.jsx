import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from "lucide-react";

const labels = {
  HEALTHY: "Healthy",
  AT_RISK: "At-Risk",
  SPOILED: "Spoiled",
  LOW: "Healthy (Low)",
  MEDIUM: "At-Risk (Med)",
  HIGH: "High Risk",
  CRITICAL: "Critical Spoilage",
};

const styles = {
  HEALTHY: "bg-emerald-100 text-emerald-800 border-emerald-200",
  LOW: "bg-emerald-100 text-emerald-800 border-emerald-200",
  AT_RISK: "bg-amber-100 text-amber-900 border-amber-200",
  MEDIUM: "bg-amber-100 text-amber-900 border-amber-200",
  HIGH: "bg-orange-100 text-orange-900 border-orange-200",
  SPOILED: "bg-red-100 text-red-900 border-red-200",
  CRITICAL: "bg-red-100 text-red-900 border-red-200",
};

const icons = {
  HEALTHY: CheckCircle2,
  LOW: CheckCircle2,
  AT_RISK: AlertTriangle,
  MEDIUM: AlertTriangle,
  HIGH: AlertTriangle,
  SPOILED: XCircle,
  CRITICAL: XCircle,
};

export default function RiskBadge({ level }) {
  if (!level) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
        <HelpCircle className="h-3 w-3" />
        No prediction
      </span>
    );
  }

  const Icon = icons[level] || HelpCircle;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[level] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {labels[level] || level}
    </span>
  );
}
