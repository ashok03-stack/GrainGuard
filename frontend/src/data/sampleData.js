export const grainTypes = ["Rice", "Wheat", "Maize", "Barley", "Sorghum", "Soybean"];

export const riskTrend = [
  { week: "20 Oct", healthy: 5, atRisk: 1, spoiled: 1 },
  { week: "27 Oct", healthy: 5, atRisk: 2, spoiled: 1 },
  { week: "3 Nov", healthy: 4, atRisk: 2, spoiled: 2 },
  { week: "10 Nov", healthy: 4, atRisk: 2, spoiled: 2 },
];

export const sevenDayTrend = [
  { day: "09 Nov", healthy: 6, atRisk: 1, spoiled: 1, avgTemp: 25.4, avgHumidity: 62 },
  { day: "10 Nov", healthy: 6, atRisk: 1, spoiled: 1, avgTemp: 26.0, avgHumidity: 63 },
  { day: "11 Nov", healthy: 5, atRisk: 2, spoiled: 1, avgTemp: 26.8, avgHumidity: 66 },
  { day: "12 Nov", healthy: 5, atRisk: 2, spoiled: 1, avgTemp: 27.5, avgHumidity: 69 },
  { day: "13 Nov", healthy: 4, atRisk: 3, spoiled: 1, avgTemp: 28.2, avgHumidity: 72 },
  { day: "14 Nov", healthy: 4, atRisk: 2, spoiled: 2, avgTemp: 29.1, avgHumidity: 75 },
  { day: "15 Nov", healthy: 4, atRisk: 2, spoiled: 2, avgTemp: 28.6, avgHumidity: 73 },
];

export const detectionPresets = [
  {
    label: "Optimal Dry Rice (Healthy)",
    grainType: "Rice",
    temperature: "22.5",
    humidity: "58",
    moisture: "12.2",
    durationDays: "30",
    description: "Cool temperature and controlled low moisture levels.",
  },
  {
    label: "Warm Humid Maize (At-Risk)",
    grainType: "Maize",
    temperature: "29.8",
    humidity: "74",
    moisture: "14.8",
    durationDays: "95",
    description: "Elevated humidity and moisture nearing spoilage threshold.",
  },
  {
    label: "Damp Stored Barley (Spoiled)",
    grainType: "Barley",
    temperature: "33.5",
    humidity: "86",
    moisture: "17.4",
    durationDays: "140",
    description: "Severe overheating, excessive moisture and prolonged storage.",
  },
];

export const initialBatches = [
  { id: "b1", code: "RCE-2408", grainType: "Rice", location: "Karnal — Bay 3", storageDate: "2026-08-20" },
  { id: "b2", code: "WHT-2411", grainType: "Wheat", location: "Nashik — Warehouse B", storageDate: "2026-09-28" },
  { id: "b3", code: "MZE-2406", grainType: "Maize", location: "Hyderabad — Silo 1", storageDate: "2026-06-12" },
  { id: "b4", code: "BRL-2407", grainType: "Barley", location: "Jaipur — Shed 4", storageDate: "2026-07-03" },
  { id: "b5", code: "SRG-2410", grainType: "Sorghum", location: "Hubballi — Store C", storageDate: "2026-10-02" },
  { id: "b6", code: "RCE-2410", grainType: "Rice", location: "Karnal — Bay 1", storageDate: "2026-10-19" },
  { id: "b7", code: "WHT-2405", grainType: "Wheat", location: "Ludhiana — Godown 2", storageDate: "2026-05-16" },
  { id: "b8", code: "MZE-2411", grainType: "Maize", location: "Hyderabad — Silo 3", storageDate: "2026-11-01" },
];

export const initialReadings = [
  { id: "r1", batchId: "b1", temperature: 27.1, humidity: 64, moisture: 13.4, durationDays: 70, recordedAt: "2026-10-29" },
  { id: "r2", batchId: "b1", temperature: 26.2, humidity: 61, moisture: 13.1, durationDays: 87, recordedAt: "2026-11-15" },
  { id: "r3", batchId: "b2", temperature: 27.5, humidity: 68, moisture: 13.8, durationDays: 48, recordedAt: "2026-11-15" },
  { id: "r4", batchId: "b3", temperature: 29.4, humidity: 71, moisture: 14.2, durationDays: 120, recordedAt: "2026-10-10" },
  { id: "r5", batchId: "b3", temperature: 30.6, humidity: 75, moisture: 15.1, durationDays: 140, recordedAt: "2026-10-30" },
  { id: "r6", batchId: "b3", temperature: 31.2, humidity: 78, moisture: 15.6, durationDays: 156, recordedAt: "2026-11-15" },
  { id: "r7", batchId: "b4", temperature: 31.8, humidity: 80, moisture: 16.1, durationDays: 110, recordedAt: "2026-10-21" },
  { id: "r8", batchId: "b4", temperature: 33.0, humidity: 84, moisture: 16.9, durationDays: 135, recordedAt: "2026-11-15" },
  { id: "r9", batchId: "b5", temperature: 25.1, humidity: 58, moisture: 12.4, durationDays: 44, recordedAt: "2026-11-15" },
  { id: "r10", batchId: "b6", temperature: 28.2, humidity: 70, moisture: 14.2, durationDays: 12, recordedAt: "2026-10-31" },
  { id: "r11", batchId: "b6", temperature: 29.4, humidity: 76, moisture: 14.9, durationDays: 27, recordedAt: "2026-11-15" },
  { id: "r12", batchId: "b7", temperature: 32.4, humidity: 82, moisture: 16.6, durationDays: 160, recordedAt: "2026-10-23" },
  { id: "r13", batchId: "b7", temperature: 34.1, humidity: 86, moisture: 17.4, durationDays: 183, recordedAt: "2026-11-15" },
  { id: "r14", batchId: "b8", temperature: 26.8, humidity: 63, moisture: 12.8, durationDays: 14, recordedAt: "2026-11-15" },
];

const sampleNote = "Taken from the typed sample record. No image model inspected this batch.";

export const initialPredictions = [
  {
    id: "p1",
    batchId: "b1",
    probability: 0.18,
    riskLevel: "HEALTHY",
    uncertainty: 0.11,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "Moisture content", detail: `13.1% in the latest sample reading. ${sampleNote}` },
      { name: "Humidity", detail: `61% relative humidity in the latest sample reading. ${sampleNote}` },
    ],
    actions: ["Keep the current aeration schedule.", "Record the next reading within seven days."],
  },
  {
    id: "p2",
    batchId: "b2",
    probability: 0.31,
    riskLevel: "HEALTHY",
    uncertainty: 0.15,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "Moisture content", detail: `13.8% in the latest sample reading. ${sampleNote}` },
      { name: "Storage duration", detail: "48 days in the sample record." },
    ],
    actions: ["Keep the current aeration schedule.", "Record the next reading within seven days."],
  },
  {
    id: "p3",
    batchId: "b3",
    probability: 0.67,
    riskLevel: "AT_RISK",
    uncertainty: 0.24,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "High humidity", detail: "Humidity rose from 71% to 78% across the sample readings." },
      { name: "High moisture", detail: "Moisture rose from 14.2% to 15.6% across the sample readings." },
      { name: "Storage duration", detail: "156 days in the latest sample reading." },
    ],
    actions: [
      "Increase airflow in Silo 1.",
      "Recheck moisture within two days.",
      "Have a person inspect the grain for mould or discoloration.",
    ],
  },
  {
    id: "p4",
    batchId: "b4",
    probability: 0.91,
    riskLevel: "SPOILED",
    uncertainty: 0.18,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "High moisture", detail: "16.9% in the latest sample reading." },
      { name: "High humidity", detail: "84% relative humidity in the latest sample reading." },
      { name: "Temperature", detail: "33.0°C in the latest sample reading." },
    ],
    actions: [
      "Isolate this batch from healthy grain.",
      "Dry the grain and measure moisture again.",
      "Have a person inspect the grain for mould or discoloration before any movement.",
    ],
  },
  {
    id: "p5",
    batchId: "b5",
    probability: 0.12,
    riskLevel: "HEALTHY",
    uncertainty: 0.09,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "Moisture content", detail: `12.4% in the latest sample reading. ${sampleNote}` },
      { name: "Humidity", detail: "58% relative humidity in the latest sample reading." },
    ],
    actions: ["Keep the current aeration schedule.", "Record the next reading within seven days."],
  },
  {
    id: "p6",
    batchId: "b6",
    probability: 0.58,
    riskLevel: "AT_RISK",
    uncertainty: 0.28,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "High humidity", detail: "Humidity rose from 70% to 76% across the sample readings." },
      { name: "Moisture content", detail: "14.9% in the latest sample reading." },
    ],
    actions: [
      "Increase airflow in Bay 1.",
      "Recheck moisture within two days.",
      "Avoid mixing freshly harvested wet grain into this batch.",
    ],
  },
  {
    id: "p7",
    batchId: "b7",
    probability: 0.88,
    riskLevel: "SPOILED",
    uncertainty: 0.16,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "High moisture", detail: "17.4% in the latest sample reading." },
      { name: "High humidity", detail: "86% relative humidity in the latest sample reading." },
      { name: "Storage duration", detail: "183 days in the latest sample reading." },
    ],
    actions: [
      "Isolate this batch from healthy grain.",
      "Dry the grain and measure moisture again.",
      "Have a person inspect the grain for mould or discoloration before any movement.",
    ],
  },
  {
    id: "p8",
    batchId: "b8",
    probability: 0.21,
    riskLevel: "HEALTHY",
    uncertainty: 0.19,
    pipeline: "sample",
    createdAt: "2026-11-15",
    factors: [
      { name: "Moisture content", detail: `12.8% in the latest sample reading. ${sampleNote}` },
      { name: "Storage duration", detail: "14 days in the latest sample reading." },
    ],
    actions: ["Keep the current aeration schedule.", "Record the next reading within seven days."],
  },
];
