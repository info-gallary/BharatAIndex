import type { Rating, Vote, VoteChoice } from "./types";

export const BASE_ELO = 1000;
const DEFAULT_K = 32;

export function newRating(modelId: string): Rating {
  return { modelId, elo: BASE_ELO, games: 0, wins: 0, losses: 0, ties: 0, ci: 0 };
}

/** Expected score of A vs B under the logistic Elo model. */
export function expectedScore(eloA: number, eloB: number): number {
  return 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
}

/**
 * Apply a single battle outcome to two ratings (mutates copies, returns new).
 * `scoreA` is 1 (A wins), 0 (B wins), or 0.5 (tie / both-bad treated as draw).
 */
export function applyOutcome(a: Rating, b: Rating, scoreA: number, k = DEFAULT_K): [Rating, Rating] {
  const expA = expectedScore(a.elo, b.elo);
  const expB = 1 - expA;
  const na = { ...a };
  const nb = { ...b };
  na.elo = a.elo + k * (scoreA - expA);
  nb.elo = b.elo + k * (1 - scoreA - expB);
  na.games += 1;
  nb.games += 1;
  if (scoreA === 1) {
    na.wins += 1;
    nb.losses += 1;
  } else if (scoreA === 0) {
    na.losses += 1;
    nb.wins += 1;
  } else {
    na.ties += 1;
    nb.ties += 1;
  }
  return [na, nb];
}

export function choiceToScoreA(choice: VoteChoice): number {
  switch (choice) {
    case "a":
      return 1;
    case "b":
      return 0;
    case "tie":
    case "both_bad":
      return 0.5;
  }
}

/**
 * Recompute all ratings from the full vote history. Order-independent-ish via
 * multiple passes so early games don't permanently anchor the scale. This is the
 * same "replayed Elo" approach LMArena documents for reproducible leaderboards.
 */
export function computeRatings(votes: Vote[], modelIds: string[], passes = 3): Record<string, Rating> {
  const ratings: Record<string, Rating> = {};
  for (const id of modelIds) ratings[id] = newRating(id);

  for (let pass = 0; pass < passes; pass++) {
    // reset counters but keep elo between passes (annealing)
    for (const id of modelIds) {
      ratings[id].games = 0;
      ratings[id].wins = 0;
      ratings[id].losses = 0;
      ratings[id].ties = 0;
    }
    const k = pass === 0 ? DEFAULT_K : DEFAULT_K / (pass + 1);
    for (const v of votes) {
      if (!ratings[v.modelA] || !ratings[v.modelB]) continue;
      const scoreA = choiceToScoreA(v.choice);
      const [na, nb] = applyOutcome(ratings[v.modelA], ratings[v.modelB], scoreA, k);
      ratings[v.modelA] = na;
      ratings[v.modelB] = nb;
    }
  }

  // Approximate CI: shrinks with games played (standard-error-style heuristic).
  for (const id of modelIds) {
    const g = ratings[id].games;
    ratings[id].ci = g > 0 ? Math.round(400 / Math.sqrt(g)) : 0;
    ratings[id].elo = Math.round(ratings[id].elo);
  }
  return ratings;
}

export function winRate(r: Rating): number {
  const decisive = r.wins + r.losses;
  return decisive === 0 ? 0 : r.wins / decisive;
}
