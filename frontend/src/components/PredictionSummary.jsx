import { AlertCircle, CheckCircle2, ChevronRight, Gauge, HelpCircle, Lightbulb } from "lucide-react";
import { formatPercent, uncertaintyText } from "../lib/metrics";
import RiskBadge from "./RiskBadge";

export default function PredictionSummary({ prediction }) {
  if (!prediction) {
    return <p className="text-sm text-slate-600">No prediction record is stored for this batch.</p>;
  }

  const probPercent = Math.round(prediction.probability * 100);
  const probColor =
    prediction.riskLevel === "SPOILED"
      ? "bg-red-500"
      : prediction.riskLevel === "AT_RISK"
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <div className="space-y-5">
      {/* Risk classification header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-3">
        <div className="flex items-center gap-2">
          <RiskBadge level={prediction.riskLevel} />
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium tracking-wide text-slate-600 uppercase">
            {prediction.pipeline || "Demo Preview"}
          </span>
        </div>
        <span className="text-xs text-slate-500">
          {prediction.createdAt ? `Generated on ${prediction.createdAt}` : "Simulated in browser"}
        </span>
      </div>

      {/* Metrics breakdown: Probability & Uncertainty */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-emerald-900 uppercase">
              Spoilage Probability
            </span>
            <span className="text-xs font-bold text-forest">{probPercent}%</span>
          </div>
          <p className="mt-1 text-2xl font-bold tracking-tight text-forest">
            {formatPercent(prediction.probability)}
          </p>
          {/* Visual probability bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-emerald-200/50">
            <div
              className={`h-full transition-all duration-500 ${probColor}`}
              style={{ width: `${Math.max(5, probPercent)}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-emerald-950/70">
            Probability represents the likelihood of active grain deterioration.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-700 uppercase">
              Uncertainty Estimate
            </span>
            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
              ±{(prediction.uncertainty * 100).toFixed(0)}%
            </span>
          </div>
          <p className="mt-1 text-2xl font-bold tracking-tight text-forest">
            ±{prediction.uncertainty.toFixed(2)}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-700">
            {uncertaintyText(prediction.uncertainty)}
          </p>
          <p className="mt-2 text-[11px] text-slate-500">
            Uncertainty reflects prediction variability (distinct from probability score).
          </p>
        </div>
      </div>

      {/* Contributing Factors */}
      <div>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-emerald-700" />
          <h3 className="text-sm font-semibold text-forest">Contributing Risk Factors</h3>
        </div>
        <div className="mt-2.5 space-y-2">
          {prediction.factors && prediction.factors.length > 0 ? (
            prediction.factors.map((factor, index) => (
              <div
                key={index}
                className="flex items-start gap-2.5 rounded-lg border border-emerald-100 bg-white p-3 text-xs sm:text-sm"
              >
                <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                <div>
                  <p className="font-semibold text-forest">{factor.name}</p>
                  <p className="text-slate-600">{factor.detail}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500">No abnormal environmental factors flagged.</p>
          )}
        </div>
      </div>

      {/* Image Analysis Metadata */}
      {prediction.imageMetadata && (
        <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-blue-900 uppercase">
              Visual Image Inspection
            </span>
            <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-800">
              Analyzed via FastAPI
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">File</span>
              <span className="font-medium text-slate-800 truncate block">{prediction.imageMetadata.filename || "Uploaded Grain Photo"}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Dimensions</span>
              <span className="font-medium text-slate-800">{prediction.imageMetadata.width} × {prediction.imageMetadata.height} px</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Format</span>
              <span className="font-medium text-slate-800">{prediction.imageMetadata.format || "JPEG"}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Size</span>
              <span className="font-medium text-slate-800">{Math.round((prediction.imageMetadata.size_bytes || 0) / 1024)} KB</span>
            </div>
          </div>
        </div>
      )}

      {/* Recommended Actions */}
      <div>
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-forest">Recommended Actions</h3>
        </div>
        <ul className="mt-2.5 space-y-2">
          {prediction.actions && prediction.actions.length > 0 ? (
            prediction.actions.map((action, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs sm:text-sm text-slate-700"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{action}</span>
              </li>
            ))
          ) : (
            <li className="text-xs text-slate-500">Standard monitoring protocol recommended.</li>
          )}
        </ul>
      </div>

      {/* Audit Pipeline Footer */}
      <div className={`rounded-lg p-2.5 text-[11px] border ${
        prediction.source === "live_ai_service"
          ? "bg-blue-50/60 text-blue-900 border-blue-200"
          : "bg-emerald-50/50 text-emerald-900 border-emerald-100/60"
      }`}>
        <p>
          <span className="font-semibold">Inference Pipeline:</span>{" "}
          {prediction.source === "live_ai_service"
            ? "Live inference via FastAPI (http://localhost:8000/predict). Note: Running demonstration baseline heuristic as CNN checkpoint is pending Phase 9 training."
            : prediction.source === "preview"
            ? "Local browser calculation based on input storage parameters."
            : "Sample demonstration record for system evaluation."}
        </p>
      </div>
    </div>
  );
}
