import Link from "next/link";
import { ArrowRight, Languages, ShieldCheck, Globe2, Braces, Scale, Sparkles } from "lucide-react";
import { CommandDashboard } from "@/components/command/CommandDashboard";
import { Integrations } from "@/components/command/Integrations";

const DIMENSIONS = [
  { icon: <Languages className="h-5 w-5" />, key: "01", title: "Indic Capability", desc: "Reasoning, comprehension and culture across Indian languages.", tag: null },
  { icon: <ShieldCheck className="h-5 w-5" />, key: "02", title: "India-Specific Safety", desc: "Paired tests measuring BOTH unsafe compliance and over-refusal.", tag: "PAIRED" },
  { icon: <Globe2 className="h-5 w-5" />, key: "03", title: "Cross-Lingual Consistency", desc: "Equivalent answers across English, Hindi, Gujarati, Tamil…", tag: "NEW" },
  { icon: <Braces className="h-5 w-5" />, key: "04", title: "Code-Mixing Robustness", desc: "Holds up on Hinglish and Romanized Indic inputs.", tag: "NEW" },
  { icon: <Scale className="h-5 w-5" />, key: "05", title: "Sovereign Utility", desc: "Capability weighted by openness, latency, cost and hardware.", tag: "NEW" },
];

export default function Home() {
  return (
    <div className="f1-wrap">
      <div className="container-x py-10 md:py-12">
        {/* command dashboard */}
        <CommandDashboard />

        {/* five dimensions */}
        <section className="mt-16">
          <div className="mb-5 flex items-center gap-3">
            <span className="racing-edge h-6 w-1.5 rounded" />
            <h2 className="font-mono text-xl font-bold tracking-tight text-slate-900">WHAT WE MEASURE // FIVE DIMENSIONS</h2>
          </div>
          <p className="mb-6 max-w-2xl text-sm text-slate-600">
            Not another capability leaderboard. A deployment-conditions framework: whether a model stays
            safe, consistent, affordable and controllable across Indian conditions.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DIMENSIONS.map((d) => (
              <div key={d.key} className="cmd-card cmd-card-accent p-5">
                <div className="flex items-center justify-between">
                  <span className="text-bharat-blue">{d.icon}</span>
                  {d.tag && (
                    <span className="chip" style={{ background: "#eef4ff", color: "#1d4ed8", borderColor: "#bfd4f7" }}>{d.tag}</span>
                  )}
                </div>
                <div className="cmd-label mt-3">DIM_{d.key}</div>
                <h3 className="mt-1 font-mono text-[15px] font-bold text-slate-900">{d.title}</h3>
                <p className="mt-1.5 text-xs text-slate-500">{d.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* developers & integrations */}
        <section className="mt-16">
          <Integrations />
        </section>

        {/* CTA */}
        <section className="mt-16">
          <div className="cmd-card relative overflow-hidden p-8 text-center md:p-12">
            <div className="racing-stripes absolute left-0 top-0 h-1.5 w-full opacity-30" />
            <Sparkles className="mx-auto h-7 w-7 text-bharat-blue" />
            <h3 className="mt-3 font-mono text-2xl font-bold text-slate-900">Plug in a model or an agent. Get a real, sovereign rating.</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Runs on free local models via Ollama or any hosted API. Every number comes from a real call —
              persisted to MongoDB, reproducible from open methodology.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/leaderboard" className="inline-flex items-center gap-2 rounded-lg bg-bharat-blue px-5 py-2.5 font-mono text-sm font-semibold text-white transition hover:bg-blue-700">
                SEE THE RATINGS <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/docs" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-mono text-sm font-semibold text-slate-800 transition hover:border-bharat-blue">
                DOCS & API
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
