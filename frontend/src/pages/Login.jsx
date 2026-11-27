import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Lock, Mail, ShieldCheck, Sprout } from "lucide-react";
import Button from "../components/Button";
import Field, { inputClass } from "../components/Field";
import { readSession, writeSession } from "../lib/session";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Storage Manager");
  const [errors, setErrors] = useState({});

  if (readSession()) return <Navigate to="/" replace />;

  function handleDemoFill() {
    setEmail("manager@agrigrain.farm");
    setPassword("grain2026");
    setRole("Storage Manager");
    setErrors({});
  }

  function submit(event) {
    event.preventDefault();
    const next = {};
    const trimmed = email.trim();
    if (!trimmed) next.email = "Enter your work email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
      next.email = "Enter a valid email address with @ and domain.";
    if (!password) next.password = "Enter a password.";
    else if (password.length < 6) next.password = "Password must have at least 6 characters.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    writeSession({ email: email.trim(), role });
    navigate("/", { replace: true });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      {/* Visual Brand Section */}
      <section className="relative hidden flex-col justify-between bg-forest p-12 text-white lg:flex">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                Agricultural Intelligence
              </p>
              <p className="text-xl font-bold">AgriTech Guard</p>
            </div>
          </div>

          <div className="mt-14 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-900/60 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/20">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Grain Spoilage Detection &amp; Early-Warning System
            </div>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight leading-tight">
              Safeguard post-harvest grain quality with proactive AI insights.
            </h1>
            <p className="mt-4 text-emerald-100/90 leading-relaxed text-sm">
              Continuous monitoring of storage silos, humidity fluctuations, temperature anomalies, and visual grain inspection for timely risk intervention.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-emerald-100">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Multi-parameter risk scoring (Temperature, Humidity, Moisture)</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Uncertainty quantification &amp; agronomic recommendations</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Batch history tracking, 7-day trend analysis &amp; exportable audits</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-emerald-300/80">
          <p>Phase 2: Frontend Interactive Simulation</p>
          <p>Healthy · At-Risk · Spoiled</p>
        </div>
      </section>

      {/* Login Form Section */}
      <section className="flex items-center justify-center bg-mist px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center lg:text-left">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-leaf border border-emerald-200 lg:hidden mb-3">
              <Sprout className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-forest">Sign in to Dashboard</h2>
            <p className="mt-1 text-sm text-slate-600">
              Enter your credentials to access the grain management console.
            </p>
          </div>

          <form
            onSubmit={submit}
            className="rounded-2xl border border-emerald-100 bg-white p-7 shadow-xs space-y-4.5"
            noValidate
          >
            <Field label="Email Address" error={errors.email}>
              <div className="relative">
                <input
                  className={`${inputClass} pl-9`}
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="manager@agrigrain.farm"
                />
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </Field>

            <Field label="Password" error={errors.password}>
              <div className="relative">
                <input
                  className={`${inputClass} pl-9`}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </Field>

            <Field label="Role Designation">
              <select
                className={inputClass}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Storage Manager">Storage Manager</option>
                <option value="Quality Auditor">Quality Auditor</option>
                <option value="Facility Admin">Facility Admin</option>
              </select>
            </Field>

            <div className="pt-2 space-y-3">
              <Button type="submit" className="w-full">
                <span>Sign in</span>
                <ArrowRight className="h-4 w-4" />
              </Button>

              <button
                type="button"
                onClick={handleDemoFill}
                className="w-full rounded-lg border border-dashed border-emerald-300 bg-emerald-50/50 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100/50 transition-colors"
              >
                Auto-fill Demonstration Account
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Grain Spoilage Detection System · Phase 2 Client Interface
          </p>
        </div>
      </section>
    </div>
  );
}
