"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Play, FlaskConical } from "lucide-react";
import type { BenchmarkCategory, BenchmarkRun, Language, Locale, ModelRecord, ScoringType } from "@/lib/types";
import { KindBadge, ScoreBar, SectionHeading, Spinner } from "@/components/ui";
import { CATEGORY_BLURB, CATEGORY_LABEL, flagFor, LANGUAGE_LABEL, LOCALE_LABEL } from "@/lib/labels";

interface Item {
  id: string;
  category: BenchmarkCategory;
  language: Language;
  locale: Locale;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  scoring: ScoringType;
  tags: string[];
}
type Model = ModelRecord & { routable: boolean };

export default function BenchmarkPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [version, setVersion] = useState("");
  const [models, setModels] = useState<Model[]>([]);
  const [filter, setFilter] = useState<BenchmarkCategory | "all">("all");
  const [selected, setSelected] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<BenchmarkRun | null>(null);
  const [runErr, setRunErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/benchmark").then((r) => r.json()).then((j) => {
      setItems(j.items);
      setVersion(j.datasetVersion);
    });
    fetch("/api/models").then((r) => r.json()).then((j) => {
      setModels(j.models);
      const firstRoutable = j.models.find((m: Model) => m.routable);
      if (firstRoutable) setSelected(firstRoutable.id);
    });
  }, []);

  const categories = useMemo(() => {
    const set = new Map<BenchmarkCategory, number>();
    for (const it of items) set.set(it.category, (set.get(it.category) || 0) + 1);
    return Array.from(set.entries());
  }, [items]);

  const visible = filter === "all" ? items : items.filter((i) => i.category === filter);

  async function run() {
    if (!selected) return;
    setRunning(true);
    setResult(null);
    setRunErr(null);
    try {
      const r = await fetch("/api/benchmark/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: selected }),
      });
      const j = await r.json();
      if (!r.ok) {
        setRunErr(j.message || j.error || "Run failed.");
        return;
      }
      setResult(j.run);
    } catch (e) {
      setRunErr(String(e));
    } finally {
      setRunning(false);
    }
  }

  const routableModels = models.filter((m) => m.routable);

  return (
    <div className="container-x py-12">
      <SectionHeading
        eyebrow={`Sovereign AI Benchmark · ${version || "…"}`}
        title="A locale-parameterized, contamination-resistant suite"
        desc="An Indic flagship locale plus a language-agnostic Global baseline — reasoning, instruction-following, robustness, safety, bias and hallucination. Deterministic scoring with confidence intervals, and freshly-generated items every run so it can't be memorized. The same engine rates any nation's sovereign fit."
      />

      {/* Run panel */}
      <div className="card mb-10 p-6">
        <div className="flex items-center gap-2 text-saffron">
          <FlaskConical className="h-5 w-5" />
          <h3 className="font-semibold text-white">Run a live evaluation</h3>
        </div>
        <p className="mt-2 text-sm text-slate-400">
          Calls the selected model on all {items.length} curated items <span className="text-bharat-green">plus
          freshly-generated, contamination-resistant items</span> (randomized numbers it cannot have
          memorized) and computes a real score. Models without a configured provider are disabled —
          connect them on <Link href="/setup" className="text-saffron">Setup</Link>.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="rounded-xl border border-ink-line bg-ink-soft px-4 py-2.5 text-sm text-white outline-none focus:border-saffron/50"
          >
            {models.length === 0 && <option>Loading models…</option>}
            {models.map((m) => (
              <option key={m.id} value={m.id} disabled={!m.routable}>
                {m.name} {m.routable ? "" : "— not configured"}
              </option>
            ))}
          </select>
          <button onClick={run} disabled={running || !selected || routableModels.length === 0} className="btn-primary disabled:opacity-50">
            {running ? <Spinner label="Evaluating…" /> : (<><Play className="h-4 w-4" /> Run benchmark</>)}
          </button>
          {routableModels.length === 0 && (
            <span className="text-sm text-amber-300">No models configured yet.</span>
          )}
        </div>

        {runErr && <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">{runErr}</p>}

        {result && (
          <div className="mt-6 rounded-xl border border-ink-line bg-ink/50 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500">Overall score</div>
                <div className="text-3xl font-bold text-white">
                  {result.overall.toFixed(1)}
                  <span className="ml-1 text-base font-normal text-slate-500">
                    ± {result.overallStderr.toFixed(1)} /100
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {result.itemCount} items scored (95% CI ≈ ±{(result.overallStderr * 1.96).toFixed(1)})
                  {result.dynamicCount > 0 && (
                    <span className="ml-1 text-bharat-green">· incl. {result.dynamicCount} fresh contamination-resistant</span>
                  )}
                </div>
              </div>
              <Link href="/leaderboard" className="btn-ghost">See it on the leaderboard</Link>
            </div>

            {/* Locale axis split — Indic vs Global */}
            {result.locales.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">
                {result.locales.map((l) => (
                  <div key={l.locale} className="flex-1 rounded-lg border border-ink-line bg-ink-soft/60 p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-white">{LOCALE_LABEL[l.locale]}</span>
                      <span className="text-slate-400">{l.score.toFixed(1)} · {l.count} items</span>
                    </div>
                    <div className="mt-2"><ScoreBar value={l.score} /></div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 space-y-3">
              {result.categories.map((c) => (
                <div key={c.category}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-slate-300">{CATEGORY_LABEL[c.category]}</span>
                    <span className="text-slate-400">{(c.score * 100).toFixed(0)}% · {c.count} items</span>
                  </div>
                  <ScoreBar value={c.score * 100} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Category cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(([cat, count]) => (
          <button
            key={cat}
            onClick={() => setFilter(filter === cat ? "all" : cat)}
            className={clsx(
              "card p-5 text-left transition",
              filter === cat ? "border-saffron/50" : "hover:border-ink-line"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">{CATEGORY_LABEL[cat]}</span>
              <span className="badge border-ink-line bg-ink-soft text-slate-400">{count}</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">{CATEGORY_BLURB[cat]}</p>
          </button>
        ))}
      </div>

      {/* Item explorer */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          {filter === "all" ? "All items" : CATEGORY_LABEL[filter]} · {visible.length}
        </h3>
        {filter !== "all" && (
          <button onClick={() => setFilter("all")} className="text-sm text-saffron">Clear filter</button>
        )}
      </div>
      <div className="mt-4 space-y-3">
        {visible.map((it) => (
          <div key={it.id} className="card p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="badge border-saffron/30 bg-saffron/10 text-saffron-soft">{CATEGORY_LABEL[it.category]}</span>
              <span className={clsx("badge", it.locale === "GLOBAL" ? "border-bharat-blue/40 bg-bharat-blue/10 text-bharat-chakra" : "border-saffron/30 bg-saffron/10 text-saffron-soft")}>
                {LOCALE_LABEL[it.locale]}
              </span>
              <span className="badge border-ink-line bg-ink-soft text-slate-300">{LANGUAGE_LABEL[it.language]}</span>
              <span className="badge border-ink-line bg-ink-soft text-slate-400">{it.difficulty}</span>
              <span className="badge border-ink-line bg-ink-soft text-slate-500">scoring: {it.scoring}</span>
            </div>
            <p className="mt-2 text-sm text-slate-200">{it.prompt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
