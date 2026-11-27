import { Info } from "lucide-react";

export default function SampleBanner({ message }) {
  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-950 sm:text-sm">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <div>
        <p className="font-semibold text-amber-900">
          {message || "Demonstration Interface & Heuristic Preview"}
        </p>
        <p className="text-xs text-amber-800">
          No live AI neural network or backend database is connected yet (Phase 2). All calculations, sensor readings, and predictions run locally in your browser session for evaluation.
        </p>
      </div>
    </div>
  );
}
