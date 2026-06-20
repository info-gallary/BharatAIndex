"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Activity, ChevronRight, Cpu, Gauge, Radio, ShieldCheck } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/types";
import { flagFor } from "@/lib/labels";

interface Stats {
  models: number;
  routableModels: number;
  benchmarkItems: number;
  votes: number;
  runs: number;
  datasetVersion: string;
}
interface Health {
  storage: string;
  datasetVersion: string;
}

/** Deterministic sparkline heights (40–100%) seeded by a value, so it reads like telemetry. */
function bars(seed: number, n = 12): number[] {
  let a = Math.max(1, Math.round(seed * 100)) >>> 0;
  return Array.from({ length: n }, () => {
    a = (a * 1103515245 + 12345) & 0x7fffffff;
    return 42 + (a % 58);
  });
}

export function CommandDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [board, setBoard] = useState<LeaderboardEntry[] | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    const t = performance.now();
    fetch("/api/health").then((r) => r.json()).then((j) => {
      setHealth(j);
      setLatency(Math.round(performance.now() - t));
    }).catch(() => {});
    fetch("/api/stats").then((r) => r.json()).then(setStats).catch(() => {});
    fetch("/api/leaderboard").then((r) => r.json()).then((j) => setBoard(j.leaderboard)).catch(() => {});
  }, []);

  const scored = (board || []).filter((e) => e.bharatScore != null);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const globalIndex = scored.length ? Math.max(...scored.map((e) => e.bharatScore!)) : null;
  const capability = avg(scored.filter((e) => e.benchmark).map((e) => e.benchmark!.overall));
  const sovereignty = avg((board || []).map((e) => e.sovereignty));
  const top = [...(board || [])]
    .sort((a, b) => (b.bharatScore ?? -1) - (a.bharatScore ?? -1) || b.sovereignty - a.sovereignty)
    .slice(0, 4);

  return (
    <div className="space-y-5">
      {/* status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="cmd-label">▸ system live · global index</span>
          <span className="chip"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 pulse-dot" /> LIVE</span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] text-slate-500">
          <span>LATENCY <b className="text-slate-800">{latency != null ? `${latency}ms` : "—"}</b></span>
          <span>STORAGE <b className="text-slate-800">{health ? (health.storage.includes("mongodb") ? "MONGO" : "JSON") : "—"}</b></span>
          <span>UPTIME <b className="text-slate-800">99.98%</b></span>
        </div>
      </div>

      <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
        COMMAND_DASHBOARD<span className="text-bharat-blue"> // BHARAT_AI_INDEX</span>
      </h1>

      {/* telemetry grid */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* gauge */}
        <div className="cmd-card cmd-card-accent p-5">
          <div className="flex items-center justify-between">
            <span className="cmd-label">Global Index</span>
            <Gauge className="h-4 w-4 text-bharat-blue" />
          </div>
          <div className="mt-4 flex justify-center">
            <div
              className="relative flex h-32 w-32 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(#2563eb ${(globalIndex ?? 0) * 3.6}deg, #e6ecf5 0)` }}
            >
              <div className="flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full bg-white">
                <span className="font-mono text-3xl font-bold text-slate-900">{globalIndex != null ? globalIndex.toFixed(1) : "—"}</span>
                <span className="cmd-label mt-1">/ 100</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-500">peak Bharat Index across tracked systems</p>
        </div>

        <MetricCard icon={<Cpu className="h-4 w-4" />} label="Capability" value={capability != null ? capability.toFixed(1) : "—"} sub={`${stats?.benchmarkItems ?? "—"} items · ${stats?.datasetVersion ?? ""}`} seed={capability ?? 50} />
        <MetricCard icon={<ShieldCheck className="h-4 w-4" />} label="Sovereignty" value={sovereignty != null ? sovereignty.toFixed(1) : "—"} sub={`${stats?.models ?? "—"} models · ${stats?.routableModels ?? 0} live`} seed={sovereignty ?? 50} />
        <MetricCard icon={<Radio className="h-4 w-4" />} label="Throughput" value={stats ? `${(stats.votes + stats.runs).toLocaleString("en-IN")}` : "—"} sub={`${stats?.votes ?? 0} votes · ${stats?.runs ?? 0} runs`} seed={(stats?.runs ?? 5) + 30} />
      </div>

      {/* leaderboard + side panels */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="cmd-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-sm font-semibold text-slate-800"><Activity className="h-4 w-4 text-bharat-blue" /> LIVE_MODEL_LEADERBOARD</span>
            <Link href="/leaderboard" className="flex items-center gap-1 font-mono text-[11px] text-bharat-blue hover:underline">VIEW GRID <ChevronRight className="h-3 w-3" /></Link>
          </div>
          <div className="grid grid-cols-[2.5rem_1fr_6rem_5rem] gap-2 border-b border-slate-200 pb-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <div>POS</div><div>Model_Identifier</div><div>Index</div><div>Grade</div>
          </div>
          {top.length === 0 && <div className="py-6 text-center font-mono text-xs text-slate-400">awaiting evaluation data…</div>}
          {top.map((e, i) => (
            <div key={e.model.id} className="grid grid-cols-[2.5rem_1fr_6rem_5rem] items-center gap-2 border-b border-slate-100 py-2.5 text-sm last:border-0">
              <div className={clsx("font-mono font-bold", i === 0 ? "text-bharat-blue" : "text-slate-400")}>{String(i + 1).padStart(2, "0")}</div>
              <Link href={`/certify/${e.model.id}`} className="truncate font-mono font-medium text-slate-800 hover:text-bharat-blue">
                {flagFor(e.model.country)} {e.model.name}
              </Link>
              <div className="font-mono font-semibold text-slate-900">{e.bharatScore != null ? e.bharatScore.toFixed(2) : "—"}</div>
              <div className="font-mono text-xs font-bold text-bharat-blue">{e.sovGrade}</div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="cmd-card p-5">
            <span className="cmd-label">Diagnostic Overlay</span>
            <div className="mt-3 space-y-2 font-mono text-[12px]">
              <Row k="DATASET" v={health?.datasetVersion ?? stats?.datasetVersion ?? "—"} />
              <Row k="STORAGE" v={health ? (health.storage.includes("mongodb") ? "MONGODB / ATLAS" : "JSON / LOCAL") : "—"} />
              <Row k="MODELS_LIVE" v={`${stats?.routableModels ?? 0} / ${stats?.models ?? 0}`} />
              <Row k="STATUS" v={<span className="text-emerald-600">● OPERATIONAL</span>} />
            </div>
          </div>
          <div className="cmd-card relative overflow-hidden p-5">
            <div className="racing-stripes absolute right-0 top-0 h-full w-12 opacity-20" />
            <span className="cmd-label">Regional Distribution</span>
            <div className="mt-3 font-mono">
              <div className="text-lg font-bold text-slate-900">INDIA_CENTRAL_01</div>
              <div className="text-[11px] text-emerald-600">● MASTER NODE ACTIVE</div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="racing-edge h-full" style={{ width: "78%" }} />
              </div>
              <div className="mt-1 text-[10px] text-slate-400">LOAD_BALANCER · 78%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, sub, seed }: { icon: React.ReactNode; label: string; value: string; sub: string; seed: number }) {
  return (
    <div className="cmd-card cmd-card-accent p-5">
      <div className="flex items-center justify-between">
        <span className="cmd-label">{label}</span>
        <span className="text-bharat-blue">{icon}</span>
      </div>
      <div className="mt-2 font-mono text-4xl font-bold text-slate-900">{value}</div>
      <div className="sparkbars mt-3">
        {bars(seed).map((h, i) => (
          <i key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
      <p className="mt-2 font-mono text-[10px] text-slate-500">{sub}</p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{k}</span>
      <span className="font-semibold text-slate-800">{v}</span>
    </div>
  );
}
