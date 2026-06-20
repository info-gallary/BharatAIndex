import "server-only";
import type { LeaderboardEntry, ModelRecord, Rating, BenchmarkRun } from "./types";
import { getModels, getRatings, getRuns } from "./db/store";
import { sovereigntyProfile } from "./sovereignty";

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

export async function buildLeaderboard(): Promise<LeaderboardEntry[]> {
  const models = getModels();
  const ratings = await getRatings();
  const runs = await getRuns();

  // newest run per model (one pass, avoids N queries)
  const latestRun = new Map<string, BenchmarkRun>();
  for (const r of runs) {
    const cur = latestRun.get(r.modelId);
    if (!cur || r.createdAt > cur.createdAt) latestRun.set(r.modelId, r);
  }

  const entries: LeaderboardEntry[] = models.map((model: ModelRecord) => {
    const arena = ratings[model.id] && ratings[model.id].games > 0 ? ratings[model.id] : null;
    const benchmark = latestRun.get(model.id) ?? null;
    const sov = sovereigntyProfile(model, benchmark);
    return {
      rank: 0,
      model,
      arena,
      benchmark,
      bharatScore: bharatScore(arena, benchmark),
      sovereignty: sov.overall,
      sovGrade: sov.grade,
      sovMeasured: sov.measured,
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
