function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function actionsFor(riskLevel) {
  if (riskLevel === "SPOILED") {
    return [
      "Isolate this batch from healthy grain.",
      "Dry the grain and measure moisture again.",
      "Have a person inspect the grain for mould or discoloration before any movement.",
    ];
  }
  if (riskLevel === "AT_RISK") {
    return [
      "Increase airflow in the storage location.",
      "Recheck moisture within two days.",
      "Have a person inspect the grain for mould or discoloration.",
    ];
  }
  return ["Keep the current aeration schedule.", "Record the next reading within seven days."];
}

/**
 * Fixed preview rule for the detection screen.
 * It only rearranges the numbers the user typed. It is not a model.
 */
export function buildSampleResult({ grainType, temperature, humidity, moisture, durationDays }) {
  const temp = Number(temperature);
  const humid = Number(humidity);
  const moist = Number(moisture);
  const days = Number(durationDays);

  const moistureScore = clamp((moist - 13) / 5);
  const humidityScore = clamp((humid - 65) / 25);
  const temperatureScore = clamp((temp - 28) / 10);
  const durationScore = clamp((days - 60) / 150);
  const probability = round2(0.4 * moistureScore + 0.3 * humidityScore + 0.15 * temperatureScore + 0.15 * durationScore);

  let riskLevel = "HEALTHY";
  if (probability >= 0.65) riskLevel = "SPOILED";
  else if (probability >= 0.28) riskLevel = "AT_RISK";

  const nearestBoundary = riskLevel === "HEALTHY" ? 0.28 : riskLevel === "AT_RISK" ? (probability < 0.465 ? 0.28 : 0.65) : 0.65;
  const gap = Math.abs(probability - nearestBoundary);
  const uncertainty = round2(Math.min(0.45, 0.08 + (0.22 - Math.min(gap, 0.22))));

  const factors = [
    { name: "Moisture content", detail: `${moist}% was typed for this ${grainType} preview.` },
    { name: "Humidity", detail: `${humid}% relative humidity was typed for this preview.` },
  ];
  if (temp >= 30) {
    factors.push({ name: "Temperature", detail: `${temp}°C is on the warm side of this preview rule.` });
  }
  if (days >= 90) {
    factors.push({ name: "Storage duration", detail: `${days} days was typed for this preview.` });
  }

  return {
    source: "preview",
    pipeline: "sample",
    grainType,
    probability,
    riskLevel,
    uncertainty,
    factors,
    actions: actionsFor(riskLevel),
  };
}
