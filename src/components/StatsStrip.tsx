"use client";

import { useEffect, useState } from "react";
import { StatCard } from "./ui";

interface Stats {
  votes: number;
  runs: number;
  models: number;
  routableModels: number;
  benchmarkItems: number;
  datasetVersion: string;
}

export function StatsStrip() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setS)
      .catch(() => {});
  }, []);

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <StatCard label="Models tracked" value={s ? s.models : "—"} sub={s ? `${s.routableModels} live now` : ""} />
      <StatCard label="Benchmark items" value={s ? s.benchmarkItems : "—"} sub={s?.datasetVersion} />
      <StatCard label="Arena votes" value={s ? s.votes.toLocaleString("en-IN") : "—"} sub="human preferences" />
      <StatCard label="Benchmark runs" value={s ? s.runs : "—"} sub="reproducible scores" />
    </div>
  );
}
