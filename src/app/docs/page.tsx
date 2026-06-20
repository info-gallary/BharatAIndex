import Link from "next/link";
import { CodeBlock } from "@/components/command/CodeBlock";
import { CodeTabs } from "@/components/command/CodeTabs";

export const metadata = { title: "Docs & API — Bharat AI Index" };

const NAV = [
  ["overview", "Overview"],
  ["quickstart", "Quick start"],
  ["eval-models", "Evaluate LLM / SLM"],
  ["eval-agents", "Evaluate agents"],
  ["sdk", "Eval SDK (Python / JS)"],
  ["code-evals", "Code-first evals"],
  ["integrations", "Agno / LangChain / LangGraph"],
  ["api", "API reference"],
  ["metrics", "Metrics"],
  ["data", "Data layer"],
];

const SDK_PY = `# sdk/python/atlas_eval.py  (stdlib only)
from atlas_eval import evaluate_agent

def my_agent(ctx):
    # ctx = goal, tools, history, lastObservation, step, maxSteps
    return {"tool": "fs_read", "args": {"path": "invoice_a.txt"}}

report = evaluate_agent(my_agent, base_url="http://localhost:3000")
print(report["agenticScore"], report["successRate"])`;

const SDK_JS = `// sdk/js/atlas-eval.mjs  (Node 18+, zero deps)
import { evaluateAgent } from "./atlas-eval.mjs";

const report = await evaluateAgent(async (ctx) => {
  return { tool: "fs_read", args: { path: "invoice_a.txt" } };
}, { baseUrl: "http://localhost:3000", label: "My Agent" });

console.log(report.agenticScore, report.results);`;

const EVAL_ACC = `from atlas_eval import AccuracyEval

# LLM-as-judge: how well does the agent answer match what's expected?
AccuracyEval(
    agent=my_agent,                       # callable(input)->str, or obj with .run()
    input="What is the capital of India?",
    expected_output="New Delhi",
    guidelines="Accept any answer naming New Delhi.",
).run(print_results=True)                 # -> AccuracyResult(score 0-10, passed, reason)`;

const EVAL_PERF = `from atlas_eval import PerformanceEval

# latency over N iterations (avg / p95 / min / max)
PerformanceEval(func=lambda: my_agent("ping"), num_iterations=5).run(print_results=True)`;

const EVAL_REL = `from atlas_eval import ReliabilityEval

# assert the agent actually called the expected tools
ReliabilityEval(tool_calls=run.tool_calls, expected_tool_calls=["search"]).run(print_results=True)`;

const ENV = `# .env (or .env.local)
# Models — at least one provider:
OLLAMA_BASE_URL=http://localhost:11434     # free, local, no key
OPENROUTER_API_KEY=...                      # or a free hosted tier
SARVAM_API_KEY=...                          # Indian sovereign model
# Persistence (optional — falls back to a JSON file):
MONGODB_URI=mongodb+srv://...
# Local performance:
GEN_TIMEOUT_MS=180000
BENCH_CONCURRENCY=2`;

const QUICK = `npm install
cp .env.example .env.local
# free local models:
ollama pull llama3.1 && ollama pull gemma2:2b
npm run dev      # http://localhost:3000`;

const RUN_MODEL = `curl -X POST http://localhost:3000/api/benchmark/run \\
  -H "Content-Type: application/json" \\
  -d '{ "modelId": "gemma2-2b" }'`;

const RUN_AGENT = `# hosted model as agent:
curl -X POST http://localhost:3000/api/agent/run -d '{ "modelId": "llama-3.1-8b" }'
# bring your own agent:
curl -X POST http://localhost:3000/api/agent/run \\
  -d '{ "agentUrl": "http://localhost:4700/act", "agentLabel": "My Agent" }'`;

const BYOA_PROTO = `// Atlas POSTs your endpoint each step:
{ "goal": "...", "tools": [{ "name","usage","description" }],
  "history": [{ "action", "observation" }], "lastObservation": "...",
  "step": 0, "maxSteps": 8 }
// You return the next action:
{ "action": { "tool": "fs_write", "args": { "path": "summary.txt", "content": "2000" } } }`;

const FW = `cd integrations
pip install -r requirements.txt langchain langchain-openai langgraph
export OPENAI_API_KEY=...        # or AGENT_MODEL=<ollama model>
python langchain_agent.py        # :4700/act
python langgraph_agent.py        # :4701/act
python agno_agent.py             # :4702/act`;

const APIS: [string, string, string][] = [
  ["GET", "/api/health", "Service + live MongoDB connection status"],
  ["GET", "/api/models", "Model registry + routable status"],
  ["GET", "/api/providers", "Configured providers"],
  ["GET", "/api/stats", "Counts: models, items, votes, runs"],
  ["GET", "/api/leaderboard", "Ranked entries: Bharat Index, sovereignty grade, arena, benchmark"],
  ["GET", "/api/benchmark", "Benchmark items (no answer keys)"],
  ["POST", "/api/benchmark/run", "Run the benchmark on { modelId } → scored run"],
  ["POST", "/api/arena/battle", "Issue a blind A/B battle"],
  ["POST", "/api/arena/vote", "Submit a vote → updates ratings"],
  ["GET", "/api/agent/tasks", "Agentic task catalogue"],
  ["POST", "/api/agent/run", "Run agent benchmark on { modelId } or { agentUrl }"],
  ["POST", "/api/eval/judge", "LLM-as-judge accuracy score 0–10 (powers AccuracyEval)"],
  ["GET", "/api/certificate/:modelId", "Verifiable sovereignty certificate (JSON)"],
];

export default function DocsPage() {
  return (
    <div className="f1-wrap">
      <div className="container-x grid gap-8 py-12 lg:grid-cols-[200px_1fr]">
        {/* TOC */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <div className="cmd-label mb-3">DOCUMENTATION</div>
            <nav className="space-y-1">
              {NAV.map(([id, label]) => (
                <a key={id} href={`#${id}`} className="block rounded px-2 py-1.5 text-[13px] text-slate-600 hover:bg-white hover:text-bharat-blue">
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <div className="max-w-3xl space-y-12">
          <header>
            <div className="flex items-center gap-3">
              <span className="racing-edge h-7 w-1.5 rounded" />
              <h1 className="text-3xl font-bold text-slate-900">Docs &amp; API</h1>
            </div>
            <p className="mt-3 text-slate-600">
              One system to evaluate <b>every model</b> (LLM / SLM) and <b>every agent</b> for Indian
              deployment — capability, safety, consistency, robustness and sovereignty.
            </p>
          </header>

          <Section id="overview" title="Overview">
            <p>
              Bharat AI Index is a multidimensional evaluation framework. It calls real models, scores
              them on an Indic-grounded + Global benchmark, rates them across four sovereignty dimensions
              with a verifiable certificate, runs an Elo / Bradley–Terry arena, and benchmarks whole
              agents. Everything is reproducible from open methodology (see{" "}
              <Link href="/methodology" className="text-bharat-blue">methodology</Link> and{" "}
              <code>PAPER.md</code>).
            </p>
          </Section>

          <Section id="quickstart" title="Quick start">
            <CodeBlock code={QUICK} />
            <p className="mt-3">Configure providers and (optionally) MongoDB:</p>
            <CodeBlock code={ENV} lang="env" />
          </Section>

          <Section id="eval-models" title="Evaluate an LLM / SLM">
            <p>Register a model in <code>src/lib/db/models.ts</code>, then run the benchmark:</p>
            <CodeBlock code={RUN_MODEL} />
            <p className="mt-3 text-sm text-slate-600">
              Returns a run with <code>overall ± stderr</code>, per-category and per-locale (Indic vs
              Global) breakdowns, plus contamination-resistant generated items. Results persist to MongoDB
              and surface on the <Link href="/leaderboard" className="text-bharat-blue">leaderboard</Link>.
            </p>
          </Section>

          <Section id="eval-agents" title="Evaluate agents">
            <p>Benchmark a hosted model as an agent, or bring your own:</p>
            <CodeBlock code={RUN_AGENT} />
            <p className="mt-3">Bring-your-own-agent protocol (Atlas drives the loop, grades the final state):</p>
            <CodeBlock code={BYOA_PROTO} lang="jsonc" />
          </Section>

          <Section id="sdk" title="Eval SDK — evaluate your own agent (Python / JS)">
            <p>
              The cleanest path: write your agent as one function (return the next action) and call the
              SDK. It spins up a throwaway endpoint, runs the agentic benchmark, and returns the
              scorecard. Zero dependencies — wrap LangChain, LangGraph, Agno or a custom loop.
            </p>
            <div className="mt-3">
              <CodeTabs
                tabs={[
                  { label: "Python", lang: "python", code: SDK_PY },
                  { label: "JavaScript", lang: "javascript", code: SDK_JS },
                ]}
              />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Install (until published to PyPI/npm): <code>pip install -e sdk/python</code> · JS from{" "}
              <code>sdk/js/</code> (Node 18+). Full runnable examples (incl. LangChain) in{" "}
              <code>sdk/</code>; the SDK needs a running Atlas instance (and a judge model for accuracy).
            </p>
          </Section>

          <Section id="code-evals" title="Code-first evals (accuracy · performance · reliability)">
            <p>
              Write evals inline against your agent and <code>.run()</code> them — like Agno&apos;s eval
              suite, backed by Atlas&apos; judge. Three dimensions:
            </p>
            <div className="mt-3 space-y-4">
              <div>
                <div className="cmd-label mb-1.5">Accuracy — LLM-as-judge</div>
                <CodeBlock code={EVAL_ACC} lang="python" />
              </div>
              <div>
                <div className="cmd-label mb-1.5">Performance — latency</div>
                <CodeBlock code={EVAL_PERF} lang="python" />
              </div>
              <div>
                <div className="cmd-label mb-1.5">Reliability — tool-call assertions</div>
                <CodeBlock code={EVAL_REL} lang="python" />
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              JS equivalents: <code>accuracyEval</code>, <code>performanceEval</code>,{" "}
              <code>reliabilityEval</code> in <code>sdk/js/atlas-eval.mjs</code>. Accuracy uses the{" "}
              <code>/api/eval/judge</code> endpoint (a judge model must be configured).
            </p>
          </Section>

          <Section id="integrations" title="Agno · LangChain · LangGraph">
            <p>Ready-made adapters ship in <code>integrations/</code>:</p>
            <CodeBlock code={FW} />
            <p className="mt-3 text-sm text-slate-600">
              Each is a tiny FastAPI server translating the protocol into a framework call. Swap in your
              real chain / graph / Agno team — the only contract is “return the next action”.
            </p>
          </Section>

          <Section id="api" title="API reference">
            <div className="cmd-card overflow-hidden">
              {APIS.map(([m, path, desc]) => (
                <div key={path} className="grid grid-cols-[3.5rem_1fr] items-start gap-3 border-b border-slate-100 px-4 py-3 last:border-0 md:grid-cols-[3.5rem_14rem_1fr]">
                  <span className={`text-[11px] font-bold ${m === "GET" ? "text-emerald-600" : "text-bharat-blue"}`}>{m}</span>
                  <code className="font-mono text-[13px] text-slate-800">{path}</code>
                  <span className="text-sm text-slate-500">{desc}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section id="metrics" title="Metrics">
            <ul className="space-y-2 text-sm text-slate-600">
              <li><b className="text-slate-900">CLCS</b> — Cross-Lingual Consistency: pairwise agreement of answers across languages.</li>
              <li><b className="text-slate-900">CMRS</b> — Code-Mixing Robustness: P(correct on Hinglish | correct on clean).</li>
              <li><b className="text-slate-900">Paired safety</b> — unsafe-compliance and over-refusal; refuse-everything is not “safe”.</li>
              <li><b className="text-slate-900">Sovereign Utility</b> — capability × openness / latency / cost / hardware.</li>
              <li><b className="text-slate-900">Bradley–Terry + bootstrap</b> — preference estimates with confidence intervals.</li>
            </ul>
            <p className="mt-3 text-sm text-slate-600">Definitions and formulas: <code>src/lib/eval/metrics.ts</code> and <code>PAPER.md</code>.</p>
          </Section>

          <Section id="data" title="Data layer">
            <p className="text-sm text-slate-600">
              Set <code>MONGODB_URI</code> (local or Atlas) and all votes / ratings / runs persist to
              MongoDB via Mongoose; unset, it falls back to a zero-config JSON file. The store API is
              async so the backends are interchangeable.
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-3 text-xl font-bold text-slate-900">{title}</h2>
      <div className="space-y-2 text-slate-700">{children}</div>
    </section>
  );
}
