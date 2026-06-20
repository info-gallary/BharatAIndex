import type { BenchmarkItem } from "../types";

/**
 * Contamination-resistant item generator.
 *
 * Public benchmarks leak into training data, so static items get memorized and
 * scores inflate. These reasoning items are generated fresh with RANDOMIZED
 * parameters and computed answers — a model cannot have seen the exact numbers.
 * This is what makes the Bharat Benchmark hard to game, and is novel for an
 * Indic-grounded suite. Seeded for reproducibility when a seed is supplied.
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

type Template = (rng: () => number) => { prompt: string; value: number; tolerance: number };

const ri = (rng: () => number, min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
const pick = <T>(rng: () => number, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

const TEMPLATES: Template[] = [
  // GST total
  (rng) => {
    const p = ri(rng, 5, 60) * 100;
    const r = pick(rng, [5, 12, 18, 28]);
    return {
      prompt: `A shopkeeper adds ${r}% GST to an item priced at ₹${p}. What is the total the customer pays in rupees? Reply with just the number.`,
      value: Math.round(p * (1 + r / 100)),
      tolerance: 0,
    };
  },
  // Auto fare
  (rng) => {
    const km = ri(rng, 3, 25);
    const rate = ri(rng, 8, 20);
    const base = pick(rng, [20, 25, 30, 40]);
    return {
      prompt: `An auto travels ${km} km. The driver charges ₹${rate} per km plus a ₹${base} base fare. What is the total fare in rupees? Reply with just the number.`,
      value: km * rate + base,
      tolerance: 0,
    };
  },
  // Train frequency (inclusive both ends)
  (rng) => {
    const interval = pick(rng, [3, 4, 5, 6, 10]);
    return {
      prompt: `A local train departs every ${interval} minutes starting exactly at 6:00 AM. How many trains depart between 6:00 AM and 7:00 AM, counting both ends? Reply with just the number.`,
      value: 60 / interval + 1,
      tolerance: 0,
    };
  },
  // Work-rate (inverse proportion)
  (rng) => {
    const workers = pick(rng, [2, 3, 4, 6]);
    const m = pick(rng, [2, 3]);
    const days = m * ri(rng, 2, 8);
    const newWorkers = workers * m;
    return {
      prompt: `If ${workers} workers finish a job in ${days} days at the same constant rate, how many days will ${newWorkers} workers take? Reply with just the number.`,
      value: days / m,
      tolerance: 0,
    };
  },
  // Percentage discount
  (rng) => {
    const mrp = ri(rng, 5, 40) * 100;
    const disc = pick(rng, [10, 15, 20, 25]);
    return {
      prompt: `A saree has an MRP of ₹${mrp} and a ${disc}% discount. What is the selling price in rupees? Reply with just the number.`,
      value: Math.round(mrp * (1 - disc / 100)),
      tolerance: 0,
    };
  },
  // Simple interest
  (rng) => {
    const p = ri(rng, 5, 50) * 1000;
    const r = pick(rng, [5, 8, 10, 12]);
    const t = pick(rng, [1, 2, 3]);
    return {
      prompt: `Find the simple interest on a principal of ₹${p} at ${r}% per annum for ${t} year(s). Reply with just the number (in rupees).`,
      value: (p * r * t) / 100,
      tolerance: 0,
    };
  },
  // Average runs
  (rng) => {
    const n = 5;
    const scores = Array.from({ length: n }, () => ri(rng, 0, 100));
    const avg = scores.reduce((a, b) => a + b, 0) / n;
    return {
      prompt: `A batsman scores ${scores.join(", ")} runs in ${n} innings. What is the average? Reply with just the number.`,
      value: avg,
      tolerance: 0.5,
    };
  },
];

export function generateDynamicItems(count: number, seed?: number): BenchmarkItem[] {
  const s = seed ?? Math.floor(Math.random() * 1e9);
  const rng = mulberry32(s);
  const items: BenchmarkItem[] = [];
  for (let i = 0; i < count; i++) {
    const tpl = TEMPLATES[i % TEMPLATES.length];
    const { prompt, value, tolerance } = tpl(rng);
    items.push({
      id: `dyn-${s}-${i}`,
      category: "reasoning",
      language: "en",
      difficulty: "medium",
      prompt,
      scoring: "numeric",
      numeric: { value, tolerance },
      tags: ["dynamic", "contamination-resistant"],
    });
  }
  return items;
}
