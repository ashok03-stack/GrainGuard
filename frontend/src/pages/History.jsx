import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Boxes,
  Calendar,
  Clock,
  FileText,
  Filter,
  History as HistoryIcon,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react";
import Button, { buttonClass } from "../components/Button";
import ConditionChart from "../components/ConditionChart";
import DataTable from "../components/DataTable";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import PredictionSummary from "../components/PredictionSummary";
import RiskBadge from "../components/RiskBadge";
import SampleBanner from "../components/SampleBanner";
import { grainTypes } from "../data/sampleData";
import { useStore } from "../context/Store";
import { formatNumber, formatPercent, readingsFor } from "../lib/metrics";

export default function History() {
  const { batches, readings, predictions } = useStore();
  const [params] = useSearchParams();

  const [query, setQuery] = useState(params.get("code") || "");
  const [grainType, setGrainType] = useState("All");
  const [risk, setRisk] = useState("All");
  const [selectedId, setSelectedId] = useState(params.get("batch") || batches[0]?.id || "");

  const rows = useMemo(() => {
    return batches
      .map((batch) => ({
        batch,
        prediction: predictions.find((item) => item.batchId === batch.id) ?? null,
        readingsCount: readings.filter((r) => r.batchId === batch.id).length,
      }))
      .filter(({ batch, prediction }) => {
        const queryTerm = query.trim().toLowerCase();
        const codeMatch =
          !queryTerm ||
          batch.code.toLowerCase().includes(queryTerm) ||
          batch.location.toLowerCase().includes(queryTerm);
        const grainMatch = grainType === "All" || batch.grainType === grainType;
        const riskMatch =
          risk === "All" || (prediction?.riskLevel ?? "NONE") === risk;
        return codeMatch && grainMatch && riskMatch;
      });
  }, [batches, predictions, readings, query, grainType, risk]);

  const selected = rows.find((row) => row.batch.id === selectedId) ?? rows[0] ?? null;
  const historyReadings = selected ? readingsFor(readings, selected.batch.id) : [];

  function clearFilters() {
    setQuery("");
    setGrainType("All");
    setRiskFilter("All");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batch Audit &amp; Historical Records"
        description="Search past predictions, trace sensor telemetry trends, and review quality inspections over time."
      />

      <SampleBanner message="Historical Audit Trail &amp; Sensor Telemetry Logs" />

      {/* Search and Filters Section */}
      <section className="rounded-xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 items-end">
          <Field label="Search Batch / Location">
            <div className="relative">
              <input
                className={`${inputClass} pl-9`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. RCE-2408 or Karnal"
              />
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </Field>

          <Field label="Grain Type">
            <select
              className={inputClass}
              value={grainType}
              onChange={(event) => setGrainType(event.target.value)}
            >
              <option value="All">All Grains</option>
              {grainTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Risk Status Indicator">
            <select
              className={inputClass}
              value={risk}
              onChange={(event) => setRisk(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="HEALTHY">Healthy</option>
              <option value="AT_RISK">At-Risk</option>
              <option value="SPOILED">Spoiled</option>
              <option value="NONE">No Prediction Recorded</option>
            </select>
          </Field>

          <div>
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setGrainType("All");
                setRisk("All");
              }}
              className="w-full"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </Button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-emerald-50 pt-2 text-xs text-slate-500">
          <span>
            Matched <strong className="text-forest">{rows.length}</strong> batch history files
          </span>
          <span className="text-emerald-700 font-medium">Click row to inspect environmental trajectory</span>
        </div>
      </section>

      {/* History Records Table */}
      <DataTable
        rowKey="id"
        rows={rows.map(({ batch, prediction, readingsCount }) => ({
          ...batch,
          prediction,
          readingsCount,
        }))}
        activeId={selected?.batch.id}
        onRow={(row) => setSelectedId(row.id)}
        empty="No historical records matched your query."
        columns={[
          {
            key: "code",
            header: "Batch Code",
            render: (row) => (
              <div className="font-semibold text-forest flex items-center gap-2">
                <Boxes className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{row.code}</span>
              </div>
            ),
          },
          { key: "grainType", header: "Grain Type" },
          { key: "location", header: "Storage Bay / Location" },
          { key: "storageDate", header: "Stored Since" },
          {
            key: "readingsCount",
            header: "Telemetry Logs",
            render: (row) => (
              <span className="text-xs text-slate-600 font-medium">
                {row.readingsCount} logs
              </span>
            ),
          },
          {
            key: "probability",
            header: "Spoilage Probability",
            render: (row) =>
              row.prediction ? (
                <span className="font-semibold text-forest">
                  {formatPercent(row.prediction.probability)}
                </span>
              ) : (
                <span className="text-xs text-slate-400">—</span>
              ),
          },
          {
            key: "risk",
            header: "Status Indicator",
            render: (row) => <RiskBadge level={row.prediction?.riskLevel} />,
          },
        ]}
      />

      {/* Selected Batch Deep Dive */}
      {selected ? (
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Left: Historical Telemetry Graph & Readings */}
          <article className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-50 pb-3">
              <div>
                <span className="text-xs font-semibold text-leaf uppercase tracking-wider">
                  Environmental History
                </span>
                <h2 className="text-base font-bold text-forest">{selected.batch.code} Conditions</h2>
              </div>
              <Link
                to={`/reports?batch=${selected.batch.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-leaf hover:underline"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Full Audit Report</span>
              </Link>
            </div>

            <ConditionChart readings={historyReadings} />

            <div className="border-t border-emerald-50 pt-3">
              <h3 className="text-xs font-bold text-forest uppercase tracking-wider mb-2">
                Logged Sensor Timeline
              </h3>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {historyReadings.length > 0 ? (
                  historyReadings.map((reading) => (
                    <div
                      key={reading.id}
                      className="flex items-center justify-between rounded-lg bg-emerald-50/40 px-3 py-1.5 text-xs text-slate-700"
                    >
                      <span className="font-semibold text-forest">{reading.recordedAt}</span>
                      <span>{formatNumber(reading.temperature)} °C</span>
                      <span>{formatNumber(reading.humidity, 0)}% RH</span>
                      <span className="font-medium text-emerald-800">
                        {formatNumber(reading.moisture)}% moisture
                      </span>
                      <span className="text-slate-500">{reading.durationDays} days</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No logs on file.</p>
                )}
              </div>
            </div>
          </article>

          {/* Right: Last Assessed Diagnostic Explanation */}
          <article className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-50 pb-3">
              <div>
                <span className="text-xs font-semibold text-leaf uppercase tracking-wider">
                  Historical Evaluation
                </span>
                <h2 className="text-base font-bold text-forest">Diagnostic Summary</h2>
              </div>
              <RiskBadge level={selected.prediction?.riskLevel} />
            </div>

            <PredictionSummary prediction={selected.prediction} />
          </article>
        </section>
      ) : null}
    </div>
  );
}
