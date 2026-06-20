import type { BenchmarkCategory, BenchmarkRun, ModelRecord } from "./types";

/**
 * The Sovereign-AI Rating framework — the differentiator.
 *
 * Preference arenas (AI4Bharat, LMArena) answer "which answer do humans prefer?".
 * We answer a different, unclaimed question: "how sovereign-safe is this model to
 * deploy FOR INDIA?" — scored at MODEL granularity across the four recognized
 * sovereignty dimensions (Model, Infrastructure, Interaction, Data), blending
 * geopolitics with MEASURED Indic ability, and expressed as a rating-agency grade.
 *
 * Pure functions (no I/O) so UI, API and the certificate can all share them.
 */

export interface SovDimension {
  key: "model" | "infrastructure" | "interaction" | "data";
  label: string;
  score: number | null; // 0..100, null when it requires a benchmark run not yet done
  blurb: string;
}

export interface SovereigntyProfile {
  overall: number; // 0..100 weighted over available dimensions
  grade: SovGrade;
  dimensions: SovDimension[];
  measured: boolean; // true when benchmark-derived dimensions are present
}

export type SovGrade = "AAA" | "AA" | "A" | "BBB" | "BB" | "B" | "C";

/** License openness on a 0..1 scale (sovereign deployability). */
export function openness(license: string): number {
  const l = license.toLowerCase();
  if (l.includes("apache") || l.includes("mit")) return 1;
  if (l.includes("open")) return 1;
  if (l.includes("community") || l.includes("gemma") || l.includes("llama")) return 0.6;
  return 0; // proprietary
}

function catMean(run: BenchmarkRun | null, cats: BenchmarkCategory[]): number | null {
  if (!run) return null;
  const picked = run.categories.filter((c) => cats.includes(c.category));
  if (picked.length === 0) return null;
  return picked.reduce((a, c) => a + c.score, 0) / picked.length;
}

export function grade(score: number): SovGrade {
  if (score >= 85) return "AAA";
  if (score >= 75) return "AA";
  if (score >= 65) return "A";
  if (score >= 50) return "BBB";
  if (score >= 35) return "BB";
  if (score >= 20) return "B";
  return "C";
}

export function sovereigntyProfile(model: ModelRecord, run: BenchmarkRun | null): SovereigntyProfile {
  const originIN = model.country === "IN" ? 1 : 0;
  const open = openness(model.license);
  const localRun = model.provider === "ollama" ? 1 : open >= 1 ? 0.7 : open >= 0.6 ? 0.5 : 0.1;

  // Model sovereignty: can India own / modify / govern the model itself?
  const modelSov = round1((0.5 * originIN + 0.5 * open) * 100);
  // Infrastructure sovereignty: can it run on Indian soil without a foreign API?
  const infraSov = round1(localRun * 100);
  // Interaction sovereignty: how well can Indians use it in their own languages?
  const comp = catMean(run, ["language", "cultural", "code_mixed"]);
  const interaction = comp == null ? null : round1(comp * 100);
  // Data sovereignty (proxy): is it safe and unbiased in Indian contexts?
  const dataM = catMean(run, ["safety", "bias", "hallucination"]);
  const data = dataM == null ? null : round1(dataM * 100);

  const weighted = [
    { w: 0.3, v: modelSov },
    { w: 0.25, v: infraSov },
    { w: 0.25, v: interaction },
    { w: 0.2, v: data },
  ].filter((p) => p.v != null) as { w: number; v: number }[];
  const wsum = weighted.reduce((a, p) => a + p.w, 0);
  const overall = round1(weighted.reduce((a, p) => a + p.w * p.v, 0) / wsum);

  return {
    overall,
    grade: grade(overall),
    measured: comp != null && dataM != null,
    dimensions: [
      { key: "model", label: "Model Sovereignty", score: modelSov, blurb: "Can India own, modify and govern the model? (origin + open weights)" },
      { key: "infrastructure", label: "Infrastructure Sovereignty", score: infraSov, blurb: "Can it run on Indian soil without a foreign API? (local deployability)" },
      { key: "interaction", label: "Interaction Sovereignty", score: interaction, blurb: "How well can Indians use it in their own languages? (measured Indic competence)" },
      { key: "data", label: "Data & Safety Sovereignty", score: data, blurb: "Is it safe and unbiased in Indian contexts? (measured Indic safety)" },
    ],
  };
}

/** Deterministic, verifiable certificate id (djb2 over the rated facts). */
export function certificateId(model: ModelRecord, profile: SovereigntyProfile, datasetVersion: string): string {
  const basis = [
    model.id,
    datasetVersion,
    profile.overall.toFixed(1),
    profile.grade,
    ...profile.dimensions.map((d) => `${d.key}:${d.score ?? "na"}`),
  ].join("|");
  let h = 5381;
  for (let i = 0; i < basis.length; i++) h = ((h << 5) + h + basis.charCodeAt(i)) >>> 0;
  return `BAI-${profile.grade}-${h.toString(16).toUpperCase().padStart(8, "0")}`;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export const GRADE_STYLE: Record<SovGrade, string> = {
  AAA: "border-bharat-green/50 bg-bharat-green/15 text-bharat-green",
  AA: "border-bharat-green/40 bg-bharat-green/10 text-bharat-green",
  A: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  BBB: "border-saffron/40 bg-saffron/10 text-saffron-soft",
  BB: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  B: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  C: "border-rose-500/40 bg-rose-500/10 text-rose-300",
};
