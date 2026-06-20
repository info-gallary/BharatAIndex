import "server-only";

/**
 * In-memory registry of battles the server actually issued. The Arena leaderboard
 * is something people will try to game, so a vote is only counted when it references
 * a real, unexpired battle whose two models match — and each battle can be voted once.
 *
 * This is intentionally in-memory (single-node). For multi-node, back it with Redis
 * or a `battles` table; the surface is just record()/consume().
 */
interface Issued {
  a: string;
  b: string;
  ts: number;
  voted?: boolean;
}

const TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX = 20_000;

const g = globalThis as unknown as { __bai_battles?: Map<string, Issued> };
function reg(): Map<string, Issued> {
  if (!g.__bai_battles) g.__bai_battles = new Map();
  return g.__bai_battles;
}

export function recordBattle(id: string, a: string, b: string): void {
  const m = reg();
  m.set(id, { a, b, ts: Date.now() });
  if (m.size > MAX) {
    const now = Date.now();
    for (const [k, v] of m) if (now - v.ts > TTL_MS) m.delete(k);
  }
}

export type ConsumeResult = "ok" | "unknown" | "mismatch" | "already" | "expired";

export function consumeBattle(id: string, a: string, b: string): ConsumeResult {
  const m = reg();
  const e = m.get(id);
  if (!e) return "unknown";
  if (Date.now() - e.ts > TTL_MS) {
    m.delete(id);
    return "expired";
  }
  if (e.voted) return "already";
  const matches = (e.a === a && e.b === b) || (e.a === b && e.b === a);
  if (!matches) return "mismatch";
  e.voted = true;
  return "ok";
}
