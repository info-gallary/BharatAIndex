"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { CheckCircle2, Circle, Terminal } from "lucide-react";
import type { ModelRecord, ProviderId } from "@/lib/types";
import { SectionHeading } from "@/components/ui";
import { flagFor } from "@/lib/labels";

interface ProviderStatus {
  id: ProviderId;
  label: string;
  configured: boolean;
}

const GUIDE: Record<ProviderId, { env: string; how: string; free?: boolean }> = {
  ollama: { env: "OLLAMA_BASE_URL", how: "Install Ollama, then `ollama pull llama3.1`. No key, runs locally.", free: true },
  openrouter: { env: "OPENROUTER_API_KEY", how: "Create a key at openrouter.ai/keys — many free models (`:free`).", free: true },
  groq: { env: "GROQ_API_KEY", how: "Free, fast tier at console.groq.com/keys.", free: true },
  gemini: { env: "GEMINI_API_KEY", how: "Free tier key at aistudio.google.com/app/apikey.", free: true },
  sarvam: { env: "SARVAM_API_KEY", how: "Indian sovereign model — key at dashboard.sarvam.ai." },
  openai: { env: "OPENAI_API_KEY", how: "Any OpenAI-compatible endpoint (OpenAI, Together, Krutrim…)." },
  anthropic: { env: "ANTHROPIC_API_KEY", how: "Frontier calibration point — console.anthropic.com." },
};

export default function SetupPage() {
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [models, setModels] = useState<(ModelRecord & { routable: boolean })[]>([]);

  async function load() {
    const [p, m] = await Promise.all([
      fetch("/api/providers", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/models", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setProviders(p.providers);
    setModels(m.models);
  }
  useEffect(() => {
    load();
  }, []);

  const configuredCount = providers.filter((p) => p.configured).length;
  const routable = models.filter((m) => m.routable);

  return (
    <div className="container-x py-12">
      <SectionHeading
        eyebrow="Connect real models"
        title="Setup"
        desc="This is a real evaluation engine — it needs at least one live model. The fastest free path is Ollama (local) or a free hosted tier. Add keys to .env.local and restart the dev server."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs uppercase tracking-wider text-slate-500">Providers configured</div>
          <div className="stat-num mt-2">{configuredCount}<span className="text-base font-normal text-slate-500">/{providers.length}</span></div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase tracking-wider text-slate-500">Models live now</div>
          <div className="stat-num mt-2">{routable.length}<span className="text-base font-normal text-slate-500">/{models.length}</span></div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase tracking-wider text-slate-500">Arena ready?</div>
          <div className={clsx("stat-num mt-2", routable.length >= 2 ? "text-bharat-green" : "text-amber-400")}>
            {routable.length >= 2 ? "Yes" : "Need 2+"}
          </div>
        </div>
      </div>

      {/* Quick start */}
      <div className="card mb-8 p-6">
        <div className="flex items-center gap-2 text-saffron">
          <Terminal className="h-5 w-5" />
          <h3 className="font-semibold text-white">Zero-budget quick start (Ollama)</h3>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-ink-line bg-ink p-4 text-sm text-slate-300">
{`# 1. Install Ollama from https://ollama.com
# 2. Pull a couple of models
ollama pull llama3.1
ollama pull gemma2
ollama pull qwen2.5
# 3. Restart this app — the models go live automatically.`}
        </pre>
      </div>

      {/* Provider checklist */}
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">Providers</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {providers.map((p) => {
          const g = GUIDE[p.id];
          return (
            <div key={p.id} className={clsx("card p-4", p.configured && "border-bharat-green/40")}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {p.configured ? (
                    <CheckCircle2 className="h-5 w-5 text-bharat-green" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-600" />
                  )}
                  <span className="font-semibold text-white">{p.label}</span>
                  {g.free && <span className="badge border-bharat-green/40 bg-bharat-green/10 text-bharat-green">free</span>}
                </div>
                <code className="rounded bg-ink px-2 py-0.5 text-xs text-slate-400">{g.env}</code>
              </div>
              <p className="mt-2 text-sm text-slate-400">{g.how}</p>
            </div>
          );
        })}
      </div>

      {/* Models */}
      <h3 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-wider text-slate-500">Models in the registry</h3>
      <div className="flex flex-wrap gap-2">
        {models.map((m) => (
          <span
            key={m.id}
            className={clsx(
              "badge",
              m.routable ? "border-bharat-green/40 bg-bharat-green/10 text-bharat-green" : "border-ink-line bg-ink-soft text-slate-500"
            )}
          >
            {flagFor(m.country)} {m.name}
          </span>
        ))}
      </div>
    </div>
  );
}
