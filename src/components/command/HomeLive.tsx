"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { ChevronRight } from "lucide-react";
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

/** Real data only — counts from /api/stats and the live leaderboard. No invented metrics. */
export function HomeLive() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [board, setBoard] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    fetch("/api/stats").then((r) => r.json()).then(setStats).catch(() => {});
    fetch("/api/leaderboard").then((r) => r.json()).then((j) => setBoard(j.leaderboard)).catch(() => {});
  }, []);

  const top = [...(board || [])]
    .sort((a, b) => (b.bharatScore ?? -1) - (a.bharatScore ?? -1) || b.sovereignty - a.sovereignty)
    .slice(0, 5);
  const scoredCount = (board || []).filter((e) => e.bharatScore != null).length;

  const num = (n: number | undefined) => (n == null ? "—" : n.toLocaleString("en-IN"));

  return (
    <div className="space-y-6">
      {/* real counts */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Models tracked" value={num(stats?.models)} sub={stats ? `${stats.routableModels} routable` : ""} />
        <Stat label="Benchmark items" value={num(stats?.benchmarkItems)} sub={stats?.datasetVersion ?? ""} />
        <Stat label="Benchmark runs" value={num(stats?.runs)} sub="reproducible" />
        <Stat label="Arena votes" value={num(stats?.votes)} sub="human preference" />
      </div>

      {/* live leaderboard (real) */}
      <div className="cmd-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800">Leaderboard</span>
          <Link href="/leaderboard" className="flex items-center gap-1 text-xs font-semibold text-bharat-blue hover:underline">
            Full grid <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        {!board && <div className="py-6 text-center text-sm text-slate-400">loading…</div>}
        {board && scoredCount === 0 && (
          <div className="py-6 text-center text-sm text-slate-500">
            No evaluations yet. Run one on the{" "}
            <Link href="/benchmark" className="text-bharat-blue">Benchmark</Link> page or via the API.
          </div>
        )}
        {board && scoredCount > 0 && (
          <div>
            <div className="grid grid-cols-[2rem_1fr_5rem_4rem] gap-2 border-b border-slate-200 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <div>#</div><div>Model</div><div>Index</div><div>Grade</div>
            </div>
            {top.map((e, i) => (
              <div key={e.model.id} className="grid grid-cols-[2rem_1fr_5rem_4rem] items-center gap-2 border-b border-slate-100 py-2.5 text-sm last:border-0">
                <div className={clsx("font-bold", i === 0 ? "text-bharat-blue" : "text-slate-400")}>{i + 1}</div>
                <Link href={`/certify/${e.model.id}`} className="truncate font-medium text-slate-800 hover:text-bharat-blue">
                  {flagFor(e.model.country)} {e.model.name}
                </Link>
                <div className="font-semibold text-slate-900">{e.bharatScore != null ? e.bharatScore.toFixed(1) : "—"}</div>
                <div className="text-xs font-bold text-bharat-blue">{e.sovGrade}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="cmd-card p-4">
      <div className="cmd-label">{label}</div>
      <div className="mt-1.5 text-3xl font-bold text-slate-900">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-slate-500">{sub}</div>}
    </div>
  );
}
