import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Boxes,
  BrainCircuit,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  ScanSearch,
  Sprout,
  ShieldCheck,
} from "lucide-react";
import { clearSession, readSession } from "../lib/session";
import { useStore } from "../context/Store";

const items = [
  { to: "/", label: "Dashboard", end: true, icon: LayoutDashboard },
  { to: "/detection", label: "Spoilage Detection", icon: ScanSearch },
  { to: "/batches", label: "Batch Management", icon: Boxes },
  { to: "/monitoring", label: "Storage Monitoring", icon: Activity },
  { to: "/predictions", label: "Predictions", icon: BrainCircuit },
  { to: "/history", label: "Batch History", icon: History },
  { to: "/reports", label: "Reports", icon: FileText },
];

export default function Sidebar({ open, onNavigate }) {
  const navigate = useNavigate();
  const session = readSession();
  const { systemHealth } = useStore();

  function logout() {
    clearSession();
    if (onNavigate) onNavigate();
    navigate("/login", { replace: true });
  }

  return (
    <aside
      className={`no-print fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-forest text-white transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
        open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      }`}
    >
      {/* Brand Header */}
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
              AgriTech Guard
            </span>
            <p className="text-base font-semibold leading-tight text-white">Grain Spoilage</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-md bg-white/5 px-2.5 py-1.5 text-xs text-emerald-200">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Early-Warning System
          </span>
          <span className="rounded bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
            Phase 2
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-leaf text-white shadow-sm ring-1 ring-white/20"
                    : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                      isActive ? "text-emerald-200" : "text-emerald-300/70 group-hover:text-white"
                    }`}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User & Logout Footer */}
      <div className="border-t border-white/10 p-3 space-y-2">
        {/* Service Connectivity Status */}
        <div className="rounded-lg bg-black/20 p-2 text-[11px] space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-emerald-200/80">Java Backend</span>
            <span className={`inline-flex items-center gap-1 font-mono text-[10px] ${systemHealth.java ? "text-emerald-400" : "text-amber-400"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${systemHealth.java ? "bg-emerald-400" : "bg-amber-400"}`} />
              {systemHealth.java ? ":8080 Live" : "Fallback"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-emerald-200/80">FastAPI AI</span>
            <span className={`inline-flex items-center gap-1 font-mono text-[10px] ${systemHealth.ai ? "text-emerald-400" : "text-amber-400"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${systemHealth.ai ? "bg-emerald-400" : "bg-amber-400"}`} />
              {systemHealth.ai ? ":8000 Live" : "Fallback"}
            </span>
          </div>
        </div>

        {session ? (
          <div className="rounded-lg bg-white/5 px-3 py-2 text-xs">
            <p className="truncate font-medium text-emerald-100">{session.email}</p>
            <p className="text-[11px] text-emerald-300/70">{session.role}</p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-emerald-200 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0 text-emerald-300/70" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
