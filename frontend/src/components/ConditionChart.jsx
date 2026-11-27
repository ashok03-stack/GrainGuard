import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function ConditionChart({ readings = [] }) {
  if (readings.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-emerald-100 bg-emerald-50/30 text-sm text-slate-500">
        No sensor readings recorded for this batch yet.
      </div>
    );
  }

  // Format data for Recharts
  const chartData = readings.map((r) => ({
    ...r,
    recordedAt: r.recordedAt?.slice(5) || r.recordedAt, // Show MM-DD for cleaner axis
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#e6f0eb" strokeDasharray="3 3" />
          <XAxis dataKey="recordedAt" tick={{ fontSize: 11, fill: "#475569" }} />
          <YAxis
            yAxisId="left"
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "#475569" }}
            unit="%"
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[10, 45]}
            tick={{ fontSize: 11, fill: "#475569" }}
            unit="°C"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              borderColor: "#a7f3d0",
              borderRadius: "0.5rem",
              fontSize: "12px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="humidity"
            name="Humidity (%)"
            stroke="#0284c7"
            strokeWidth={2}
            dot={{ r: 3, fill: "#0284c7" }}
            activeDot={{ r: 5 }}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="moisture"
            name="Moisture (%)"
            stroke="#d97706"
            strokeWidth={2}
            dot={{ r: 3, fill: "#d97706" }}
            activeDot={{ r: 5 }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="temperature"
            name="Temperature (°C)"
            stroke="#059669"
            strokeWidth={2}
            dot={{ r: 3, fill: "#059669" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
