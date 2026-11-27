import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Droplets,
  Gauge,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  Thermometer,
  Trash2,
  UploadCloud,
} from "lucide-react";
import Button from "../components/Button";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import PredictionSummary from "../components/PredictionSummary";
import SampleBanner from "../components/SampleBanner";
import { useStore } from "../context/Store";
import { detectionPresets, grainTypes } from "../data/sampleData";
import { latestReading } from "../lib/metrics";
import { buildSampleResult } from "../lib/sampleResult";
import { imageError, readingErrors } from "../lib/validate";
import { apiPredictSpoilage, apiRecordSensorReading, checkAiHealth, FASTAPI_BASE } from "../lib/api";

const emptyValues = { temperature: "", humidity: "", moisture: "", durationDays: "" };

export default function Detection() {
  const { batches, readings, savePrediction, addReading } = useStore();
  const [params] = useSearchParams();

  const [batchId, setBatchId] = useState(params.get("batch") || "");
  const [grainType, setGrainType] = useState(grainTypes[0]);
  const [values, setValues] = useState(emptyValues);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [isPredicting, setIsPredicting] = useState(false);
  const [result, setResult] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [aiServiceStatus, setAiServiceStatus] = useState({ checked: false, online: false });

  // Probe FastAPI health on mount
  useEffect(() => {
    checkAiHealth().then((status) => {
      setAiServiceStatus({ checked: true, online: status.online, details: status });
    });
  }, []);

  // When batchId changes, prefill values if a batch has recorded readings
  useEffect(() => {
    if (!batchId) return;
    const batch = batches.find((item) => item.id === batchId);
    if (batch) {
      setGrainType(batch.grainType);
      const latest = latestReading(readings, batchId);
      if (latest) {
        setValues({
          temperature: String(latest.temperature),
          humidity: String(latest.humidity),
          moisture: String(latest.moisture),
          durationDays: String(latest.durationDays),
        });
      }
    }
  }, [batchId, batches, readings]);

  // Handle image preview URL cleanup
  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFileSelect(e) {
    const selected = e.target.files?.[0] ?? null;
    const message = imageError(selected);
    setErrors((current) => ({ ...current, image: message }));
    if (message) {
      e.target.value = "";
      setFile(null);
    } else {
      setFile(selected);
    }
    setResult(null);
    setSaveSuccess(false);
  }

  function handleRemoveFile() {
    setFile(null);
    setPreviewUrl("");
    setErrors((current) => ({ ...current, image: "" }));
  }

  function applyPreset(preset) {
    setGrainType(preset.grainType);
    setValues({
      temperature: preset.temperature,
      humidity: preset.humidity,
      moisture: preset.moisture,
      durationDays: preset.durationDays,
    });
    setErrors({});
    setResult(null);
    setSaveSuccess(false);
  }

  async function submit(e) {
    e.preventDefault();
    const nextErrors = { ...readingErrors(values) };
    if (!grainType) nextErrors.grainType = "Select a grain type.";
    if (!file) nextErrors.image = "Please select or drop a grain image (JPG, PNG, or WebP).";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      return;
    }

    setIsPredicting(true);
    setSaveSuccess(false);

    try {
      // Call live FastAPI service (Port 8000) with multipart/form-data
      const aiResponse = await apiPredictSpoilage({
        grainType,
        temperature: values.temperature,
        humidity: values.humidity,
        moisture: values.moisture,
        durationDays: values.durationDays,
        imageFile: file,
      });

      if (aiResponse.success) {
        setResult(aiResponse.data);
      } else {
        console.warn("FastAPI prediction call fallback:", aiResponse.error);
        const fallback = buildSampleResult({
          grainType,
          ...values,
        });
        fallback.source = "preview";
        fallback.pipeline = "Local Browser Fallback (API Error)";
        setResult(fallback);
      }
    } catch (err) {
      console.error("Prediction error:", err);
      const fallback = buildSampleResult({
        grainType,
        ...values,
      });
      setResult(fallback);
    } finally {
      setIsPredicting(false);
    }
  }

  async function handleSaveResult() {
    if (!result || !batchId) return;

    // Save prediction in local store
    savePrediction({
      batchId,
      probability: result.probability,
      riskLevel: result.riskLevel,
      uncertainty: result.uncertainty,
      pipeline: result.pipeline || "FastAPI Demo Service",
      factors: result.factors,
      actions: result.actions,
      source: result.source,
      imageMetadata: result.imageMetadata,
    });

    // Also record sensor reading in store
    addReading({
      batchId,
      temperature: values.temperature,
      humidity: values.humidity,
      moisture: values.moisture,
      durationDays: values.durationDays,
    });

    // Persist to Java backend (Port 8080) if connected
    const selectedBatch = batches.find((b) => b.id === batchId);
    if (selectedBatch) {
      apiRecordSensorReading({
        backendBatchId: selectedBatch.backendId,
        batchCode: selectedBatch.code || selectedBatch.id,
        temperature: values.temperature,
        humidity: values.humidity,
        moisture: values.moisture,
        durationDays: values.durationDays,
      }).catch((err) => console.log("Backend record skipped:", err));
    }

    setSaveSuccess(true);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Spoilage Detection &amp; Early-Warning"
        description="Inspect grain samples using uploaded imagery and ambient storage parameters to calculate deterioration probability."
      />

      {aiServiceStatus.online ? (
        <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50/90 px-3.5 py-2.5 text-xs text-blue-950">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-blue-900">FastAPI AI Service Connected</span>
            <span className="text-blue-800">
              (Live on {FASTAPI_BASE}/predict — Demonstration Baseline; CNN checkpoint pending Phase 9 training)
            </span>
          </div>
          <span className="text-[11px] font-mono text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
            HTTP 200 OK
          </span>
        </div>
      ) : (
        <SampleBanner message="FastAPI Service Offline — Using Local Browser Heuristic Fallback" />
      )}

      {/* Preset Scenarios for instant evaluation */}
      <div className="rounded-xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-forest uppercase tracking-wider">
            Quick Evaluation Presets
          </span>
          <span className="text-xs text-slate-500">Click a preset to populate test parameters</span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {detectionPresets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-left rounded-lg border border-emerald-100 bg-emerald-50/40 p-2.5 hover:bg-emerald-100/60 hover:border-emerald-300 transition-colors text-xs"
            >
              <span className="font-semibold text-forest block">{preset.label}</span>
              <span className="text-slate-600 block mt-0.5">{preset.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Parameters Form (Left Column) */}
        <section className="lg:col-span-7">
          <form
            onSubmit={submit}
            className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs space-y-4.5"
            noValidate
          >
            <h2 className="text-base font-bold text-forest border-b border-emerald-50 pb-2.5">
              1. Grain Identification &amp; Image
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Target Batch (Optional)">
                <select
                  className={inputClass}
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                >
                  <option value="">No Batch Assigned (Standalone Sample)</option>
                  {batches.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} · {item.grainType} ({item.location})
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Grain Type" error={errors.grainType}>
                <select
                  className={inputClass}
                  value={grainType}
                  onChange={(e) => setGrainType(e.target.value)}
                >
                  {grainTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Grain Image Upload Area */}
            <div>
              <Field label="Grain Image Upload" error={errors.image}>
                <div className="mt-1">
                  {!previewUrl ? (
                    <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/30 p-6 text-center cursor-pointer hover:bg-emerald-50/70 hover:border-leaf transition-colors">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-2">
                        <UploadCloud className="h-6 w-6" />
                      </div>
                      <span className="text-sm font-semibold text-forest">
                        Click to upload or drag image here
                      </span>
                      <span className="text-xs text-slate-500 mt-1">
                        JPG, PNG or WebP up to 5 MB
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                      />
                    </label>
                  ) : (
                    <div className="relative rounded-xl border border-emerald-200 bg-mist p-3">
                      <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="h-4 w-4 text-emerald-700" />
                          <span className="text-xs font-semibold text-forest truncate max-w-xs">
                            {file?.name || "Grain Sample Image"}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            ({file ? `${(file.size / 1024).toFixed(0)} KB` : ""})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                      <div className="mt-2.5 flex items-center justify-center overflow-hidden rounded-lg bg-black/5 max-h-52">
                        <img
                          src={previewUrl}
                          alt="Grain sample preview"
                          className="max-h-52 w-auto object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </Field>
            </div>

            <h2 className="text-base font-bold text-forest border-b border-emerald-50 pt-2 pb-2.5">
              2. Environmental Sensor Parameters
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Storage Temperature (°C)"
                error={errors.temperature}
                hint="Optimal safe storage: < 25°C"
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
                hint="Safe threshold: < 65% RH"
              >
                <div className="relative">
                  <input
                    className={`${inputClass} pl-9`}
                    inputMode="decimal"
                    value={values.humidity}
                    onChange={(e) => setValues({ ...values, humidity: e.target.value })}
                    placeholder="e.g. 68"
                  />
                  <Droplets className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
              </Field>

              <Field
                label="Grain Moisture Content (%)"
                error={errors.moisture}
                hint="Critical limit: < 14% moisture"
              >
                <div className="relative">
                  <input
                    className={`${inputClass} pl-9`}
                    inputMode="decimal"
                    value={values.moisture}
                    onChange={(e) => setValues({ ...values, moisture: e.target.value })}
                    placeholder="e.g. 13.5"
                  />
                  <Gauge className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
              </Field>

              <Field
                label="Storage Duration (Days)"
                error={errors.durationDays}
                hint="Days since silo intake"
              >
                <div className="relative">
                  <input
                    className={`${inputClass} pl-9`}
                    inputMode="numeric"
                    value={values.durationDays}
                    onChange={(e) => setValues({ ...values, durationDays: e.target.value })}
                    placeholder="e.g. 60"
                  />
                  <Clock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
              </Field>
            </div>

            <div className="pt-3">
              <Button type="submit" disabled={isPredicting} className="w-full sm:w-auto">
                {isPredicting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Calculating Spoilage Risk...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Run Spoilage Prediction</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>

        {/* Prediction Results (Right Column) */}
        <section className="lg:col-span-5">
          <div className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-emerald-50 pb-3 mb-4">
                <h2 className="text-base font-bold text-forest">Prediction Assessment</h2>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded">
                  Phase 2 Output
                </span>
              </div>

              {result ? (
                <div className="space-y-4">
                  <PredictionSummary prediction={result} />

                  {batchId ? (
                    <div className="pt-2 border-t border-emerald-100">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleSaveResult}
                        disabled={saveSuccess}
                        className="w-full"
                      >
                        {saveSuccess ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span>Saved to Batch &amp; History!</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4" />
                            <span>Save Prediction to Batch History</span>
                          </>
                        )}
                      </Button>
                      {saveSuccess && (
                        <p className="mt-1.5 text-center text-xs font-medium text-emerald-700">
                          Updated Dashboard, Batch History, and Reports for batch.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-center text-xs text-slate-500 pt-2 border-t border-emerald-50">
                      Select a Target Batch in Step 1 to save this assessment to history.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-forest">
                    Awaiting Inspection Parameters
                  </p>
                  <p className="max-w-xs text-xs text-slate-500">
                    Upload a grain image and provide temperature, humidity, moisture and storage duration, then click &quot;Run Spoilage Prediction&quot;.
                  </p>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400 mt-6 pt-3 border-t border-emerald-50">
              Grain Spoilage Early-Warning System · Phase 2 Demonstration Engine
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
