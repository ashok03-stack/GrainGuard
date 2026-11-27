export function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function latestReading(readings, batchId) {
  return readings
    .filter((reading) => reading.batchId === batchId)
    .reduce((latest, reading) => {
      if (!latest || reading.recordedAt > latest.recordedAt) return reading;
      return latest;
    }, null);
}

export function readingsFor(readings, batchId) {
  return readings
    .filter((reading) => reading.batchId === batchId)
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
}

export function predictionFor(predictions, batchId) {
  return predictions.find((prediction) => prediction.batchId === batchId) ?? null;
}

export function averageLatest(batches, readings, key) {
  const values = batches
    .map((batch) => latestReading(readings, batch.id)?.[key])
    .filter((value) => typeof value === "number");
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function formatNumber(value, digits = 1) {
  if (typeof value !== "number" || Number.isNaN(value)) return "—";
  return value.toFixed(digits);
}

export function formatPercent(probability) {
  return `${Math.round(probability * 100)}%`;
}

export function uncertaintyText(uncertainty) {
  if (uncertainty < 0.15) return "Narrow spread in the sample record";
  if (uncertainty < 0.25) return "Moderate spread in the sample record";
  return "Wide spread in the sample record";
}
