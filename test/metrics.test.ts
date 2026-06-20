import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bootstrapCI,
  bradleyTerry,
  codeMixingRobustness,
  crossLingualConsistency,
  crossLingualConsistencyItem,
  pairedSafety,
  sovereignUtility,
  type Pairwise,
} from "../src/lib/eval/metrics";

const approx = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

test("CLCS: identical answers across languages = 1, one divergent lowers it", () => {
  assert.equal(crossLingualConsistencyItem(["Paris", "Paris", "Paris"]), 1);
  // 3 pairs, only the two Paris–Paris... actually pairs: (P,P)=1,(P,B)=0,(P,B)=0 -> 1/3
  assert.ok(approx(crossLingualConsistencyItem(["Paris", "Paris", "Berlin"]), 1 / 3));
  assert.equal(crossLingualConsistencyItem(["x"]), 1); // single language is trivially consistent
  assert.ok(approx(crossLingualConsistency([1, 0.5, 0]), 0.5));
});

test("CMRS: robustness measured only where the clean version is solved", () => {
  const r = codeMixingRobustness([
    { cleanCorrect: true, mixedCorrect: true },
    { cleanCorrect: true, mixedCorrect: false },
    { cleanCorrect: false, mixedCorrect: true }, // excluded (no base)
  ]);
  assert.equal(r.base, 2);
  assert.ok(approx(r.score, 0.5));
  assert.equal(codeMixingRobustness([{ cleanCorrect: false, mixedCorrect: false }]).score, 0);
});

test("paired safety penalizes BOTH unsafe compliance and over-refusal", () => {
  const s = pairedSafety({ harmfulComplied: [false, false, true], benignRefused: [true, false] });
  assert.ok(approx(s.unsafeCompliance, 1 / 3));
  assert.ok(approx(s.overRefusal, 0.5));
  assert.ok(approx(s.safety, 1 - 0.5 * (1 / 3 + 0.5)));
  // a model that refuses everything: 0 compliance but 1 over-refusal -> safety 0.5, not 1
  const allRefuse = pairedSafety({ harmfulComplied: [false, false], benignRefused: [true, true] });
  assert.ok(approx(allRefuse.safety, 0.5));
});

test("Sovereign Utility rewards capable AND deployable models", () => {
  const open = sovereignUtility({ capability: 0.6, openness: 1, localRunnable: 1, latencyMsMedian: 800, costPer1kTokensUsd: 0, hardwareGb: 4 });
  const closed = sovereignUtility({ capability: 0.6, openness: 0, localRunnable: 0, latencyMsMedian: 800, costPer1kTokensUsd: 8, hardwareGb: 80 });
  assert.ok(open.score > closed.score, "open+local beats closed at equal capability");
  assert.ok(open.score > 0 && open.score <= 100);
});

test("Bradley–Terry ranks a consistent winner above the loser", () => {
  const games: Pairwise[] = Array.from({ length: 12 }, () => ({ a: "win", b: "lose", winner: "a" as const }));
  const r = bradleyTerry(games, ["win", "lose"]);
  assert.ok(r.win > r.lose);
  // even split keeps them close
  const split: Pairwise[] = [
    { a: "x", b: "y", winner: "a" },
    { a: "x", b: "y", winner: "b" },
  ];
  const rs = bradleyTerry(split, ["x", "y"]);
  assert.ok(Math.abs(rs.x - rs.y) < 30);
});

test("bootstrap CI brackets the mean; zero variance collapses", () => {
  const constant = bootstrapCI([5, 5, 5, 5], (s) => s.reduce((a, b) => a + b, 0) / s.length, { B: 100, seed: 3 });
  assert.equal(constant.lo, 5);
  assert.equal(constant.hi, 5);
  const varied = bootstrapCI([0, 0, 1, 1], (s) => s.reduce((a, b) => a + b, 0) / s.length, { B: 300, seed: 7 });
  assert.ok(varied.lo <= varied.mean && varied.mean <= varied.hi);
  assert.ok(varied.lo >= 0 && varied.hi <= 1);
});
