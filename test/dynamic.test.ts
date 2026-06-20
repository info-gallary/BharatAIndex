import { test } from "node:test";
import assert from "node:assert/strict";
import { generateDynamicItems } from "../src/lib/benchmark/dynamic";
import { scoreDeterministic } from "../src/lib/benchmark/scoring";

test("generates the requested number of GLOBAL numeric items", () => {
  const items = generateDynamicItems(12, 42);
  assert.equal(items.length, 12);
  for (const it of items) {
    assert.equal(it.locale, "GLOBAL");
    assert.equal(it.scoring, "numeric");
    assert.ok(it.numeric, "has a numeric answer key");
  }
});

test("is deterministic for a fixed seed, varies across seeds", () => {
  const a = generateDynamicItems(8, 123).map((i) => i.prompt);
  const b = generateDynamicItems(8, 123).map((i) => i.prompt);
  assert.deepEqual(a, b);
  const c = generateDynamicItems(8, 999).map((i) => i.prompt).join("|");
  assert.notEqual(a.join("|"), c);
});

test("every generated item's own answer passes its scorer (math is self-consistent)", () => {
  // Across many seeds so all templates are exercised.
  for (const seed of [1, 7, 13, 21, 34, 55]) {
    const items = generateDynamicItems(16, seed);
    for (const it of items) {
      const r = scoreDeterministic(it, `The answer is ${it.numeric!.value}.`);
      assert.equal(r.passed, true, `seed ${seed} item ${it.id} failed: "${it.prompt}" expected ${it.numeric!.value}`);
    }
  }
});
