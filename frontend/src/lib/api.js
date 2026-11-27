/**
 * GrainGuard AI - Unified API Client
 * Connects frontend to Java Spring Boot (Port 8080) and Python FastAPI (Port 8000).
 */

export const JAVA_API_BASE = import.meta.env.VITE_JAVA_API_URL || "http://localhost:8081";
export const FASTAPI_BASE = import.meta.env.VITE_AI_SERVICE_URL || "http://localhost:8000";

const DEFAULT_TIMEOUT_MS = 6000;

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

// ==========================================
// Health & System Connectivity Checks
// ==========================================

export async function checkJavaHealth() {
  try {
    const res = await fetchWithTimeout(`${JAVA_API_BASE}/api/health`, { method: "GET" }, 3000);
    if (!res.ok) return { online: false, status: res.statusText };
    const data = await res.json();
    return { online: true, ...data };
  } catch (err) {
    return { online: false, error: err.message };
  }
}

export async function checkAiHealth() {
  try {
    const res = await fetchWithTimeout(`${FASTAPI_BASE}/health`, { method: "GET" }, 3000);
    if (!res.ok) return { online: false, status: res.statusText };
    const data = await res.json();
    return { online: true, ...data };
  } catch (err) {
    return { online: false, error: err.message };
  }
}

// ==========================================
// Java Spring Boot Endpoints (Port 8080)
// ==========================================

export async function apiFetchBatches(search = "") {
  try {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const res = await fetchWithTimeout(`${JAVA_API_BASE}/api/batches${query}`, { method: "GET" });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();
    // Spring Boot returns a Page object: { content: [...], totalElements: 0, ... }
    return { success: true, data: data.content || data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function apiCreateBatch(batch) {
  try {
    const payload = {
      batchId: batch.code || batch.batchId,
      grainType: batch.grainType,
      storageLocation: batch.location || batch.storageLocation,
      storageDate: batch.storageDate,
    };
    const res = await fetchWithTimeout(`${JAVA_API_BASE}/api/batches`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const created = await res.json();
    return {
      success: true,
      data: {
        id: String(created.id),
        backendId: created.id,
        code: created.batchId,
        grainType: created.grainType,
        location: created.storageLocation,
        storageDate: created.storageDate,
        createdAt: created.createdAt,
      },
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function apiDeleteBatch(backendId) {
  try {
    const res = await fetchWithTimeout(`${JAVA_API_BASE}/api/batches/${backendId}`, {
      method: "DELETE",
    });
    return { success: res.ok };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function apiRecordSensorReading(reading) {
  try {
    const payload = {
      batchId: reading.backendBatchId || undefined,
      batchCode: reading.batchCode || reading.batchId,
      temperature: Number(reading.temperature),
      humidity: Number(reading.humidity),
      moistureContent: Number(reading.moisture),
      storageDurationDays: Number(reading.durationDays || 0),
    };
    const res = await fetchWithTimeout(`${JAVA_API_BASE}/api/sensors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function apiFetchPredictions(batchCode = "") {
  try {
    const url = batchCode
      ? `${JAVA_API_BASE}/api/predictions/batch/${encodeURIComponent(batchCode)}`
      : `${JAVA_API_BASE}/api/predictions`;
    const res = await fetchWithTimeout(url, { method: "GET" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { success: true, data: data.content || data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ==========================================
// Python FastAPI AI Service (Port 8000)
// ==========================================

export async function apiPredictSpoilage({
  grainType,
  temperature,
  humidity,
  moisture,
  durationDays = 0,
  imageFile = null,
}) {
  const formData = new FormData();
  formData.append("grain_type", grainType);
  formData.append("temperature", String(temperature));
  formData.append("humidity", String(humidity));
  formData.append("moisture_content", String(moisture));
  formData.append("storage_duration_days", String(durationDays || 0));

  if (imageFile) {
    formData.append("image", imageFile);
  }

  try {
    const res = await fetchWithTimeout(`${FASTAPI_BASE}/predict`, {
      method: "POST",
      body: formData,
    }, 10000);

    if (!res.ok) {
      const errorJson = await res.json().catch(() => ({}));
      throw new Error(errorJson.message || errorJson.detail || `AI Service returned HTTP ${res.status}`);
    }

    const data = await res.json();

    // Map risk levels to frontend conventions:
    // LOW -> HEALTHY, MEDIUM/HIGH -> AT_RISK, CRITICAL -> SPOILED
    let riskLevel = "HEALTHY";
    if (data.risk_level === "CRITICAL" || data.spoilage_probability >= 0.65) {
      riskLevel = "SPOILED";
    } else if (data.risk_level === "MEDIUM" || data.risk_level === "HIGH" || data.spoilage_probability >= 0.28) {
      riskLevel = "AT_RISK";
    }

    const formattedFactors = (data.contributing_factors || []).map((f) => ({
      name: f.factor,
      detail: `Impact score: ${f.impact_score} (${f.direction === "increases_risk" ? "Increases risk" : "Decreases risk"})`,
    }));

    return {
      success: true,
      data: {
        source: "live_ai_service",
        endpoint: `${FASTAPI_BASE}/predict`,
        pipeline: data.pipeline_type === "demonstration" ? "FastAPI Demo Pipeline" : "PyTorch CNN Inference",
        isTrainedModel: Boolean(data.is_trained_model),
        grainType: data.grain_type,
        probability: data.spoilage_probability,
        riskLevel,
        rawRiskLevel: data.risk_level,
        conditionLabel: data.condition_label,
        uncertainty: data.uncertainty_score,
        confidence: data.confidence_score,
        imageAnalyzed: data.image_analyzed,
        imageMetadata: data.image_metadata,
        factors: formattedFactors,
        actions: data.recommended_actions || [],
        predictedAt: data.predicted_at,
      },
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
