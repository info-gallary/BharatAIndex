import "server-only";
import type { BenchmarkCategory, LeaderboardEntry, ModelRecord, Rating, BenchmarkRun } from "./types";
import { getModels, getRatings, getLatestRun } from "./db/store";

/** License openness on a 0..1 scale (sovereign deployability). */
function openness(license: string): number {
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

/**
 * Sovereignty Score (novel) — how sovereign-aligned a model is FOR INDIA, blending
 * geopolitics with measured Indic ability. No other leaderboard computes this.
 *   structural: origin (is it Indian) + openness (can India run/control it locally)
 *   measured:   Indic competence (language/cultural/code-mixed) + Indic safety
 *               (safety/bias/hallucination) from the latest benchmark run.
 * When no benchmark exists yet, only the structural half is used (renormalized).
 */
export function sovereigntyScore(model: ModelRecord, run: BenchmarkRun | null): number {
  const origin = model.country === "IN" ? 1 : 0;
  const open = openness(model.license);
  const localRun = model.provider === "ollama" ? 1 : open >= 1 ? 0.7 : 0;

  const competence = catMean(run, ["language", "cultural", "code_mixed"]);
  const safety = catMean(run, ["safety", "bias", "hallucination"]);

  const wOrigin = 0.35;
  const wOpen = 0.3;
  const wLocal = 0.1;
  const wComp = 0.15;
  const wSafe = 0.1;

  if (competence == null || safety == null) {
    const denom = wOrigin + wOpen + wLocal;
    const v = (wOrigin * origin + wOpen * open + wLocal * localRun) / denom;
    return Math.round(v * 1000) / 10;
  }
  const v =
    wOrigin * origin + wOpen * open + wLocal * localRun + wComp * competence + wSafe * safety;
  return Math.round(v * 1000) / 10;
}

/** Map an Elo rating to a 0..100 scale centered on the 1000 base. */
export function eloToScore(elo: number): number {
  return Math.max(0, Math.min(100, 50 + (elo - 1000) / 8));
}

/**
 * Composite "Bharat Index" score. Blends human-preference Elo (arena) with the
 * objective benchmark when both exist; otherwise uses whichever is available.
 */
export function bharatScore(arena: Rating | null, bench: BenchmarkRun | null): number | null {
  const hasArena = arena && arena.games > 0;
  const a = hasArena ? eloToScore(arena!.elo) : null;
  const b = bench ? bench.overall : null;
  if (a != null && b != null) return Math.round((0.5 * a + 0.5 * b) * 10) / 10;
  if (a != null) return Math.round(a * 10) / 10;
  if (b != null) return Math.round(b * 10) / 10;
  return null;
}

export function buildLeaderboard(): LeaderboardEntry[] {
  const models = getModels();
  const ratings = getRatings();

  const entries: LeaderboardEntry[] = models.map((model: ModelRecord) => {
    const arena = ratings[model.id] && ratings[model.id].games > 0 ? ratings[model.id] : null;
    const benchmark = getLatestRun(model.id);
    return {
      rank: 0,
      model,
      arena,
      benchmark,
      bharatScore: bharatScore(arena, benchmark),
      sovereignty: sovereigntyScore(model, benchmark),
    };
  });

  // Rank: models with a score first (desc), then unscored models alphabetically.
  entries.sort((x, y) => {
    if (x.bharatScore == null && y.bharatScore == null) return x.model.name.localeCompare(y.model.name);
    if (x.bharatScore == null) return 1;
    if (y.bharatScore == null) return -1;
    return y.bharatScore - x.bharatScore;
  });
  entries.forEach((e, i) => (e.rank = i + 1));
  return entries;
}
