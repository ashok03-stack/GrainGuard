import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialBatches, initialPredictions, initialReadings } from "../data/sampleData";
import { todayISO } from "../lib/metrics";
import {
  apiCreateBatch,
  apiDeleteBatch,
  apiFetchBatches,
  checkAiHealth,
  checkJavaHealth,
} from "../lib/api";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [batches, setBatches] = useState(initialBatches);
  const [readings, setReadings] = useState(initialReadings);
  const [predictions, setPredictions] = useState(initialPredictions);
  const [systemHealth, setSystemHealth] = useState({
    java: false,
    ai: false,
    checked: false,
  });

  // Query health and sync batches from Java backend
  useEffect(() => {
    async function initSync() {
      const [javaRes, aiRes] = await Promise.all([
        checkJavaHealth(),
        checkAiHealth(),
      ]);

      setSystemHealth({
        java: javaRes.online,
        ai: aiRes.online,
        checked: true,
      });

      if (javaRes.online) {
        const batchRes = await apiFetchBatches();
        if (batchRes.success && Array.isArray(batchRes.data) && batchRes.data.length > 0) {
          const mapped = batchRes.data.map((b) => ({
            id: String(b.id),
            backendId: b.id,
            code: b.batchId,
            grainType: b.grainType,
            location: b.storageLocation,
            storageDate: b.storageDate,
            source: "backend",
          }));
          // Prepend backend batches while retaining demo sample batches
          setBatches((current) => {
            const existingCodes = new Set(mapped.map((m) => m.code));
            const filteredCurrent = current.filter((c) => !existingCodes.has(c.code));
            return [...mapped, ...filteredCurrent];
          });
        }
      }
    }

    initSync();
  }, []);

  const api = useMemo(() => {
    async function addBatch(input) {
      const localId = crypto.randomUUID();
      const batch = { id: localId, ...input };

      // Optimistically add to local state
      setBatches((current) => [batch, ...current]);

      // If backend is active, persist to Spring Boot
      try {
        const res = await apiCreateBatch(input);
        if (res.success && res.data) {
          setBatches((current) =>
            current.map((b) =>
              b.id === localId ? { ...b, ...res.data, source: "backend" } : b
            )
          );
          return { ...batch, ...res.data, source: "backend" };
        }
      } catch (err) {
        console.warn("Could not persist batch to backend:", err);
      }

      return batch;
    }

    function updateBatch(id, input) {
      setBatches((current) =>
        current.map((batch) => (batch.id === id ? { ...batch, ...input } : batch))
      );
    }

    async function deleteBatch(id) {
      const target = batches.find((b) => b.id === id);
      setBatches((current) => current.filter((batch) => batch.id !== id));
      setReadings((current) => current.filter((reading) => reading.batchId !== id));
      setPredictions((current) => current.filter((pred) => pred.batchId !== id));

      if (target?.backendId) {
        apiDeleteBatch(target.backendId).catch((err) =>
          console.warn("Backend batch delete error:", err)
        );
      }
    }

    function addReading(input) {
      const reading = {
        id: crypto.randomUUID(),
        recordedAt: todayISO(),
        batchId: input.batchId,
        temperature: Number(input.temperature),
        humidity: Number(input.humidity),
        moisture: Number(input.moisture),
        durationDays: Number(input.durationDays),
      };
      setReadings((current) => [reading, ...current]);
      return reading;
    }

    function savePrediction(input) {
      const prediction = {
        id: crypto.randomUUID(),
        createdAt: todayISO(),
        ...input,
      };
      setPredictions((current) => {
        const withoutOld = current.filter((item) => item.batchId !== input.batchId);
        return [prediction, ...withoutOld];
      });
      return prediction;
    }

    return {
      batches,
      readings,
      predictions,
      systemHealth,
      addBatch,
      updateBatch,
      deleteBatch,
      addReading,
      savePrediction,
    };
  }, [batches, readings, predictions, systemHealth]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
