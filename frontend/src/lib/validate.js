import { todayISO } from "./metrics";

function numberError(raw, label, min, max, unit) {
  if (raw === "" || raw === null || raw === undefined) return `Enter ${label}.`;
  const value = Number(raw);
  if (Number.isNaN(value)) return `Enter ${label} as a number.`;
  if (value < min || value > max) return `Use a value from ${min} to ${max}${unit}.`;
  return "";
}

export function readingErrors(values) {
  const errors = {};
  const temperature = numberError(values.temperature, "temperature", -5, 60, " °C");
  const humidity = numberError(values.humidity, "humidity", 0, 100, "%");
  const moisture = numberError(values.moisture, "moisture", 0, 40, "%");
  const duration = numberError(values.durationDays, "storage duration", 0, 3650, " days");

  if (temperature) errors.temperature = temperature;
  if (humidity) errors.humidity = humidity;
  if (moisture) errors.moisture = moisture;
  if (duration) errors.durationDays = duration;
  else if (!Number.isInteger(Number(values.durationDays))) {
    errors.durationDays = "Enter whole days.";
  }

  return errors;
}

export function batchErrors(values, batches, ignoreId) {
  const errors = {};
  const code = values.code.trim();
  if (!code) errors.code = "Enter a batch ID.";
  else if (code.length > 32) errors.code = "Use 32 characters or fewer.";
  else if (batches.some((batch) => batch.id !== ignoreId && batch.code.toLowerCase() === code.toLowerCase())) {
    errors.code = "That batch ID is already in use.";
  }

  if (!values.grainType) errors.grainType = "Select a grain type.";
  if (!values.location.trim()) errors.location = "Enter a storage location.";
  else if (values.location.trim().length > 80) errors.location = "Use 80 characters or fewer.";

  if (!values.storageDate) errors.storageDate = "Enter the storage date.";
  else if (values.storageDate > todayISO()) errors.storageDate = "Storage date cannot be in the future.";

  return errors;
}

export function imageError(file) {
  if (!file) return "";
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) return "Use a JPG, PNG, or WebP image.";
  if (file.size > 5 * 1024 * 1024) return "Use an image smaller than 5 MB.";
  return "";
}
