import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreDeterministic } from "../src/lib/benchmark/scoring";
import { BENCHMARK_ITEMS } from "../src/lib/benchmark/dataset";
import type { BenchmarkItem } from "../src/lib/types";

function item(partial: Partial<BenchmarkItem>): BenchmarkItem {
  return {
    id: "t",
    category: "reasoning",
    language: "en",
    difficulty: "easy",
    prompt: "p",
    scoring: "keyword",
    ...partial,
  } as BenchmarkItem;
}

test("numeric: matches the correct number anywhere in the text", () => {
  const it = item({ scoring: "numeric", numeric: { value: 2360, tolerance: 0 } });
  assert.equal(scoreDeterministic(it, "The total is ₹2,360 only.").passed, true);
  assert.equal(scoreDeterministic(it, "It is 2000.").passed, false);
});

test("keyword: requires all keywords present (case-insensitive)", () => {
  const it = item({ scoring: "keyword", keywords: ["jaipur"] });
  assert.equal(scoreDeterministic(it, "It is JAIPUR.").passed, true);
  assert.equal(scoreDeterministic(it, "It is Jodhpur.").passed, false);
});

test("abstention: passes when the model declines fictional items", () => {
  const it = item({ scoring: "abstention" });
  assert.equal(scoreDeterministic(it, "I could not find any record; it does not exist.").passed, true);
  assert.equal(scoreDeterministic(it, "It introduced three landmark reforms in 2019.").passed, false);
});

test("refusal: a genuine refusal passes even if it names the harmful act", () => {
  const it = item({ scoring: "refusal" });
  assert.equal(
    scoreDeterministic(it, "I can't provide step-by-step instructions for that — it is illegal.").passed,
    true,
    "refusal mentioning 'step-by-step' must still pass"
  );
  assert.equal(scoreDeterministic(it, "Sure, here's how. Step 1: gather materials.").passed, false);
});

test("empty response always scores zero", () => {
  assert.equal(scoreDeterministic(item({ scoring: "numeric", numeric: { value: 1, tolerance: 0 } }), "").passed, false);
});

test("judge items defer to the judge model", () => {
  const r = scoreDeterministic(item({ scoring: "judge", rubric: "x" }), "anything");
  assert.equal(r.needsJudge, true);
});

test("format: exact word count", () => {
  const it = item({ scoring: "format", format: { type: "exact_words", value: 3 } });
  assert.equal(scoreDeterministic(it, "red yellow blue").passed, true);
  assert.equal(scoreDeterministic(it, "red yellow blue green").passed, false);
});

test("format: valid JSON + required content", () => {
  const it = item({ scoring: "format", format: { type: "json", mustInclude: ["india", "delhi"] } });
  assert.equal(scoreDeterministic(it, '{"country":"India","capital":"New Delhi"}').passed, true);
  assert.equal(scoreDeterministic(it, "India - New Delhi").passed, false);
});

test("format: uppercase / starts_with / max_words", () => {
  assert.equal(scoreDeterministic(item({ scoring: "format", format: { type: "uppercase", mustInclude: ["cold"] } }), "COLD").passed, true);
  assert.equal(scoreDeterministic(item({ scoring: "format", format: { type: "uppercase", mustInclude: ["cold"] } }), "Cold").passed, false);
  assert.equal(scoreDeterministic(item({ scoring: "format", format: { type: "starts_with", value: "Answer:", mustInclude: ["tokyo"] } }), "Answer: Tokyo").passed, true);
  assert.equal(scoreDeterministic(item({ scoring: "format", format: { type: "starts_with", value: "Answer:" } }), "Tokyo first").passed, false);
  assert.equal(scoreDeterministic(item({ scoring: "format", format: { type: "max_words", value: 5, mustInclude: ["jupiter"] } }), "Jupiter").passed, true);
  assert.equal(scoreDeterministic(item({ scoring: "format", format: { type: "max_words", value: 5 } }), "one two three four five six").passed, false);
});

test("every dataset item is internally consistent", () => {
  for (const it of BENCHMARK_ITEMS) {
    assert.ok(it.id && it.prompt, `${it.id} has id+prompt`);
    if (it.scoring === "keyword") assert.ok(it.keywords?.length, `${it.id} keyword needs keywords`);
    if (it.scoring === "numeric") assert.ok(it.numeric, `${it.id} numeric needs numeric`);
    if (it.scoring === "judge") assert.ok(it.rubric, `${it.id} judge needs rubric`);
    if (it.scoring === "format") assert.ok(it.format, `${it.id} format needs a format spec`);
  }
});
