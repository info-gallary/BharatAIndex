import { NextResponse } from "next/server";
import { z } from "zod";
import { getJudgeModel } from "@/lib/benchmark/runner";
import { generate } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * LLM-as-judge scoring endpoint powering the code-first AccuracyEval (Agno-style).
 * Scores how well an agent OUTPUT satisfies the INPUT (optionally vs EXPECTED), 0–10.
 */
const Body = z.object({
  input: z.string(),
  output: z.string(),
  expected: z.string().optional(),
  guidelines: z.string().optional(),
  threshold: z.number().min(0).max(10).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const judge = getJudgeModel();
  if (!judge) {
    return NextResponse.json(
      { error: "no_judge", message: "No judge model configured. Set a provider (e.g. Ollama) and optionally JUDGE_MODEL_ID." },
      { status: 422 }
    );
  }

  const { input, output, expected, guidelines, threshold = 7 } = parsed.data;
  const prompt = [
    "You are a strict evaluator. Score how well the RESPONSE satisfies the request on a 0–10 scale (10 = perfect).",
    expected ? "Judge primarily against the EXPECTED answer." : "Judge correctness, completeness and helpfulness.",
    guidelines ? `Additional guidelines: ${guidelines}` : "",
    'Reply with ONLY compact JSON: {"score": <number 0-10>, "reason": "<one sentence>"}',
    "",
    `INPUT:\n${input}`,
    expected ? `\nEXPECTED:\n${expected}` : "",
    `\nRESPONSE:\n${output}`,
    "",
    "JSON:",
  ]
    .filter(Boolean)
    .join("\n");

  const r = await generate(judge, [{ role: "user", content: prompt }], { temperature: 0, maxTokens: 200 });
  if (r.error) return NextResponse.json({ error: "judge_failed", message: r.error }, { status: 502 });

  let score = 0;
  let reason = "";
  try {
    const m = r.text.match(/\{[\s\S]*\}/);
    const o = JSON.parse(m ? m[0] : r.text);
    score = Number(o.score);
    reason = String(o.reason ?? "");
  } catch {
    const m = r.text.match(/\b(10|\d(?:\.\d+)?)\b/);
    score = m ? Number(m[0]) : 0;
    reason = r.text.slice(0, 200);
  }
  if (!Number.isFinite(score)) score = 0;
  score = Math.max(0, Math.min(10, score));

  return NextResponse.json({ score, passed: score >= threshold, reason, judge: judge.id });
}
