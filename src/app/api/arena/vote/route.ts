import { NextResponse } from "next/server";
import { z } from "zod";
import type { Vote } from "@/lib/types";
import { addVote } from "@/lib/db/store";
import { getModelById } from "@/lib/db/models";
import { consumeBattle } from "@/lib/arena/issued";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  battleId: z.string(),
  modelA: z.string(),
  modelB: z.string(),
  choice: z.enum(["a", "b", "tie", "both_bad"]),
  language: z.string().default("en"),
});

export async function POST(req: Request) {
  const rl = rateLimit(`vote:${clientIp(req)}`, 60, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "rate_limited", message: "Too many votes — slow down." }, { status: 429 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "bad_request", detail: parsed.error.flatten() }, { status: 400 });
  }
  const { battleId, modelA, modelB, choice, language } = parsed.data;
  if (modelA === modelB || !getModelById(modelA) || !getModelById(modelB)) {
    return NextResponse.json({ error: "invalid_models" }, { status: 400 });
  }

  // Integrity: only count votes for battles the server actually issued, once each.
  const status = consumeBattle(battleId, modelA, modelB);
  if (status !== "ok") {
    const map: Record<string, string> = {
      unknown: "This battle was not issued by the server.",
      mismatch: "Battle/model mismatch.",
      already: "This battle has already been voted on.",
      expired: "This battle has expired — start a new one.",
    };
    return NextResponse.json({ error: status, message: map[status] }, { status: 409 });
  }

  const vote: Vote = {
    id: `vote_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    battleId,
    modelA,
    modelB,
    choice,
    language: language as Vote["language"],
    createdAt: Date.now(),
  };

  const [ra, rb] = await addVote(vote);
  return NextResponse.json({
    ok: true,
    ratings: { [modelA]: ra, [modelB]: rb },
    reveal: { a: getModelById(modelA), b: getModelById(modelB) },
  });
}
