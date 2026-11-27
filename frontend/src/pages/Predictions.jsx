import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  FileText,
  Filter,
  RotateCcw,
  ScanSearch,
  Search,
  Sparkles,
} from "lucide-react";
import Button, { buttonClass } from "../components/Button";
import DataTable from "../components/DataTable";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import PredictionSummary from "../components/PredictionSummary";
import RiskBadge from "../components/RiskBadge";
import SampleBanner from "../components/SampleBanner";
import { grainTypes } from "../data/sampleData";
import { useStore } from "../context/Store";
import { formatPercent } from "../lib/metrics";

export default function Predictions() {
  const { batches, predictions } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [grainFilter, setGrainFilter] = useState("All");

  // Combine predictions with their associated batch metadata
  const rows = useMemo(() => {
    return predictions
      .filter((prediction) => batches.some((b) => b.id === prediction.batchId))
      .map((prediction) => ({
        ...prediction,
        batch: batches.find((b) => b.id === prediction.batchId),
      }))
      .filter((row) => {
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !query ||
          row.batch.code.toLowerCase().includes(query) ||
          row.batch.location.toLowerCase().includes(query);

        const matchesRisk = riskFilter === "All" || row.riskLevel === riskFilter;
        const matchesGrain = grainFilter === "All" || row.batch.grainType === grainFilter;

        return matchesSearch && matchesRisk && matchesGrain;
      });
  }, [batches, predictions, searchQuery, riskFilter, grainFilter]);

  const [selectedId, setSelectedId] = useState(rows[0]?.id || "");
  const selected = rows.find((r) => r.id === selectedId) || rows[0] || null;

  function clearFilters() {
    setSearchQuery("");
    setRiskFilter("All");
    setGrainFilter("All");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Spoilage Predictions &amp; Risk Insights"
        description="Comprehensive diagnostic risk models evaluating spoilage probability, uncertainty, contributing factors, and agronomic interventions."
        action={
          <Link to="/detection" className={buttonClass("primary")}>
            <ScanSearch className="h-4 w-4" />
            <span>New Prediction Assessment</span>
          </Link>
        }
      />

      <SampleBanner message="Demonstration Predictions with Multi-Factor Risk Decomposition" />

      {/* Filter and Search Controls */}
      <section className="rounded-xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 items-end">
          <Field label="Search by Batch">
            <div className="relative">
              <input
                className={`${inputClass} pl-9`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search batch or location..."
              />
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </Field>

          <Field label="Risk Classification">
            <select
              className={inputClass}
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All">All Risk Levels</option>
              <option value="HEALTHY">Healthy</option>
              <option value="AT_RISK">At-Risk</option>
              <option value="SPOILED">Spoiled</option>
            </select>
          </Field>

          <Field label="Grain Type">
            <select
              className={inputClass}
              value={grainFilter}
              onChange={(e) => setGrainFilter(e.target.value)}
            >
              <option value="All">All Grain Types</option>
              {grainTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <div>
            <Button variant="secondary" onClick={clearFilters} className="w-full">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </Button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-emerald-50 pt-2 text-xs text-slate-500">
          <span>
            Showing <strong className="text-forest">{rows.length}</strong> evaluated batches
          </span>
          <span className="text-emerald-700 font-medium">Click row to inspect full explanation</span>
        </div>
      </section>

      {/* Main Grid: Prediction List Table + Deep Dive Explanation Card */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Prediction Table (Left Column) */}
        <div className="xl:col-span-7">
          <DataTable
            rowKey="id"
            rows={rows}
            activeId={selected?.id}
            onRow={(row) => setSelectedId(row.id)}
            empty="No predictions match the active filter criteria."
            columns={[
              {
                key: "batch",
                header: "Batch Code",
                render: (row) => (
                  <div>
                    <span className="font-semibold text-forest">{row.batch.code}</span>
                    <span className="block text-xs text-slate-500">{row.batch.grainType}</span>
                  </div>
                ),
              },
              {
                key: "probability",
                header: "Spoilage Probability",
                render: (row) => (
                  <div className="space-y-1">
                    <span className="font-bold text-forest">{formatPercent(row.probability)}</span>
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full ${
                          row.riskLevel === "SPOILED"
                            ? "bg-red-500"
                            : row.riskLevel === "AT_RISK"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                        style={{ width: `${Math.round(row.probability * 100)}%` }}
                      />
                    </div>
                  </div>
                ),
              },
              {
                key: "uncertainty",
                header: "Uncertainty",
                render: (row) => (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700 font-medium">
                    ±{row.uncertainty.toFixed(2)}
                  </span>
                ),
              },
              {
                key: "risk",
                header: "Classification",
                render: (row) => <RiskBadge level={row.riskLevel} />,
              },
              {
                key: "createdAt",
                header: "Date",
                render: (row) => <span className="text-xs text-slate-500">{row.createdAt}</span>,
              },
            ]}
          />
        </div>

        {/* Selected Prediction Detailed Card (Right Column) */}
        <section className="xl:col-span-5">
          {selected ? (
            <article className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-50 pb-3">
                <div>
                  <span className="text-xs font-semibold text-leaf uppercase tracking-wider">
                    Diagnostic Report
                  </span>
                  <h2 className="text-xl font-bold text-forest">{selected.batch.code}</h2>
                  <p className="text-xs text-slate-500">
                    {selected.batch.grainType} · {selected.batch.location} (Stored {selected.batch.storageDate})
                  </p>
                </div>
                <RiskBadge level={selected.riskLevel} />
              </div>

              {/* Full Prediction Explanation Component */}
              <PredictionSummary prediction={selected} />

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 border-t border-emerald-50 pt-3">
                <Link
                  to={`/reports?batch=${selected.batch.id}`}
                  className={`w-full ${buttonClass("secondary")}`}
                >
                  <FileText className="h-4 w-4 text-emerald-700" />
                  <span>View Report</span>
                </Link>
                <Link
                  to={`/monitoring?batch=${selected.batch.id}`}
                  className={`w-full ${buttonClass("secondary")}`}
                >
                  <Activity className="h-4 w-4 text-emerald-700" />
                  <span>Telemetry</span>
                </Link>
              </div>
            </article>
          ) : (
            <div className="rounded-xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-500">
              Select a batch prediction from the list to inspect factors and actions.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
