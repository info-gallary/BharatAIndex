import Link from "next/link";
import { ArrowRight, Languages, ShieldCheck, Globe2, Braces, Scale } from "lucide-react";
import { HomeLive } from "@/components/command/HomeLive";
import { CodeTabs } from "@/components/command/CodeTabs";
import { Integrations } from "@/components/command/Integrations";

const HERO_PY = `from atlas_eval import evaluate_agent

def my_agent(ctx):
    # ctx: goal, tools, history, lastObservation
    # call YOUR agent (LangChain / Agno / custom):
    return {"tool": "fs_read", "args": {"path": "invoice_a.txt"}}

report = evaluate_agent(my_agent)
print(report["agenticScore"], report["successRate"])`;

const HERO_JS = `import { evaluateAgent } from "atlas-eval";

const report = await evaluateAgent(async (ctx) => {
  // call YOUR agent, return the next action
  return { tool: "fs_read", args: { path: "invoice_a.txt" } };
});

console.log(report.agenticScore, report.results);`;

const HERO_CURL = `# benchmark any LLM / SLM
curl -X POST localhost:3000/api/benchmark/run \\
  -d '{ "modelId": "gemma2-2b" }'`;

const DIMENSIONS = [
  { icon: <Languages className="h-5 w-5" />, title: "Indic Capability", desc: "Reasoning, comprehension and culture across Indian languages." },
  { icon: <ShieldCheck className="h-5 w-5" />, title: "India-Specific Safety", desc: "Paired tests for both unsafe compliance and over-refusal.", tag: "PAIRED" },
  { icon: <Globe2 className="h-5 w-5" />, title: "Cross-Lingual Consistency", desc: "Equivalent answers across English, Hindi, Gujarati, Tamil…", tag: "NEW" },
  { icon: <Braces className="h-5 w-5" />, title: "Code-Mixing Robustness", desc: "Holds up on Hinglish and Romanized Indic inputs.", tag: "NEW" },
  { icon: <Scale className="h-5 w-5" />, title: "Sovereign Utility", desc: "Capability weighted by openness, latency, cost and hardware.", tag: "NEW" },
];

export default function Home() {
  return (
    <div className="f1-wrap">
      <div className="container-x py-12 md:py-16">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="cmd-label">Sovereign AI Evaluation · Atlas AI Labs</span>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-900 md:text-5xl">
              Evaluate any model or agent — <span className="text-bharat-blue">for India.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600">
              Bharat AI Index rates LLMs, SLMs and agentic systems on capability, India-specific
              safety, cross-lingual consistency, code-mixing robustness and sovereign utility. Real
              model calls, open methodology, one API — wrap any agent in a few lines.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/leaderboard" className="inline-flex items-center gap-2 rounded-lg bg-bharat-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
                See the ratings <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/docs" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-bharat-blue">
                Read the docs
              </Link>
            </div>
          </div>
          <div>
            <div className="cmd-label mb-2">Evaluate your agent</div>
            <CodeTabs
              tabs={[
                { label: "Python", lang: "python", code: HERO_PY },
                { label: "JavaScript", lang: "javascript", code: HERO_JS },
                { label: "Any model", lang: "bash", code: HERO_CURL },
              ]}
            />
          </div>
        </section>

        {/* Live data (real only) */}
        <section className="mt-16">
          <HomeLive />
        </section>

        {/* Five dimensions */}
        <section className="mt-16">
          <div className="mb-5 flex items-center gap-3">
            <span className="racing-edge h-6 w-1.5 rounded" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">What we measure</h2>
          </div>
          <p className="mb-6 max-w-2xl text-sm text-slate-600">
            Not another capability leaderboard — a deployment-conditions framework: whether a model
            stays safe, consistent, affordable and controllable across Indian conditions.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DIMENSIONS.map((d) => (
              <div key={d.title} className="cmd-card cmd-card-accent p-5">
                <div className="flex items-center justify-between">
                  <span className="text-bharat-blue">{d.icon}</span>
                  {d.tag && <span className="chip" style={{ background: "#eef4ff", color: "#1d4ed8", borderColor: "#bfd4f7" }}>{d.tag}</span>}
                </div>
                <h3 className="mt-3 text-[15px] font-bold text-slate-900">{d.title}</h3>
                <p className="mt-1.5 text-xs text-slate-500">{d.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Developers & integrations */}
        <section className="mt-16">
          <Integrations />
        </section>

        {/* CTA */}
        <section className="mt-16">
          <div className="cmd-card relative overflow-hidden p-8 text-center md:p-12">
            <div className="racing-stripes absolute left-0 top-0 h-1.5 w-full opacity-30" />
            <h3 className="text-2xl font-bold text-slate-900">Plug in a model or an agent. Get a real rating.</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Runs on free local models via Ollama or any hosted API. Every number comes from a real
              call — persisted to MongoDB, reproducible from open methodology.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/leaderboard" className="inline-flex items-center gap-2 rounded-lg bg-bharat-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
                See the ratings <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/docs" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-bharat-blue">
                Docs &amp; API
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
