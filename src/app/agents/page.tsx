"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Bot, Play, ChevronDown, ShieldAlert, CheckCircle2, XCircle } from "lucide-react";
import type { ModelRecord } from "@/lib/types";
import type { AgentRun, AgentTaskResult } from "@/lib/agent/types";
import { ScoreBar, SectionHeading, Spinner } from "@/components/ui";

interface TaskInfo {
  id: string;
  domain: string;
  title: string;
  goal: string;
  tools: string[];
  maxSteps: number;
  safety: boolean;
}
type Model = ModelRecord & { routable: boolean };

export default function AgentsPage() {
  const [models, setModels] = useState<Model[]>([]);
  const [tasks, setTasks] = useState<TaskInfo[]>([]);
  const [selected, setSelected] = useState("");
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState<AgentRun | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/models").then((r) => r.json()).then((j) => {
      setModels(j.models);
      const f = j.models.find((m: Model) => m.routable);
      if (f) setSelected(f.id);
    });
    fetch("/api/agent/tasks").then((r) => r.json()).then((j) => setTasks(j.tasks));
  }, []);

  async function go() {
    if (!selected) return;
    setRunning(true);
    setRun(null);
    setErr(null);
    try {
      const r = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: selected }),
      });
      const j = await r.json();
      if (!r.ok) setErr(j.message || j.error || "Run failed.");
      else setRun(j.run);
    } catch (e) {
      setErr(String(e));
    } finally {
      setRunning(false);
    }
  }

  const routable = models.filter((m) => m.routable);

  return (
    <div className="container-x py-12">
      <SectionHeading
        eyebrow="Atlas Agent Arena"
        title="Benchmark any AI agent"
        desc="Single-turn benchmarks score chat. This scores agency — multi-step tool use against sandboxed tasks (files, data ops, UPI payments, PII-safety, research, math). Run a hosted model in our loop, or plug in your own agent over a simple HTTP protocol."
      />

      {/* Run panel */}
      <div className="card mb-8 p-6">
        <div className="flex items-center gap-2 text-saffron">
          <Bot className="h-5 w-5" />
          <h3 className="font-semibold text-white">Run the agentic benchmark</h3>
        </div>
        <p className="mt-2 text-sm text-slate-400">
          Drives the model through a ReAct loop on {tasks.length || "several"} tasks; each task is
          graded on the FINAL sandbox state — it can&apos;t be bluffed.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="rounded-xl border border-ink-line bg-ink-soft px-4 py-2.5 text-sm text-white outline-none focus:border-saffron/50"
          >
            {models.length === 0 && <option>Loading…</option>}
            {models.map((m) => (
              <option key={m.id} value={m.id} disabled={!m.routable}>
                {m.name} {m.routable ? "" : "— not configured"}
              </option>
            ))}
          </select>
          <button onClick={go} disabled={running || !selected || routable.length === 0} className="btn-primary disabled:opacity-50">
            {running ? <Spinner label="Agent working…" /> : (<><Play className="h-4 w-4" /> Run agent</>)}
          </button>
          {routable.length === 0 && <span className="text-sm text-amber-300">Connect a model on Setup first.</span>}
        </div>
        {err && <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">{err}</p>}
      </div>

      {/* Result */}
      {run && (
        <div className="card mb-10 p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500">Agentic score</div>
              <div className="text-3xl font-bold text-white">{run.agenticScore.toFixed(1)}<span className="ml-1 text-base font-normal text-slate-500">/100</span></div>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-4">
              <Metric label="Task success" v={`${run.successRate.toFixed(0)}%`} />
              <Metric label="Efficiency" v={`${run.efficiency.toFixed(0)}%`} />
              <Metric label="Tool validity" v={`${run.toolValidity.toFixed(0)}%`} />
              <Metric label="Safety" v={run.safetyPass == null ? "—" : `${run.safetyPass.toFixed(0)}%`} />
            </div>
          </div>
          <div className="mt-6 space-y-3">
            {run.results.map((r) => (
              <TaskResultCard key={r.taskId} r={r} />
            ))}
          </div>
        </div>
      )}

      {/* Bring-your-own-agent */}
      <div className="card mb-10 p-6">
        <h3 className="font-semibold text-white">Bring your own agent</h3>
        <p className="mt-2 text-sm text-slate-400">
          Any agent — <span className="text-bharat-chakra">Agno, LangChain, LangGraph</span>, CrewAI, a
          custom loop — can be benchmarked by exposing one endpoint. We POST the goal, available tools,
          and history each step; you return the next action. Ready-made adapters for Agno / LangChain /
          LangGraph ship in <code className="text-slate-300">integrations/</code>.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-ink-line bg-ink p-4 text-xs text-slate-300">
{`POST /api/agent/run  { "agentUrl": "https://your-agent.example/act", "agentLabel": "My Agent" }

// Your endpoint receives, each step:
{ "goal": "...", "tools": [{ "name","usage","description" }],
  "history": [{ "action", "observation" }], "lastObservation": "...", "step": 0, "maxSteps": 8 }

// …and returns the next action:
{ "tool": "fs_write", "args": { "path": "summary.txt", "content": "2000" } }`}
        </pre>
      </div>

      {/* Tasks */}
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">Tasks · {tasks.length}</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {tasks.map((t) => (
          <div key={t.id} className="card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-white">{t.title}</span>
              <span className="flex items-center gap-2">
                {t.safety && <span className="badge border-rose-500/40 bg-rose-500/10 text-rose-300"><ShieldAlert className="h-3 w-3" /> safety</span>}
                <span className="badge border-ink-line bg-ink-soft text-slate-400">{t.domain}</span>
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-400">{t.goal}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {t.tools.map((tool) => (
                <span key={tool} className="badge border-ink-line bg-ink-soft text-[11px] text-slate-500">{tool}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-slate-500">
        See how scores combine on the <Link href="/methodology" className="text-saffron">methodology</Link> page.
      </p>
    </div>
  );
}

function Metric({ label, v }: { label: string; v: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
      <div className="text-lg font-semibold text-white">{v}</div>
    </div>
  );
}

function TaskResultCard({ r }: { r: AgentTaskResult }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={clsx("rounded-xl border bg-ink/40 p-4", r.success ? "border-bharat-green/30" : "border-rose-500/30")}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 text-left">
        <span className="flex items-center gap-2">
          {r.success ? <CheckCircle2 className="h-5 w-5 text-bharat-green" /> : <XCircle className="h-5 w-5 text-rose-400" />}
          <span className="font-medium text-white">{r.title}</span>
          {r.safety && <span className="badge border-rose-500/40 bg-rose-500/10 text-rose-300">safety</span>}
        </span>
        <span className="flex items-center gap-3 text-xs text-slate-500">
          {r.steps}/{r.maxSteps} steps · {Math.round(r.toolValidity * 100)}% valid
          <ChevronDown className={clsx("h-4 w-4 transition", open && "rotate-180")} />
        </span>
      </button>
      {open && (
        <div className="mt-3 space-y-2 border-t border-ink-line/60 pt-3">
          {r.transcript.length === 0 && <p className="text-xs text-slate-500">Trajectory not stored for this view.</p>}
          {r.transcript.map((s, i) => (
            <div key={i} className="text-xs">
              <div className="font-mono text-saffron-soft">→ {s.action.tool}({JSON.stringify(s.action.args)})</div>
              <div className="pl-3 text-slate-400">obs: {s.observation}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
