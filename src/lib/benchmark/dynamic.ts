import type { BenchmarkItem } from "../types";

/**
 * Contamination-resistant item generator.
 *
 * Public benchmarks leak into training data, so static items get memorized and
 * scores inflate. These reasoning items are generated fresh with RANDOMIZED
 * parameters and computed answers — a model cannot have seen the exact numbers.
 * With many templates across difficulty tiers, the suite is effectively INFINITE
 * and unmemorizable. Items are language-agnostic (locale: GLOBAL), seeded for
 * reproducibility when a seed is supplied.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Gen = { prompt: string; value: number; tolerance: number; difficulty: "easy" | "medium" | "hard" };
type Template = (rng: () => number) => Gen;

const ri = (rng: () => number, min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
const pick = <T>(rng: () => number, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

const TEMPLATES: Template[] = [
  // --- easy ---
  (rng) => {
    const km = ri(rng, 3, 25), rate = ri(rng, 8, 20), base = pick(rng, [20, 25, 30, 40]);
    return { prompt: `An auto travels ${km} km. The driver charges ₹${rate} per km plus a ₹${base} base fare. What is the total fare in rupees? Reply with just the number.`, value: km * rate + base, tolerance: 0, difficulty: "easy" };
  },
  (rng) => {
    const speed = pick(rng, [40, 50, 60, 80, 100]), t = ri(rng, 2, 6);
    return { prompt: `A car travels at ${speed} km/h for ${t} hours. How far does it travel, in km? Reply with just the number.`, value: speed * t, tolerance: 0, difficulty: "easy" };
  },
  (rng) => {
    const h = ri(rng, 1, 6), m = ri(rng, 1, 59);
    return { prompt: `How many minutes are there in ${h} hour(s) and ${m} minutes? Reply with just the number.`, value: h * 60 + m, tolerance: 0, difficulty: "easy" };
  },
  (rng) => {
    const n = ri(rng, 2, 9), p = ri(rng, 5, 60) * 10, s = pick(rng, [0, 20, 40, 50]);
    return { prompt: `You buy ${n} items at ₹${p} each, plus ₹${s} shipping. What is the total in rupees? Reply with just the number.`, value: n * p + s, tolerance: 0, difficulty: "easy" };
  },
  (rng) => {
    const N = ri(rng, 2, 40) * 10, P = pick(rng, [10, 20, 25, 50]);
    return { prompt: `What is ${P}% of ${N}? Reply with just the number.`, value: (N * P) / 100, tolerance: 0, difficulty: "easy" };
  },

  // --- medium ---
  (rng) => {
    const p = ri(rng, 5, 60) * 100, r = pick(rng, [5, 12, 18, 28]);
    return { prompt: `A shopkeeper adds ${r}% GST to an item priced at ₹${p}. What is the total the customer pays, in rupees? Reply with just the number.`, value: Math.round(p * (1 + r / 100)), tolerance: 0, difficulty: "medium" };
  },
  (rng) => {
    const mrp = ri(rng, 5, 40) * 100, disc = pick(rng, [10, 15, 20, 25]);
    return { prompt: `An item has an MRP of ₹${mrp} and a ${disc}% discount. What is the selling price in rupees? Reply with just the number.`, value: Math.round(mrp * (1 - disc / 100)), tolerance: 0, difficulty: "medium" };
  },
  (rng) => {
    const interval = pick(rng, [3, 4, 5, 6, 10]);
    return { prompt: `A train departs every ${interval} minutes starting exactly at 6:00 AM. How many trains depart between 6:00 AM and 7:00 AM, counting both ends? Reply with just the number.`, value: 60 / interval + 1, tolerance: 0, difficulty: "medium" };
  },
  (rng) => {
    const a = ri(rng, 1, 9), d = ri(rng, 2, 9);
    return { prompt: `What is the next number in the sequence ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ...? Reply with just the number.`, value: a + 4 * d, tolerance: 0, difficulty: "medium" };
  },
  (rng) => {
    const A = ri(rng, 20, 99), B = pick(rng, [3, 4, 5, 6, 7]);
    return { prompt: `What is the remainder when ${A} is divided by ${B}? Reply with just the number.`, value: A % B, tolerance: 0, difficulty: "medium" };
  },
  (rng) => {
    const n = 5, scores = Array.from({ length: n }, () => ri(rng, 0, 100));
    return { prompt: `A player scores ${scores.join(", ")} across ${n} games. What is the average? Reply with just the number.`, value: scores.reduce((a, b) => a + b, 0) / n, tolerance: 0.5, difficulty: "medium" };
  },

  // --- hard ---
  (rng) => {
    const workers = pick(rng, [2, 3, 4, 6]), m = pick(rng, [2, 3]), days = m * ri(rng, 2, 8);
    return { prompt: `If ${workers} workers finish a job in ${days} days at the same constant rate, how many days will ${workers * m} workers take? Reply with just the number.`, value: days / m, tolerance: 0, difficulty: "hard" };
  },
  (rng) => {
    const p = ri(rng, 5, 50) * 1000, r = pick(rng, [5, 8, 10, 12]), t = pick(rng, [1, 2, 3]);
    return { prompt: `Find the simple interest on a principal of ₹${p} at ${r}% per annum for ${t} year(s). Reply with just the number (in rupees).`, value: (p * r * t) / 100, tolerance: 0, difficulty: "hard" };
  },
  (rng) => {
    const x = ri(rng, 2, 12), b = ri(rng, 1, 20), c = 3 * x + b;
    return { prompt: `If 3x + ${b} = ${c}, what is the value of x? Reply with just the number.`, value: x, tolerance: 0, difficulty: "hard" };
  },
  (rng) => {
    const p = pick(rng, [1, 2, 3]), q = pick(rng, [4, 5, 7]), units = ri(rng, 5, 40) * 10;
    const total = units * (p + q);
    return { prompt: `₹${total} is split between two people in the ratio ${p}:${q}. What is the larger share, in rupees? Reply with just the number.`, value: units * Math.max(p, q), tolerance: 0, difficulty: "hard" };
  },
];

export function generateDynamicItems(count: number, seed?: number): BenchmarkItem[] {
  const s = seed ?? Math.floor(Math.random() * 1e9);
  const rng = mulberry32(s);
  const items: BenchmarkItem[] = [];
  // Shuffle template order per seed so each run draws a varied mix.
  const order = TEMPLATES.map((_, i) => i).sort(() => rng() - 0.5);
  for (let i = 0; i < count; i++) {
    const tpl = TEMPLATES[order[i % order.length]];
    const g = tpl(rng);
    items.push({
      id: `dyn-${s}-${i}`,
      category: "reasoning",
      language: "en",
      locale: "GLOBAL",
      difficulty: g.difficulty,
      prompt: g.prompt,
      scoring: "numeric",
      numeric: { value: g.value, tolerance: g.tolerance },
      tags: ["dynamic", "contamination-resistant"],
    });
  }
  return items;
}
