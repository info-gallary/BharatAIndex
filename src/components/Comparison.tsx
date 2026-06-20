import { Check, Minus } from "lucide-react";

const ROWS: { dim: string; arena: string; us: string; edge: boolean }[] = [
  { dim: "Question answered", arena: "Which answer do humans prefer?", us: "How sovereign-safe is this model to deploy for India?", edge: true },
  { dim: "Method", arena: "Crowd voting (needs massive scale)", us: "Objective + reproducible + contamination-resistant", edge: true },
  { dim: "Output", arena: "An Elo rank", us: "Sovereignty rating + verifiable certificate (AAA→C)", edge: true },
  { dim: "Sovereignty lens", arena: "Not measured", us: "Origin · openness · on-soil deployability · Indic safety", edge: true },
  { dim: "Independence", arena: "Tied to a lab / cloud sponsor", us: "Independent — built for neutral certification", edge: true },
  { dim: "Reproducible by anyone", arena: "Partial", us: "Open methodology, real calls, deterministic IDs", edge: true },
];

export function Comparison() {
  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-[1.1fr_1fr_1.2fr] border-b border-ink-line text-xs font-semibold uppercase tracking-wider text-slate-500">
        <div className="p-4" />
        <div className="p-4">Preference arenas</div>
        <div className="bg-saffron/5 p-4 text-saffron-soft">Bharat AI Index</div>
      </div>
      {ROWS.map((r) => (
        <div key={r.dim} className="grid grid-cols-[1.1fr_1fr_1.2fr] border-b border-ink-line/50 last:border-0 text-sm">
          <div className="p-4 font-medium text-slate-300">{r.dim}</div>
          <div className="flex items-start gap-2 p-4 text-slate-400">
            <Minus className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" /> {r.arena}
          </div>
          <div className="flex items-start gap-2 bg-saffron/5 p-4 text-slate-100">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-bharat-green" /> {r.us}
          </div>
        </div>
      ))}
    </div>
  );
}
