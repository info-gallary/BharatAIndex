import Link from "next/link";
import { Boxes, Network, Workflow, Terminal, BookOpen, Github, Award, Database } from "lucide-react";
import { CodeBlock } from "./CodeBlock";

const EVAL_MODEL = `# Evaluate ANY LLM / SLM on the Sovereign AI Benchmark
curl -X POST http://localhost:3000/api/benchmark/run \\
  -H "Content-Type: application/json" \\
  -d '{ "modelId": "gemma2-2b" }'
# -> { run: { overall, overallStderr, categories, locales, ... } }`;

const EVAL_AGENT = `# Evaluate a hosted model AS AN AGENT (multi-step tool use)
curl -X POST http://localhost:3000/api/agent/run \\
  -H "Content-Type: application/json" \\
  -d '{ "modelId": "llama-3.1-8b" }'
# -> { run: { agenticScore, successRate, toolValidity, safetyPass, results } }`;

const BYOA = `# Benchmark YOUR agent (Agno / LangChain / LangGraph / custom)
# 1) expose one endpoint that returns the next action each step
# 2) register it:
curl -X POST http://localhost:3000/api/agent/run \\
  -H "Content-Type: application/json" \\
  -d '{ "agentUrl": "http://localhost:4700/act", "agentLabel": "My LangChain Agent" }'`;

const LANGCHAIN = `# integrations/langchain_agent.py  (excerpt)
from langchain_openai import ChatOpenAI
from _protocol import build_system_prompt, history_turns, parse_action

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

@app.post("/act")
async def act(req):
    ctx = await req.json()
    msgs = [SystemMessage(build_system_prompt(ctx["goal"], ctx["tools"])), ...]
    return {"action": parse_action(llm.invoke(msgs).content)}`;

export function Integrations() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="racing-edge h-6 w-1.5 rounded" />
        <h2 className="font-mono text-xl font-bold tracking-tight text-slate-900">DEVELOPERS // INTEGRATIONS</h2>
      </div>
      <p className="max-w-2xl text-sm text-slate-600">
        One API to evaluate <b>every model</b> (LLM / SLM) and <b>every agent</b>. Open methodology,
        reproducible certificates, MongoDB persistence — wire it into your CI, your model registry, or
        your agent framework.
      </p>

      {/* dev capability chips */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <DevChip icon={<Terminal className="h-4 w-4" />} title="REST API" desc="Run benchmarks, agents, read the leaderboard & certificates over HTTP/JSON." />
        <DevChip icon={<Award className="h-4 w-4" />} title="Verifiable certs" desc="Deterministic, recomputable rating certificates per model & agent." />
        <DevChip icon={<Database className="h-4 w-4" />} title="MongoDB" desc="All runs persisted; bring your own Atlas cluster via MONGODB_URI." />
        <DevChip icon={<Github className="h-4 w-4" />} title="MIT open-source" desc="Self-host, extend the suite, add providers, contribute items." />
      </div>

      {/* code examples */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Example label="Evaluate an LLM / SLM" code={EVAL_MODEL} />
        <Example label="Evaluate an agent" code={EVAL_AGENT} />
        <Example label="Bring your own agent" code={BYOA} />
        <Example label="LangChain adapter" code={LANGCHAIN} lang="python" />
      </div>

      {/* framework cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <FwCard icon={<Boxes className="h-5 w-5" />} name="Agno" file="integrations/agno_agent.py" />
        <FwCard icon={<Network className="h-5 w-5" />} name="LangChain" file="integrations/langchain_agent.py" />
        <FwCard icon={<Workflow className="h-5 w-5" />} name="LangGraph" file="integrations/langgraph_agent.py" />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/docs" className="inline-flex items-center gap-2 rounded-lg bg-bharat-blue px-4 py-2.5 font-mono text-sm font-semibold text-white transition hover:bg-blue-700">
          <BookOpen className="h-4 w-4" /> READ THE DOCS
        </Link>
        <Link href="/agents" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm font-semibold text-slate-800 transition hover:border-bharat-blue">
          OPEN AGENT ARENA
        </Link>
      </div>
    </div>
  );
}

function Example({ label, code, lang }: { label: string; code: string; lang?: string }) {
  return (
    <div>
      <div className="cmd-label mb-1.5">{label}</div>
      <CodeBlock code={code} lang={lang} />
    </div>
  );
}

function DevChip({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="cmd-card p-4">
      <div className="flex items-center gap-2 text-bharat-blue">{icon}<span className="font-mono text-sm font-semibold text-slate-900">{title}</span></div>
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
          <div className="font-mono text-sm font-bold text-slate-900">{name}</div>
          <div className="font-mono text-[10px] text-slate-400">{file}</div>
        </div>
      </div>
      <span className="chip">READY</span>
    </div>
  );
}
