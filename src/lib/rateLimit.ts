import "server-only";

/**
 * Minimal in-memory sliding-window rate limiter (single-node). Keeps a public
 * leaderboard from being trivially spammed. Swap for Redis/Upstash in multi-node.
 */
const g = globalThis as unknown as { __bai_rl?: Map<string, number[]> };
function store(): Map<string, number[]> {
  if (!g.__bai_rl) g.__bai_rl = new Map();
  return g.__bai_rl;
}

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; remaining: number } {
  const now = Date.now();
  const m = store();
  const hits = (m.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    m.set(key, hits);
    return { ok: false, remaining: 0 };
  }
  hits.push(now);
  m.set(key, hits);
  return { ok: true, remaining: limit - hits.length };
}

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}
