import { test } from "node:test";
import assert from "node:assert/strict";
import { performanceEval, reliabilityEval, VERSION } from "./atlas-eval.mjs";

test("VERSION is exported", () => assert.equal(typeof VERSION, "string"));

test("reliabilityEval passes when expected tools were called", () => {
  const r = reliabilityEval({ toolCalls: ["search", "finish"], expectedToolCalls: ["search"] });
  assert.equal(r.passed, true);
  assert.deepEqual(r.missing, []);
});

test("reliabilityEval flags missing tools", () => {
  const r = reliabilityEval({ toolCalls: ["finish"], expectedToolCalls: ["search", "calc"] });
  assert.equal(r.passed, false);
  assert.deepEqual(r.missing, ["search", "calc"]);
});

test("reliabilityEval accepts tool-call objects", () => {
  const r = reliabilityEval({ toolCalls: [{ name: "search" }, { tool: "finish" }], expectedToolCalls: ["search"] });
  assert.equal(r.passed, true);
});

test("performanceEval times over iterations", async () => {
  const r = await performanceEval(async () => {}, { iterations: 4, warmup: 1 });
  assert.equal(r.iterations, 4);
  assert.ok(r.avgMs >= 0 && r.p95Ms >= r.minMs && r.maxMs >= r.p95Ms);
});
