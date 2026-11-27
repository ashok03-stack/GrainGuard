import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldCheck,
  Warehouse,
} from "lucide-react";
import Button from "../components/Button";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import PredictionSummary from "../components/PredictionSummary";
import RiskBadge from "../components/RiskBadge";
import SampleBanner from "../components/SampleBanner";
import { useStore } from "../context/Store";
import {
  formatNumber,
  formatPercent,
  latestReading,
  predictionFor,
  readingsFor,
  uncertaintyText,
} from "../lib/metrics";

function generateReportText(batch, reading, prediction) {
  const timestamp = new Date().toISOString().replace("T", " ").slice(0, 19);
  const lines = [
    "============================================================",
    "       AGRIGRAIN GUARD - GRAIN SPOILAGE AUDIT REPORT       ",
    "============================================================",
    `Generated at: ${timestamp}`,
    "System Status: Phase 2 Client Demonstration (Sample Heuristic)",
    "",
    "1. BATCH IDENTIFICATION",
    "------------------------------------------------------------",
    `Batch Code       : ${batch.code}`,
    `Grain Type       : ${batch.grainType}`,
    `Storage Facility : ${batch.location}`,
    `Storage Date     : ${batch.storageDate}`,
    "",
    "2. LATEST ENVIRONMENTAL READINGS",
    "------------------------------------------------------------",
  ];

  if (reading) {
    lines.push(
      `Recorded Date    : ${reading.recordedAt}`,
      `Temperature      : ${formatNumber(reading.temperature)} °C (Safe limit: < 25°C)`,
      `Relative Humidity: ${formatNumber(reading.humidity, 0)}% (Safe limit: < 65%)`,
      `Moisture Content : ${formatNumber(reading.moisture)}% (Critical limit: < 14%)`,
      `Storage Duration : ${reading.durationDays} days`,
    );
  } else {
    lines.push("No environmental readings currently logged.");
  }

  lines.push("", "3. SPOILAGE RISK DIAGNOSTIC", "------------------------------------------------------------");

  if (prediction) {
    lines.push(
      `Risk Level       : ${prediction.riskLevel}`,
      `Probability      : ${formatPercent(prediction.probability)}`,
      `Uncertainty      : ±${prediction.uncertainty.toFixed(2)} (${uncertaintyText(prediction.uncertainty)})`,
      "Note: Uncertainty reflects metric spread and is not identical to probability.",
      `Evaluation Model : ${prediction.pipeline || "Demonstration preview"}`,
      "",
      "4. CONTRIBUTING RISK FACTORS",
      "------------------------------------------------------------",
    );

    if (prediction.factors && prediction.factors.length > 0) {
      prediction.factors.forEach((f) => {
        lines.push(`* ${f.name}: ${f.detail}`);
      });
    } else {
      lines.push("No elevated risk factors detected.");
    }

    lines.push(
      "",
      "5. RECOMMENDED AGRONOMIC ACTIONS",
      "------------------------------------------------------------",
    );

    if (prediction.actions && prediction.actions.length > 0) {
      prediction.actions.forEach((a, i) => {
        lines.push(`${i + 1}. ${a}`);
      });
    } else {
      lines.push("Maintain standard aeration and regular inspection intervals.");
    }
  } else {
    lines.push("No prediction records stored for this batch.");
  }

  lines.push(
    "",
    "============================================================",
    "       END OF GRAIN SPOILAGE EARLY-WARNING REPORT           ",
    "============================================================",
  );

  return lines.join("\n");
}

function generateCSV(batch, readings) {
  const headers = ["BatchCode", "RecordedAt", "Temperature_C", "Humidity_Percent", "Moisture_Percent", "DurationDays"];
  const rows = readings.map((r) => [
    batch.code,
    r.recordedAt,
    r.temperature,
    r.humidity,
    r.moisture,
    r.durationDays,
  ]);
  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
}

export default function Reports() {
  const { batches, readings, predictions } = useStore();
  const [params] = useSearchParams();

  const [batchId, setBatchId] = useState(params.get("batch") || batches[0]?.id || "");
  const [copied, setCopied] = useState(false);

  const batch = batches.find((item) => item.id === batchId) ?? null;
  const reading = batch ? latestReading(readings, batch.id) : null;
  const prediction = batch ? predictionFor(predictions, batch.id) : null;
  const history = batch ? readingsFor(readings, batch.id) : [];

  function downloadTextReport() {
    if (!batch) return;
    const content = generateReportText(batch, reading, prediction);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Grain-Spoilage-Report-${batch.code}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadCSV() {
    if (!batch || history.length === 0) return;
    const content = generateCSV(batch, history);
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Telemetry-${batch.code}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function copyReport() {
    if (!batch) return;
    const content = generateReportText(batch, reading, prediction);
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title="Inspection &amp; Audit Reports"
          description="Generate structured quality reports, export telemetry data, and print facility audit certificates."
        />

        <SampleBanner message="Quality Inspection &amp; Spoilage Audit Report Generator" />

        {/* Report Download Interface Bar */}
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-emerald-100 bg-white p-4.5 shadow-xs">
          <div className="min-w-64 flex-1">
            <Field label="Select Batch to Audit">
              <div className="relative">
                <select
                  className={`${inputClass} pl-9 font-medium`}
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                >
                  {batches.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} · {item.grainType} ({item.location})
                    </option>
                  ))}
                </select>
                <Warehouse className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-emerald-700" />
              </div>
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={downloadTextReport} disabled={!batch}>
              <Download className="h-4 w-4" />
              <span>Download Report (.txt)</span>
            </Button>

            <Button
              variant="secondary"
              onClick={downloadCSV}
              disabled={!batch || history.length === 0}
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              <span>Telemetry (.csv)</span>
            </Button>

            <Button variant="secondary" onClick={copyReport} disabled={!batch}>
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </>
              )}
            </Button>

            <Button variant="secondary" onClick={() => window.print()} disabled={!batch}>
              <Printer className="h-4 w-4 text-slate-700" />
              <span>Print / PDF</span>
            </Button>
          </div>
        </section>
      </div>

      {/* Structured Report Preview Sheet */}
      {batch ? (
        <article className="rounded-2xl border border-emerald-100 bg-white p-6 md:p-8 shadow-xs space-y-6">
          {/* Official Report Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-100 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-leaf" />
                <span className="text-xs font-bold tracking-widest text-emerald-800 uppercase">
                  AgriGrain Guard Quality Certificate
                </span>
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-forest">
                {batch.code}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Audit Record Ref: AGR-{batch.id.slice(0, 8).toUpperCase()} · Phase 2 Diagnostic Evaluation
              </p>
            </div>
            <div className="text-right">
              <RiskBadge level={prediction?.riskLevel} />
              <p className="mt-2 text-xs text-slate-500">
                {prediction?.createdAt ? `Evaluation Date: ${prediction.createdAt}` : "Pending Evaluation"}
              </p>
            </div>
          </div>

          {/* 1. Batch & Storage Environment Overview */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-leaf mb-3">
              1. Storage &amp; Intake Parameters
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 rounded-xl bg-mist p-4 text-xs">
              <div>
                <span className="block text-slate-500">Grain Species</span>
                <strong className="text-sm text-forest">{batch.grainType}</strong>
              </div>
              <div>
                <span className="block text-slate-500">Storage Facility</span>
                <strong className="text-sm text-forest">{batch.location}</strong>
              </div>
              <div>
                <span className="block text-slate-500">Intake Storage Date</span>
                <strong className="text-sm text-forest">{batch.storageDate}</strong>
              </div>
              <div>
                <span className="block text-slate-500">Logged Telemetry Records</span>
                <strong className="text-sm text-forest">{history.length} data points</strong>
              </div>
            </div>
          </section>

          {/* 2. Latest Telemetry Snapshot */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-leaf mb-3">
              2. Environmental Telemetry Snapshot
            </h3>
            {reading ? (
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 rounded-xl border border-emerald-100 p-4 text-xs">
                <div>
                  <span className="block text-slate-500">Ambient Temperature</span>
                  <span className="text-lg font-bold text-forest">
                    {formatNumber(reading.temperature)} °C
                  </span>
                  <span className="text-[11px] text-slate-500 block">Threshold: &lt; 25°C</span>
                </div>
                <div>
                  <span className="block text-slate-500">Relative Humidity</span>
                  <span className="text-lg font-bold text-forest">
                    {formatNumber(reading.humidity, 0)}%
                  </span>
                  <span className="text-[11px] text-slate-500 block">Threshold: &lt; 65% RH</span>
                </div>
                <div>
                  <span className="block text-slate-500">Grain Moisture Content</span>
                  <span
                    className={`text-lg font-bold ${
                      reading.moisture >= 15
                        ? "text-red-700"
                        : reading.moisture >= 14
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {formatNumber(reading.moisture)}%
                  </span>
                  <span className="text-[11px] text-slate-500 block">Threshold: &lt; 14%</span>
                </div>
                <div>
                  <span className="block text-slate-500">Elapsed Storage</span>
                  <span className="text-lg font-bold text-forest">{reading.durationDays} Days</span>
                  <span className="text-[11px] text-slate-500 block">Read on {reading.recordedAt}</span>
                </div>
              </div>
            ) : (
              <div className="rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-500">
                No telemetry readings recorded for this batch.
              </div>
            )}
          </section>

          {/* 3. Spoilage Prediction & Diagnostic Explanation */}
          <section className="border-t border-emerald-100 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-leaf mb-3">
              3. Spoilage Risk Diagnostic &amp; Contributing Factors
            </h3>
            <PredictionSummary prediction={prediction} />
          </section>

          {/* 4. Quality Auditor Signoff Block */}
          <section className="border-t border-emerald-100 pt-6">
            <div className="grid gap-6 sm:grid-cols-2 text-xs text-slate-600">
              <div>
                <p className="font-semibold text-forest">Verification Statement:</p>
                <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                  This report summarizes automated environmental sensor readings and client-side spoilage risk classification. Phase 2 verification system generated.
                </p>
              </div>
              <div className="sm:text-right border-t border-dashed border-slate-200 pt-2 sm:border-0 sm:pt-0">
                <span className="block font-semibold text-forest">Facility Inspector Signature:</span>
                <span className="inline-block mt-4 border-b border-slate-400 w-48 text-center text-[10px] text-slate-400">
                  Storage Operations Lead
                </span>
              </div>
            </div>
          </section>
        </article>
      ) : (
        <div className="rounded-xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-500">
          No batch selected. Register a batch to view its inspection report.
        </div>
      )}
    </div>
  );
}
