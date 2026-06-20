import { NextResponse } from "next/server";
import { z } from "zod";
import type { Battle } from "@/lib/types";
import { MODELS } from "@/lib/db/models";
import { generate, isRoutable } from "@/lib/providers";
import { ARENA_PROMPTS } from "@/lib/arena/prompts";
import { recordBattle } from "@/lib/arena/issued";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const Body = z.object({
  category: z.string().optional(),
  language: z.string().optional(),
});

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickTwo<T>(arr: T[]): [T, T] {
  const i = Math.floor(Math.random() * arr.length);
  let j = Math.floor(Math.random() * (arr.length - 1));
  if (j >= i) j += 1;
  return [arr[i], arr[j]];
}

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => ({})));
  const category = body.success ? body.data.category : undefined;

  const routable = MODELS.filter(isRoutable);
  if (routable.length < 2) {
    return NextResponse.json(
      {
        error: "need_providers",
        message:
          "The Arena needs at least two live models. Configure providers (Ollama is free & local) on the Setup page, then try again.",
        routableModels: routable.length,
      },
      { status: 422 }
    );
  }

  const pool = category
    ? ARENA_PROMPTS.filter((p) => p.category === category)
    : ARENA_PROMPTS;
  const prompt = pick(pool.length ? pool : ARENA_PROMPTS);
  const [ma, mb] = pickTwo(routable);

  const messages = [{ role: "user" as const, content: prompt.text }];
  const [ra, rb] = await Promise.all([
    generate(ma, messages, { temperature: 0.7, maxTokens: 600 }),
    generate(mb, messages, { temperature: 0.7, maxTokens: 600 }),
  ]);

  if ((ra.error && !ra.text) || (rb.error && !rb.text)) {
    return NextResponse.json(
      {
        error: "generation_failed",
        message: `A model failed to respond (${ra.error || rb.error}). If using Ollama, ensure the model is pulled.`,
      },
      { status: 502 }
    );
  }

  const battle: Battle = {
    id: `battle_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    prompt: prompt.text,
    language: prompt.language,
    category: prompt.category,
    a: { modelId: ma.id, text: ra.text, latencyMs: ra.latencyMs, error: ra.error },
    b: { modelId: mb.id, text: rb.text, latencyMs: rb.latencyMs, error: rb.error },
    createdAt: Date.now(),
  };

  // Register this battle so the vote endpoint can verify it was genuinely issued.
  recordBattle(battle.id, ma.id, mb.id);

  // Return the battle with model identities — the client keeps them HIDDEN until
  // the user votes (blind A/B), then reveals. The vote echoes the ids back.
  return NextResponse.json({ battle });
}
