import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Droplets,
  Gauge,
  ScanSearch,
  Sparkles,
  Thermometer,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DataTable from "../components/DataTable";
import PageHeader from "../components/PageHeader";
import RiskBadge from "../components/RiskBadge";
import SampleBanner from "../components/SampleBanner";
import StatCard from "../components/StatCard";
import { buttonClass } from "../components/Button";
import { sevenDayTrend } from "../data/sampleData";
import { useStore } from "../context/Store";
import { averageLatest, formatNumber, formatPercent } from "../lib/metrics";

const PIE_COLORS = { Healthy: "#15803d", "At-Risk": "#d97706", Spoiled: "#b91c1c" };

export default function Dashboard() {
  const { batches, readings, predictions } = useStore();

  const visiblePredictions = predictions.filter((p) =>
    batches.some((b) => b.id === p.batchId)
  );

  const counts = {
    HEALTHY: visiblePredictions.filter((item) => item.riskLevel === "HEALTHY").length,
    AT_RISK: visiblePredictions.filter((item) => item.riskLevel === "AT_RISK").length,
    SPOILED: visiblePredictions.filter((item) => item.riskLevel === "SPOILED").length,
  };

  const pieData = [
    { name: "Healthy", value: counts.HEALTHY },
    { name: "At-Risk", value: counts.AT_RISK },
    { name: "Spoiled", value: counts.SPOILED },
  ];

  const avgTemp = averageLatest(batches, readings, "temperature");
  const avgHumid = averageLatest(batches, readings, "humidity");
  const avgMoist = averageLatest(batches, readings, "moisture");

  const recentPredictions = [...visiblePredictions]
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        description="Comprehensive overview of grain inventory health, ambient storage conditions, and 7-day spoilage risk distribution."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/detection" className={buttonClass("primary")}>
              <ScanSearch className="h-4 w-4" />
              <span>Run Spoilage Detection</span>
            </Link>
            <Link to="/monitoring" className={buttonClass("secondary")}>
              <span>Storage Monitoring</span>
            </Link>
          </div>
        }
      />

      <SampleBanner />

      {/* KPI Stats Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Batches"
          value={batches.length}
          hint="Active monitored grain stocks"
          icon={Boxes}
          tone="default"
        />
        <StatCard
          label="Healthy Batches"
          value={counts.HEALTHY}
          hint="Within safe moisture &amp; temp"
          icon={CheckCircle2}
          tone="healthy"
        />
        <StatCard
          label="At-Risk Batches"
          value={counts.AT_RISK}
          hint="Requires ventilation &amp; check"
          icon={AlertTriangle}
          tone="warning"
        />
        <StatCard
          label="Spoiled Batches"
          value={counts.SPOILED}
          hint="Action required: isolate batch"
          icon={XCircle}
          tone="danger"
        />
      </section>

      {/* Environmental Condition Averages */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Average Temperature"
          value={`${formatNumber(avgTemp)} °C`}
          hint="Across latest batch readings"
          icon={Thermometer}
          tone="default"
        />
        <StatCard
          label="Average Humidity"
          value={`${formatNumber(avgHumid, 0)}%`}
          hint="Relative humidity (RH)"
          icon={Droplets}
          tone="info"
        />
        <StatCard
          label="Average Moisture"
          value={`${formatNumber(avgMoist)}%`}
          hint="Grain kernel moisture content"
          icon={Gauge}
          tone="warning"
        />
        <StatCard
          label="Recent Predictions"
          value={visiblePredictions.length}
          hint="Demonstration predictions"
          icon={Sparkles}
          tone="default"
        />
      </section>

      {/* Two Column Charts: Spoilage Distribution + Seven-Day Trend */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Spoilage Risk Distribution Chart */}
        <article className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-50 pb-3">
              <div>
                <h2 className="text-sm font-bold text-forest">Spoilage Risk Distribution</h2>
                <p className="text-xs text-slate-500">Current batch proportion by safety status</p>
              </div>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                {visiblePredictions.length} Classified
              </span>
            </div>
            <div className="h-64 pt-2">
              {visiblePredictions.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No prediction records available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#a7f3d0",
                        borderRadius: "0.5rem",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 border-t border-emerald-50 pt-3 text-center text-xs">
            <div className="rounded bg-emerald-50/60 p-1.5">
              <span className="block text-[10px] text-emerald-800 font-semibold uppercase">Healthy</span>
              <span className="font-bold text-emerald-700">{counts.HEALTHY}</span>
            </div>
            <div className="rounded bg-amber-50/60 p-1.5">
              <span className="block text-[10px] text-amber-800 font-semibold uppercase">At-Risk</span>
              <span className="font-bold text-amber-700">{counts.AT_RISK}</span>
            </div>
            <div className="rounded bg-red-50/60 p-1.5">
              <span className="block text-[10px] text-red-800 font-semibold uppercase">Spoiled</span>
              <span className="font-bold text-red-700">{counts.SPOILED}</span>
            </div>
          </div>
        </article>

        {/* Seven-Day Risk Trend Chart */}
        <article className="rounded-xl border border-emerald-100 bg-white p-5 shadow-xs lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-50 pb-3">
              <div>
                <h2 className="text-sm font-bold text-forest">Seven-Day Risk Trend</h2>
                <p className="text-xs text-slate-500">Daily batch trajectory across Healthy, At-Risk &amp; Spoiled</p>
              </div>
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                <TrendingUp className="h-3.5 w-3.5" />
                7-Day Window
              </span>
            </div>
            <div className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sevenDayTrend} margin={{ top: 10, right: 12, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHealthy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#15803d" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#15803d" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorAtRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorSpoiled" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b91c1c" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#b91c1c" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#f1f5f3" strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#475569" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#a7f3d0",
                      borderRadius: "0.5rem",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <Area
                    type="monotone"
                    dataKey="healthy"
                    name="Healthy"
                    stroke="#15803d"
                    fillOpacity={1}
                    fill="url(#colorHealthy)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="atRisk"
                    name="At-Risk"
                    stroke="#d97706"
                    fillOpacity={1}
                    fill="url(#colorAtRisk)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="spoiled"
                    name="Spoiled"
                    stroke="#b91c1c"
                    fillOpacity={1}
                    fill="url(#colorSpoiled)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <p className="mt-2 text-right text-[11px] text-slate-500 border-t border-emerald-50 pt-2">
            Historical 7-day aggregation calculated from facility telemetry logs.
          </p>
        </article>
      </section>

      {/* Recent Predictions Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-forest">Recent Predictions</h2>
            <p className="text-xs text-slate-500">Latest assessed grain batches and risk indicators</p>
          </div>
          <Link
            to="/predictions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-leaf hover:text-leaf-dark hover:underline"
          >
            <span>View All Predictions</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <DataTable
          rowKey="id"
          rows={recentPredictions}
          empty="No prediction records available."
          columns={[
            {
              key: "batch",
              header: "Batch ID",
              render: (row) => {
                const b = batches.find((batch) => batch.id === row.batchId);
                return (
                  <div>
                    <span className="font-semibold text-forest">{b?.code || "Unknown"}</span>
                    <span className="block text-xs text-slate-500">{b?.location || "—"}</span>
                  </div>
                );
              },
            },
            {
              key: "grain",
              header: "Grain Type",
              render: (row) => {
                const b = batches.find((batch) => batch.id === row.batchId);
                return <span className="font-medium text-slate-700">{b?.grainType || "—"}</span>;
              },
            },
            {
              key: "probability",
              header: "Spoilage Probability",
              render: (row) => (
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatPercent(row.probability)}</span>
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 hidden sm:block">
                    <div
                      className={`h-full ${
                        row.riskLevel === "SPOILED"
                          ? "bg-red-500"
                          : row.riskLevel === "AT_RISK"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.round(row.probability * 100)}%` }}
                    />
                  </div>
                </div>
              ),
            },
            {
              key: "uncertainty",
              header: "Uncertainty",
              render: (row) => <span className="text-xs text-slate-600">±{row.uncertainty?.toFixed(2)}</span>,
            },
            {
              key: "risk",
              header: "Risk Status",
              render: (row) => <RiskBadge level={row.riskLevel} />,
            },
            {
              key: "createdAt",
              header: "Assessed Date",
              render: (row) => <span className="text-xs text-slate-500">{row.createdAt}</span>,
            },
            {
              key: "action",
              header: "Detail",
              render: (row) => (
                <Link
                  to={`/predictions`}
                  className="inline-flex items-center gap-1 rounded border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors"
                >
                  Inspect
                </Link>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
