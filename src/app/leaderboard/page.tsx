"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { RefreshCw, Trophy } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/types";
import { KindBadge, ScoreBar, SectionHeading, Spinner } from "@/components/ui";
import { GradeBadge } from "@/components/Sovereignty";
import type { SovGrade } from "@/lib/sovereignty";
import { flagFor } from "@/lib/labels";

type SortKey = "bharat" | "sovereignty";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState<SortKey>("bharat");

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/leaderboard", { cache: "no-store" });
      const j = await r.json();
      setEntries(j.leaderboard);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  const { ranked, unranked } = useMemo(() => {
    const all = entries || [];
    if (sort === "sovereignty") {
      const r = [...all].sort((a, b) => b.sovereignty - a.sovereignty).map((e, i) => ({ ...e, rank: i + 1 }));
      return { ranked: r, unranked: [] as LeaderboardEntry[] };
    }
    const scored = all
      .filter((e) => e.bharatScore != null)
      .sort((a, b) => (b.bharatScore ?? 0) - (a.bharatScore ?? 0))
      .map((e, i) => ({ ...e, rank: i + 1 }));
    const rest = all.filter((e) => e.bharatScore == null);
    return { ranked: scored, unranked: rest };
  }, [entries, sort]);

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Live rankings"
          title="The Bharat Index"
          desc="One score per model, blending human-preference Elo with objective benchmark accuracy. Toggle to the Sovereignty Score — a novel metric for how sovereign-aligned a model is for India."
        />
        <button onClick={load} className="btn-ghost mb-8" disabled={loading}>
          <RefreshCw className={clsx("h-4 w-4", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      {/* Sort toggle */}
      <div className="mb-5 inline-flex rounded-xl border border-ink-line bg-ink-soft p-1 text-sm">
        <ToggleBtn active={sort === "bharat"} onClick={() => setSort("bharat")}>Bharat Index</ToggleBtn>
        <ToggleBtn active={sort === "sovereignty"} onClick={() => setSort("sovereignty")}>Sovereignty Score</ToggleBtn>
      </div>

      {!entries && (
        <div className="card p-10 text-center">
          <Spinner label="Loading rankings…" />
        </div>
      )}

      {entries && ranked.length === 0 && sort === "bharat" && (
        <div className="card p-10 text-center">
          <Trophy className="mx-auto h-8 w-8 text-slate-600" />
          <h3 className="mt-3 text-lg font-semibold text-white">No capability scores yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Run the benchmark on the <Link href="/benchmark" className="text-saffron">Benchmark</Link> page,
            or vote in the <Link href="/arena" className="text-saffron">Arena</Link>. First connect a model on{" "}
            <Link href="/setup" className="text-saffron">Setup</Link>. (Sovereignty Score is available now.)
          </p>
        </div>
      )}

      {entries && ranked.length > 0 && (
        <div className="card overflow-hidden">
          <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_6.5rem_7rem_6rem_5.5rem] gap-4 border-b border-ink-line px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 md:grid">
            <div>#</div>
            <div>Model</div>
            <div>Bharat Index</div>
            <div>Sovereignty</div>
            <div>Arena Elo</div>
            <div>Bench</div>
          </div>
          {ranked.map((e) => (
            <Row key={e.model.id} e={e} highlight={sort} />
          ))}
        </div>
      )}

      {entries && unranked.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">Awaiting capability evaluation</h3>
          <div className="flex flex-wrap gap-2">
            {unranked.map((e) => (
              <span key={e.model.id} className="badge border-ink-line bg-ink-soft text-slate-400">
                {flagFor(e.model.country)} {e.model.name}
                <span className="ml-1 text-slate-600">· Sov {e.sovereignty.toFixed(0)}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "rounded-lg px-3 py-1.5 font-medium transition",
        active ? "bg-saffron text-ink" : "text-slate-300 hover:text-white"
      )}
    >
      {children}
    </button>
  );
}

function Row({ e, highlight }: { e: LeaderboardEntry; highlight: SortKey }) {
  const top3 = e.rank <= 3;
  return (
    <div className="grid grid-cols-1 gap-3 border-b border-ink-line/60 px-6 py-4 last:border-0 md:grid-cols-[2.5rem_minmax(0,1fr)_6.5rem_7rem_6rem_5.5rem] md:items-center md:gap-4">
      <div className="flex items-center">
        <span className={clsx("flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold", top3 ? "bg-saffron text-ink" : "bg-ink-soft text-slate-300")}>
          {e.rank}
        </span>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-base">{flagFor(e.model.country)}</span>
          <Link href={`/certify/${e.model.id}`} className="truncate font-semibold text-white hover:text-saffron">
            {e.model.name}
          </Link>
          <KindBadge kind={e.model.kind} />
        </div>
        <div className="mt-0.5 truncate text-xs text-slate-500">
          {e.model.org}{e.model.params ? ` · ${e.model.params}` : ""} · {e.model.license}
        </div>
      </div>

      <div>
        {e.bharatScore != null ? (
          <>
            <div className="mb-1 flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{e.bharatScore.toFixed(1)}</span>
              <span className="text-xs text-slate-500">/100</span>
            </div>
            <ScoreBar value={e.bharatScore} />
          </>
        ) : (
          <span className="text-xs text-slate-600">not scored</span>
        )}
      </div>

      <div>
        <div className="mb-1 flex items-center gap-2">
          <span className={clsx("text-lg font-bold", highlight === "sovereignty" ? "text-bharat-green" : "text-white")}>
            {e.sovereignty.toFixed(1)}
          </span>
          <GradeBadge grade={e.sovGrade as SovGrade} size="sm" />
          {!e.sovMeasured && <span className="text-[10px] uppercase tracking-wide text-slate-600">prov.</span>}
        </div>
        <ScoreBar value={e.sovereignty} />
      </div>

      <div className="text-sm">
        {e.arena ? (
          <>
            <div className="font-semibold text-white">{e.arena.elo}<span className="ml-1 text-xs font-normal text-slate-500">±{e.arena.ci}</span></div>
            <div className="text-xs text-slate-500">{e.arena.games} games</div>
          </>
        ) : (
          <span className="text-xs text-slate-600">no votes</span>
        )}
      </div>

      <div className="text-sm">
        {e.benchmark ? (
          <>
            <div className="font-semibold text-white">{e.benchmark.overall.toFixed(1)}</div>
            <div className="text-xs text-slate-500">{e.benchmark.itemCount} items</div>
          </>
        ) : (
          <span className="text-xs text-slate-600">not run</span>
        )}
      </div>
    </div>
  );
}
