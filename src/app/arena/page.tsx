"use client";

import { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Swords, Zap, AlertTriangle, ArrowRight } from "lucide-react";
import type { ModelRecord, VoteChoice } from "@/lib/types";
import { KindBadge, SectionHeading, Spinner } from "@/components/ui";
import { flagFor, LANGUAGE_LABEL } from "@/lib/labels";

interface Side {
  modelId: string;
  text: string;
  latencyMs: number;
  error?: string;
}
interface Battle {
  id: string;
  prompt: string;
  language: keyof typeof LANGUAGE_LABEL;
  category: string;
  a: Side;
  b: Side;
}
interface Reveal {
  a: ModelRecord;
  b: ModelRecord;
  ratings: Record<string, { elo: number }>;
}

export default function ArenaPage() {
  const [battle, setBattle] = useState<Battle | null>(null);
  const [loading, setLoading] = useState(false);
  const [voting, setVoting] = useState(false);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [choice, setChoice] = useState<VoteChoice | null>(null);
  const [err, setErr] = useState<{ kind: string; message: string } | null>(null);

  async function newBattle() {
    setLoading(true);
    setErr(null);
    setReveal(null);
    setChoice(null);
    setBattle(null);
    try {
      const r = await fetch("/api/arena/battle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const j = await r.json();
      if (!r.ok) {
        setErr({ kind: j.error || "error", message: j.message || "Could not start a battle." });
        return;
      }
      setBattle(j.battle);
    } catch (e) {
      setErr({ kind: "network", message: String(e) });
    } finally {
      setLoading(false);
    }
  }

  async function vote(c: VoteChoice) {
    if (!battle || voting || reveal) return;
    setVoting(true);
    setChoice(c);
    try {
      const r = await fetch("/api/arena/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          battleId: battle.id,
          modelA: battle.a.modelId,
          modelB: battle.b.modelId,
          choice: c,
          language: battle.language,
        }),
      });
      const j = await r.json();
      if (r.ok) {
        setReveal({ a: j.reveal.a, b: j.reveal.b, ratings: j.ratings });
      }
    } finally {
      setVoting(false);
    }
  }

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Human preference"
          title="The Arena"
          desc="Two anonymous models answer the same Indian-context prompt. Pick the better answer — your vote updates their live Elo. Identities stay hidden until you vote."
        />
        <Link href="/leaderboard" className="btn-ghost mb-8">
          View leaderboard <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Empty / start state */}
      {!battle && !loading && !err && (
        <div className="card p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-soft text-saffron">
            <Swords className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-white">Ready to judge?</h3>
          <p className="mx-auto mt-2 max-w-md text-slate-400">
            Each battle calls two real models live. Cast your vote to shape the sovereign leaderboard.
          </p>
          <button onClick={newBattle} className="btn-primary mx-auto mt-6">
            <Zap className="h-4 w-4" /> Start a battle
          </button>
        </div>
      )}

      {/* Error state */}
      {err && (
        <div className="card border-amber-500/30 p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h3 className="font-semibold text-white">
                {err.kind === "need_providers" ? "No live models configured" : "Battle could not start"}
              </h3>
              <p className="mt-1 text-sm text-slate-400">{err.message}</p>
              <div className="mt-4 flex gap-3">
                <Link href="/setup" className="btn-primary">Open Setup</Link>
                <button onClick={newBattle} className="btn-ghost">Try again</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card p-12 text-center">
          <Spinner label="Two models are thinking…" />
        </div>
      )}

      {/* Battle */}
      {battle && (
        <div>
          <div className="card mb-5 p-5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="badge border-ink-line bg-ink-soft text-slate-300">
                {LANGUAGE_LABEL[battle.language] || battle.language}
              </span>
              <span className="badge border-ink-line bg-ink-soft text-slate-300">{battle.category}</span>
            </div>
            <p className="mt-3 text-lg font-medium text-white">{battle.prompt}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <AnswerCard side="A" text={battle.a.text} model={reveal?.a} latency={battle.a.latencyMs} highlight={choice === "a"} />
            <AnswerCard side="B" text={battle.b.text} model={reveal?.b} latency={battle.b.latencyMs} highlight={choice === "b"} />
          </div>

          {!reveal ? (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              <VoteBtn label="👈 A is better" onClick={() => vote("a")} disabled={voting} />
              <VoteBtn label="🤝 Tie" subtle onClick={() => vote("tie")} disabled={voting} />
              <VoteBtn label="👎 Both bad" subtle onClick={() => vote("both_bad")} disabled={voting} />
              <VoteBtn label="B is better 👉" onClick={() => vote("b")} disabled={voting} />
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-3">
              <p className="text-sm text-slate-400">
                Vote recorded. Ratings updated — see the{" "}
                <Link href="/leaderboard" className="text-saffron">leaderboard</Link>.
              </p>
              <button onClick={newBattle} className="btn-primary">
                <Zap className="h-4 w-4" /> Next battle
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AnswerCard({
  side,
  text,
  model,
  latency,
  highlight,
}: {
  side: string;
  text: string;
  model?: ModelRecord;
  latency: number;
  highlight?: boolean;
}) {
  return (
    <div className={clsx("card flex flex-col p-5 transition", highlight && "border-saffron/60 shadow-glow")}>
      <div className="mb-3 flex items-center justify-between">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-soft text-sm font-bold text-saffron">
          {side}
        </span>
        {model ? (
          <span className="flex items-center gap-1.5 text-sm">
            <span>{flagFor(model.country)}</span>
            <span className="font-semibold text-white">{model.name}</span>
            <KindBadge kind={model.kind} />
          </span>
        ) : (
          <span className="text-xs text-slate-600">{(latency / 1000).toFixed(1)}s · hidden</span>
        )}
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{text || "—"}</p>
    </div>
  );
}

function VoteBtn({
  label,
  onClick,
  disabled,
  subtle,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  subtle?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50",
        subtle
          ? "border border-ink-line text-slate-300 hover:border-saffron/40 hover:text-white"
          : "bg-ink-soft text-white hover:bg-saffron hover:text-ink"
      )}
    >
      {label}
    </button>
  );
}
