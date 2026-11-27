import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, ShieldCheck, User } from "lucide-react";
import { readSession } from "../lib/session";
import Sidebar from "./Sidebar";

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const session = readSession();

  return (
    <div className="min-h-screen bg-mist md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <Sidebar open={open} onNavigate={() => setOpen(false)} />
      {open ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close menu"
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Enter") setOpen(false);
          }}
        />
      ) : null}
      <div className="flex min-w-0 flex-col">
        <header className="no-print sticky top-0 z-10 flex h-14 items-center justify-between border-b border-emerald-100 bg-white/95 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-lg border border-emerald-200 p-1.5 text-forest hover:bg-emerald-50 md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open sidebar menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-forest md:hidden">AgriTech Guard</span>
              <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 md:inline-flex border border-emerald-200/60">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Grain Spoilage Detection &amp; Early-Warning System
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden text-right text-xs sm:block">
                <p className="font-semibold text-forest">{session?.email || "Demonstration User"}</p>
                <p className="text-slate-500">{session?.role || "Storage Manager"}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
