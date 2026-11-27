import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Activity,
  CheckCircle2,
  Clock,
  Droplets,
  Gauge,
  Plus,
  Thermometer,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import Button, { buttonClass } from "../components/Button";
import ConditionChart from "../components/ConditionChart";
import DataTable from "../components/DataTable";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import RiskBadge from "../components/RiskBadge";
import SampleBanner from "../components/SampleBanner";
import StatCard from "../components/StatCard";
import { useStore } from "../context/Store";
import { formatNumber, latestReading, predictionFor, readingsFor } from "../lib/metrics";
import { readingErrors } from "../lib/validate";

const blankReading = { temperature: "", humidity: "", moisture: "", durationDays: "" };

export default function Monitoring() {
  const { batches, readings, predictions, addReading } = useStore();
  const [params] = useSearchParams();

  const [batchId, setBatchId] = useState(params.get("batch") || batches[0]?.id || "");
  const [values, setValues] = useState(blankReading);
  const [errors, setErrors] = useState({});
  const [savedSuccess, setSavedSuccess] = useState(false);

  const selectedBatch = batches.find((b) => b.id === batchId) || null;
  const batchReadings = selectedBatch ? readingsFor(readings, selectedBatch.id) : [];
  const latest = selectedBatch ? latestReading(readings, selectedBatch.id) : null;
  const prediction = selectedBatch ? predictionFor(predictions, selectedBatch.id) : null;

  function submit(event) {
    event.preventDefault();
    const nextErrors = readingErrors(values);
    if (!batchId) nextErrors.batchId = "Select a batch to record readings.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    addReading({
      batchId,
      ...values,
    });

    setValues(blankReading);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Storage Condition Monitoring"
        description="Track ambient temperature, relative humidity, and grain moisture levels across warehouse silos."
        action={
          selectedBatch ? (
            <Link
              to={`/detection?batch=${selectedBatch.id}`}
              className={buttonClass("primary")}
            >
              <span>Run Spoilage Detection</span>
            </Link>
          ) : null
        }
      />

      <SampleBanner message="IoT Telemetry &amp; Manual Sensor Reading Simulation" />

      {/* Batch Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <Warehouse className="h-5 w-5 text-emerald-700" />
          <span className="text-sm font-semibold text-forest">Active Storage Silo:</span>
          <select
            className={`${inputClass} w-auto min-w-[14rem] font-medium`}
            value={batchId}
            onChange={(e) => {
              setBatchId(e.target.value);
              setSavedSuccess(false);
            }}
          >
            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.code} · {batch.grainType} ({batch.location})
              </option>
            ))}
          </select>
        </div>

        {selectedBatch && (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-500">
              Intake Date: <strong className="text-forest">{selectedBatch.storageDate}</strong>
            </span>
            <RiskBadge level={prediction?.riskLevel} />
          </div>
        )}
      </div>

      {/* Latest Condition Stat Cards */}
      {latest ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Current Temperature"
            value={`${formatNumber(latest.temperature)} °C`}
            hint={
              latest.temperature > 30
                ? "Elevated temperature warning"
                : "Within normal temperature range"
            }
            icon={Thermometer}
            tone={latest.temperature > 30 ? "warning" : "default"}
          />
          <StatCard
            label="Current Humidity"
            value={`${formatNumber(latest.humidity, 0)}%`}
            hint={
              latest.humidity > 70
                ? "High ambient humidity (>70%)"
                : "Controlled ambient humidity"
            }
            icon={Droplets}
            tone={latest.humidity > 70 ? "warning" : "info"}
          />
          <StatCard
            label="Grain Moisture"
            value={`${formatNumber(latest.moisture)}%`}
            hint={
              latest.moisture > 14.5
                ? "Above safe threshold (14%)"
                : "Safe moisture equilibrium"
            }
            icon={Gauge}
            tone={latest.moisture > 14.5 ? "danger" : "healthy"}
          />
          <StatCard
            label="Storage Duration"
            value={`${latest.durationDays} Days`}
            hint={`Recorded on ${latest.recordedAt}`}
            icon={Clock}
            tone="default"
          />
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-emerald-200 bg-white p-6 text-center text-sm text-slate-500">
          No condition readings recorded for this batch yet. Use the form below to log the first reading.
        </div>
      )}

      {/* Main Grid: Add Reading Form + Historical Trend Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Log Reading Form (Left) */}
        <section className="lg:col-span-4">
          <form
            onSubmit={submit}
            className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs space-y-4"
            noValidate
          >
            <div className="flex items-center justify-between border-b border-emerald-50 pb-2.5">
              <h2 className="text-base font-bold text-forest">Log Sensor Reading</h2>
              <span className="text-xs font-semibold text-leaf uppercase">Manual Input</span>
            </div>

            <Field
              label="Temperature (°C)"
              error={errors.temperature}
              hint="Safe target: 15°C – 25°C"
            >
              <div className="relative">
                <input
                  className={`${inputClass} pl-9`}
                  inputMode="decimal"
                  value={values.temperature}
                  onChange={(e) => setValues({ ...values, temperature: e.target.value })}
                  placeholder="e.g. 26.5"
                />
                <Thermometer className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </Field>

            <Field
              label="Relative Humidity (%)"
              error={errors.humidity}
              hint="Safe target: < 65% RH"
            >
              <div className="relative">
                <input
                  className={`${inputClass} pl-9`}
                  inputMode="decimal"
                  value={values.humidity}
                  onChange={(e) => setValues({ ...values, humidity: e.target.value })}
                  placeholder="e.g. 64"
                />
                <Droplets className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </Field>

            <Field
              label="Grain Moisture (%)"
              error={errors.moisture}
              hint="Threshold: < 14% to prevent mould"
            >
              <div className="relative">
                <input
                  className={`${inputClass} pl-9`}
                  inputMode="decimal"
                  value={values.moisture}
                  onChange={(e) => setValues({ ...values, moisture: e.target.value })}
                  placeholder="e.g. 13.2"
                />
                <Gauge className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </Field>

            <Field
              label="Duration in Storage (Days)"
              error={errors.durationDays}
              hint="Number of elapsed storage days"
            >
              <div className="relative">
                <input
                  className={`${inputClass} pl-9`}
                  inputMode="numeric"
                  value={values.durationDays}
                  onChange={(e) => setValues({ ...values, durationDays: e.target.value })}
                  placeholder="e.g. 45"
                />
                <Clock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </Field>

            <div className="pt-2">
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                <span>Save Telemetry Reading</span>
              </Button>
            </div>

            {savedSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Reading recorded and plotted successfully!</span>
              </div>
            )}
          </form>
        </section>

        {/* Historical Trends & Table (Right) */}
        <section className="lg:col-span-8 space-y-6">
          {/* Trend Chart */}
          <article className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-emerald-50 pb-3 mb-3">
              <div>
                <h2 className="text-sm font-bold text-forest">Environmental Condition Trend</h2>
                <p className="text-xs text-slate-500">
                  Historical telemetry progression for {selectedBatch?.code || "selected batch"}
                </p>
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <TrendingUp className="h-3.5 w-3.5" />
                {batchReadings.length} Recorded Points
              </span>
            </div>

            <ConditionChart readings={batchReadings} />
          </article>

          {/* Historical Readings Data Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-forest">Chronological Readings Log</h3>
              <span className="text-xs text-slate-500">Sorted by most recent</span>
            </div>

            <DataTable
              rowKey="id"
              rows={[...batchReadings].reverse()}
              empty="No sensor readings logged for this batch."
              columns={[
                {
                  key: "recordedAt",
                  header: "Date Recorded",
                  render: (row) => <span className="font-medium text-forest">{row.recordedAt}</span>,
                },
                {
                  key: "temperature",
                  header: "Temperature",
                  render: (row) => (
                    <span className="font-semibold text-slate-700">
                      {formatNumber(row.temperature)} °C
                    </span>
                  ),
                },
                {
                  key: "humidity",
                  header: "Humidity (RH)",
                  render: (row) => <span>{formatNumber(row.humidity, 0)}%</span>,
                },
                {
                  key: "moisture",
                  header: "Moisture Content",
                  render: (row) => (
                    <span
                      className={`font-semibold ${
                        row.moisture >= 15
                          ? "text-red-700"
                          : row.moisture >= 14
                          ? "text-amber-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {formatNumber(row.moisture)}%
                    </span>
                  ),
                },
                {
                  key: "durationDays",
                  header: "Storage Days",
                  render: (row) => <span className="text-slate-600">{row.durationDays} d</span>,
                },
              ]}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
