"use client";

import { useEffect, useRef, useState } from "react";
import { StatCard } from "./ui";

interface Stats {
  votes: number;
  runs: number;
  models: number;
  routableModels: number;
  benchmarkItems: number;
  datasetVersion: string;
}

/** Smoothly counts up to `value` once it's known. */
function AnimatedNumber({ value }: { value: number | null }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number>();
  useEffect(() => {
    if (value == null) return;
    const start = performance.now();
    const from = 0;
    const dur = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value]);
  if (value == null) return <>—</>;
  return <>{display.toLocaleString("en-IN")}</>;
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
      <StatCard label="Models tracked" value={<AnimatedNumber value={s ? s.models : null} />} sub={s ? `${s.routableModels} live now` : ""} />
      <StatCard label="Benchmark items" value={<AnimatedNumber value={s ? s.benchmarkItems : null} />} sub={s?.datasetVersion} />
      <StatCard label="Arena votes" value={<AnimatedNumber value={s ? s.votes : null} />} sub="human preferences" />
      <StatCard label="Benchmark runs" value={<AnimatedNumber value={s ? s.runs : null} />} sub="reproducible scores" />
    </div>
  );
}
