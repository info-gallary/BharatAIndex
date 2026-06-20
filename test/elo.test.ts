import { test } from "node:test";
import assert from "node:assert/strict";
import { applyOutcome, computeRatings, expectedScore, newRating } from "../src/lib/elo";
import type { Vote } from "../src/lib/types";

test("expectedScore is 0.5 for equal ratings", () => {
  assert.equal(expectedScore(1000, 1000), 0.5);
});

test("expectedScore favors the higher-rated player", () => {
  assert.ok(expectedScore(1200, 1000) > 0.5);
  assert.ok(expectedScore(1000, 1200) < 0.5);
});

test("applyOutcome: winner gains, loser loses, totals conserved", () => {
  const a = newRating("a");
  const b = newRating("b");
  const [na, nb] = applyOutcome(a, b, 1);
  assert.ok(na.elo > 1000, "winner gains");
  assert.ok(nb.elo < 1000, "loser loses");
  assert.equal(na.wins, 1);
  assert.equal(nb.losses, 1);
  // zero-sum around the base for equal starting ratings
  assert.ok(Math.abs(na.elo - 1000 + (nb.elo - 1000)) < 1e-9);
});

test("computeRatings ranks a consistent winner above the loser", () => {
  const votes: Vote[] = Array.from({ length: 10 }, (_, i) => ({
    id: `v${i}`,
    battleId: `b${i}`,
    modelA: "winner",
    modelB: "loser",
    choice: "a",
    language: "en",
    createdAt: i,
  }));
  const r = computeRatings(votes, ["winner", "loser"]);
  assert.ok(r.winner.elo > r.loser.elo, "winner outranks loser");
  assert.equal(r.winner.wins, 10);
  assert.equal(r.loser.losses, 10);
  assert.ok(r.winner.ci > 0, "confidence interval is populated");
});

test("computeRatings keeps equal models near the base after splits", () => {
  const votes: Vote[] = [
    { id: "1", battleId: "b1", modelA: "x", modelB: "y", choice: "a", language: "en", createdAt: 1 },
    { id: "2", battleId: "b2", modelA: "x", modelB: "y", choice: "b", language: "en", createdAt: 2 },
  ];
  const r = computeRatings(votes, ["x", "y"]);
  assert.ok(Math.abs(r.x.elo - 1000) < 60);
  assert.ok(Math.abs(r.y.elo - 1000) < 60);
});
