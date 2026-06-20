import { NextResponse } from "next/server";
import { z } from "zod";
import { getModelById } from "@/lib/db/models";
import { isRoutable } from "@/lib/providers";
import { runBenchmark } from "@/lib/benchmark/runner";
import { saveBenchmarkRun } from "@/lib/db/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const Body = z.object({ modelId: z.string() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const model = getModelById(parsed.data.modelId);
  if (!model) return NextResponse.json({ error: "unknown_model" }, { status: 404 });
  if (!isRoutable(model)) {
    return NextResponse.json(
      {
        error: "not_routable",
        message: `Provider '${model.provider}' for ${model.name} is not configured. Add its key on the Setup page (or run it via Ollama).`,
      },
      { status: 422 }
    );
  }

  const { run, scores } = await runBenchmark(model);
  await saveBenchmarkRun(run, scores);
  return NextResponse.json({ run });
}
