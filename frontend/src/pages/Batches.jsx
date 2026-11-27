import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Boxes,
  Calendar,
  Eye,
  FileText,
  Filter,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  ScanSearch,
  Search,
  Trash2,
  Wheat,
} from "lucide-react";
import Button, { buttonClass } from "../components/Button";
import DataTable from "../components/DataTable";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import RiskBadge from "../components/RiskBadge";
import SampleBanner from "../components/SampleBanner";
import { grainTypes } from "../data/sampleData";
import { useStore } from "../context/Store";
import { predictionFor, todayISO } from "../lib/metrics";
import { batchErrors } from "../lib/validate";

const blankBatch = { code: "", grainType: "Rice", location: "", storageDate: todayISO() };

export default function Batches() {
  const { batches, readings, predictions, addBatch, updateBatch, deleteBatch } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [grainFilter, setGrainFilter] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");

  const [mode, setMode] = useState("create"); // 'create' | 'edit' | 'view'
  const [selectedId, setSelectedId] = useState(batches[0]?.id || null);
  const [form, setForm] = useState(blankBatch);
  const [errors, setErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Filtered batch list based on search and dropdown filters
  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const pred = predictionFor(predictions, batch.id);
      const risk = pred?.riskLevel || "NONE";

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        batch.code.toLowerCase().includes(query) ||
        batch.location.toLowerCase().includes(query);

      const matchesGrain = grainFilter === "All" || batch.grainType === grainFilter;
      const matchesRisk = riskFilter === "All" || risk === riskFilter;

      return matchesSearch && matchesGrain && matchesRisk;
    });
  }, [batches, predictions, searchQuery, grainFilter, riskFilter]);

  function startCreate() {
    setMode("create");
    setForm(blankBatch);
    setErrors({});
  }

  function startEdit(batch) {
    setMode("edit");
    setSelectedId(batch.id);
    setForm({
      code: batch.code,
      grainType: batch.grainType,
      location: batch.location,
      storageDate: batch.storageDate,
    });
    setErrors({});
  }

  function submit(event) {
    event.preventDefault();
    const next = batchErrors(form, batches, mode === "edit" ? selectedId : undefined);
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      code: form.code.trim().toUpperCase(),
      grainType: form.grainType,
      location: form.location.trim(),
      storageDate: form.storageDate,
    };

    if (mode === "edit") {
      updateBatch(selectedId, payload);
      setMode("view");
    } else {
      const created = addBatch(payload);
      setSelectedId(created.id);
      setMode("view");
    }
  }

  function clearFilters() {
    setSearchQuery("");
    setGrainFilter("All");
    setRiskFilter("All");
  }

  const selected = batches.find((b) => b.id === selectedId) || null;
  const selectedReadings = selected ? readings.filter((r) => r.batchId === selected.id) : [];
  const selectedPrediction = selected ? predictionFor(predictions, selected.id) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batch Management"
        description="Register, monitor, edit, and organize agricultural grain storage batches."
        action={
          <Button onClick={startCreate} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            <span>Register New Batch</span>
          </Button>
        }
      />

      <SampleBanner />

      {/* Search and Filters Bar */}
      <section className="rounded-xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 items-end">
          <Field label="Search Batches">
            <div className="relative">
              <input
                className={`${inputClass} pl-9`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code or location..."
              />
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </Field>

          <Field label="Grain Type">
            <select
              className={inputClass}
              value={grainFilter}
              onChange={(e) => setGrainFilter(e.target.value)}
            >
              <option value="All">All Grains</option>
              {grainTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Risk Status">
            <select
              className={inputClass}
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All">All Risk Statuses</option>
              <option value="HEALTHY">Healthy</option>
              <option value="AT_RISK">At-Risk</option>
              <option value="SPOILED">Spoiled</option>
              <option value="NONE">No Prediction</option>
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
            Showing <strong className="text-forest">{filteredBatches.length}</strong> of{" "}
            <strong>{batches.length}</strong> grain batches
          </span>
          {(searchQuery || grainFilter !== "All" || riskFilter !== "All") && (
            <span className="text-emerald-700 font-medium">Filters active</span>
          )}
        </div>
      </section>

      {/* Main Grid: Batch Table + Batch Detail/Form Card */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Table of Batches (Left/Center) */}
        <div className="xl:col-span-8">
          <DataTable
            rowKey="id"
            rows={filteredBatches}
            activeId={selected?.id}
            onRow={(batch) => {
              setSelectedId(batch.id);
              setMode("view");
              setErrors({});
              setConfirmDeleteId(null);
            }}
            empty="No batches match your filter criteria."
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
              {
                key: "grainType",
                header: "Grain Type",
                render: (row) => <span className="text-slate-700">{row.grainType}</span>,
              },
              {
                key: "location",
                header: "Facility / Bay",
                render: (row) => (
                  <span className="text-xs text-slate-600 truncate max-w-xs block">
                    {row.location}
                  </span>
                ),
              },
              {
                key: "storageDate",
                header: "Intake Date",
                render: (row) => <span className="text-xs text-slate-500">{row.storageDate}</span>,
              },
              {
                key: "risk",
                header: "Current Risk",
                render: (row) => (
                  <RiskBadge level={predictionFor(predictions, row.id)?.riskLevel} />
                ),
              },
            ]}
          />
        </div>

        {/* Selected Batch Drawer / Form (Right) */}
        <section className="xl:col-span-4">
          <div className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs">
            {mode === "view" && selected ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-50 pb-3">
                  <div>
                    <span className="text-xs font-semibold text-leaf uppercase tracking-wider">
                      Batch Details
                    </span>
                    <h2 className="text-xl font-bold text-forest">{selected.code}</h2>
                  </div>
                  <RiskBadge level={selectedPrediction?.riskLevel} />
                </div>

                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-emerald-50/40 px-3 py-2">
                    <dt className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Wheat className="h-3.5 w-3.5 text-emerald-700" />
                      Grain Type
                    </dt>
                    <dd className="font-semibold text-forest">{selected.grainType}</dd>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-emerald-50/40 px-3 py-2">
                    <dt className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      Storage Bay
                    </dt>
                    <dd className="font-semibold text-forest text-right truncate max-w-[160px]">
                      {selected.location}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-emerald-50/40 px-3 py-2">
                    <dt className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                      Storage Date
                    </dt>
                    <dd className="font-semibold text-forest">{selected.storageDate}</dd>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-emerald-50/40 px-3 py-2">
                    <dt className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-emerald-700" />
                      Sensor Readings
                    </dt>
                    <dd className="font-semibold text-forest">{selectedReadings.length} records</dd>
                  </div>
                </dl>

                {/* Batch Action Shortcuts */}
                <div className="space-y-2 border-t border-emerald-50 pt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={() => startEdit(selected)}>
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button variant="danger" onClick={() => setConfirmDeleteId(selected.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </Button>
                  </div>

                  <Link
                    to={`/monitoring?batch=${selected.id}`}
                    className={`w-full ${buttonClass("secondary")}`}
                  >
                    <Activity className="h-3.5 w-3.5 text-emerald-700" />
                    <span>View Monitoring</span>
                  </Link>

                  <Link
                    to={`/detection?batch=${selected.id}`}
                    className={`w-full ${buttonClass("secondary")}`}
                  >
                    <ScanSearch className="h-3.5 w-3.5 text-leaf" />
                    <span>Run Spoilage Detection</span>
                  </Link>

                  <Link
                    to={`/reports?batch=${selected.id}`}
                    className={`w-full ${buttonClass("secondary")}`}
                  >
                    <FileText className="h-3.5 w-3.5 text-slate-600" />
                    <span>Generate Report</span>
                  </Link>
                </div>

                {confirmDeleteId === selected.id && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900 space-y-2">
                    <p className="font-semibold">
                      Are you sure you want to delete {selected.code}?
                    </p>
                    <p>All associated sensor readings and predictions will be removed.</p>
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="danger"
                        onClick={() => {
                          deleteBatch(selected.id);
                          setSelectedId(batches.find((b) => b.id !== selected.id)?.id || null);
                          setConfirmDeleteId(null);
                          setMode("view");
                        }}
                      >
                        Confirm Delete
                      </Button>
                      <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <div className="flex items-center justify-between border-b border-emerald-50 pb-2.5">
                  <h2 className="text-base font-bold text-forest">
                    {mode === "edit" ? "Edit Grain Batch" : "Register New Batch"}
                  </h2>
                  <span className="text-xs font-semibold text-leaf uppercase">
                    {mode === "edit" ? "Update" : "New Intake"}
                  </span>
                </div>

                <Field label="Batch Identifier" error={errors.code}>
                  <input
                    className={inputClass}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. WHT-2415"
                  />
                </Field>

                <Field label="Grain Type" error={errors.grainType}>
                  <select
                    className={inputClass}
                    value={form.grainType}
                    onChange={(e) => setForm({ ...form, grainType: e.target.value })}
                  >
                    {grainTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Storage Facility / Bay" error={errors.location}>
                  <input
                    className={inputClass}
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Karnal — Silo 2"
                  />
                </Field>

                <Field label="Storage Intake Date" error={errors.storageDate}>
                  <input
                    className={inputClass}
                    type="date"
                    max={todayISO()}
                    value={form.storageDate}
                    onChange={(e) => setForm({ ...form, storageDate: e.target.value })}
                  />
                </Field>

                <div className="flex gap-2.5 pt-2">
                  <Button type="submit" className="flex-1">
                    {mode === "edit" ? "Save Changes" : "Register Batch"}
                  </Button>
                  {mode === "edit" ? (
                    <Button variant="secondary" onClick={() => setMode("view")}>
                      Cancel
                    </Button>
                  ) : selected ? (
                    <Button variant="secondary" onClick={() => setMode("view")}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
