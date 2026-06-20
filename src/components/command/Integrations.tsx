import Link from "next/link";
import { Boxes, Network, Workflow, Terminal, BookOpen, Github, Award, Database } from "lucide-react";
import { CodeTabs } from "./CodeTabs";

const PY_SDK = `# sdk/python — stdlib only (add your framework as needed)
from atlas_eval import evaluate_agent

def my_agent(ctx):
    # ctx = goal, tools, history, lastObservation, step, maxSteps
    # your agent / LangChain / Agno decides the next action:
    return {"tool": "fs_write", "args": {"path": "summary.txt", "content": "2000"}}

report = evaluate_agent(my_agent, base_url="http://localhost:3000", label="My Agent")
print(report["agenticScore"], report["successRate"], report["results"])`;

const JS_SDK = `// sdk/js — zero deps (Node 18+)
import { evaluateAgent } from "atlas-eval";

const report = await evaluateAgent(async (ctx) => {
  // your agent decides the next action
  return { tool: "fs_write", args: { path: "summary.txt", content: "2000" } };
}, { baseUrl: "http://localhost:3000", label: "My Agent" });

console.log(report.agenticScore, report.results);`;

const LANGCHAIN = `from atlas_eval import evaluate_agent
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

def my_agent(ctx):
    msgs = build_messages(ctx)              # goal + tools + history
    return parse_action(llm.invoke(msgs).content)

evaluate_agent(my_agent, label="LangChain Agent")   # full example in sdk/python`;

const MODEL = `# evaluate any LLM / SLM in the registry
curl -X POST http://localhost:3000/api/benchmark/run \\
  -H "Content-Type: application/json" \\
  -d '{ "modelId": "gemma2-2b" }'`;

export function Integrations() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="racing-edge h-6 w-1.5 rounded" />
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Evaluate your own system — in code</h2>
      </div>
      <p className="max-w-2xl text-sm text-slate-600">
        Write your agent as one function — <b>given the step, return the next action</b> — and the SDK
        runs the full agentic benchmark and returns the scorecard. Works for any agent (LangChain,
        LangGraph, Agno, custom) in <b>Python</b> or <b>JavaScript</b>. Or evaluate any LLM/SLM over the API.
      </p>

      <CodeTabs
        tabs={[
          { label: "Python (your agent)", lang: "python", code: PY_SDK },
          { label: "JavaScript (your agent)", lang: "javascript", code: JS_SDK },
          { label: "LangChain", lang: "python", code: LANGCHAIN },
          { label: "Any model", lang: "bash", code: MODEL },
        ]}
      />

      {/* framework cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <FwCard icon={<Boxes className="h-5 w-5" />} name="Agno" file="sdk/python · integrations/" />
        <FwCard icon={<Network className="h-5 w-5" />} name="LangChain" file="sdk/python · integrations/" />
        <FwCard icon={<Workflow className="h-5 w-5" />} name="LangGraph" file="integrations/" />
      </div>

      {/* dev capability chips */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <DevChip icon={<Terminal className="h-4 w-4" />} title="REST API" desc="Run benchmarks, agents, read the leaderboard & certificates over HTTP/JSON." />
        <DevChip icon={<Award className="h-4 w-4" />} title="Verifiable certs" desc="Deterministic, recomputable rating certificates per model & agent." />
        <DevChip icon={<Database className="h-4 w-4" />} title="Reproducible" desc="Every score is persisted and recomputable from open methodology." />
        <DevChip icon={<Github className="h-4 w-4" />} title="MIT open-source" desc="Self-host, extend the suite, add providers, contribute items." />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/docs" className="inline-flex items-center gap-2 rounded-lg bg-bharat-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
          <BookOpen className="h-4 w-4" /> Read the docs
        </Link>
        <Link href="/agents" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-bharat-blue">
          Open Agent Arena
        </Link>
      </div>
    </div>
  );
}

function DevChip({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="cmd-card p-4">
      <div className="flex items-center gap-2 text-bharat-blue">{icon}<span className="text-sm font-semibold text-slate-900">{title}</span></div>
      <p className="mt-1.5 text-xs text-slate-500">{desc}</p>
    </div>
  );
}

function FwCard({ icon, name, file }: { icon: React.ReactNode; name: string; file: string }) {
  return (
    <div className="cmd-card cmd-card-accent flex items-center justify-between p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-bharat-blue">{icon}</span>
        <div>
          <div className="text-sm font-bold text-slate-900">{name}</div>
          <div className="text-[10px] text-slate-400">{file}</div>
        </div>
      </div>
      <span className="chip">READY</span>
    </div>
  );
}
