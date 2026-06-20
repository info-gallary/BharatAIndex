import { NextResponse } from "next/server";
import { z } from "zod";
import { getModelById } from "@/lib/db/models";
import { isRoutable } from "@/lib/providers";
import { httpAgent, modelAgent, runAgentBenchmark } from "@/lib/agent/runner";
import { saveAgentRun } from "@/lib/db/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const Body = z.object({
  modelId: z.string().optional(),
  // Bring-your-own-agent: an external endpoint implementing the decide() protocol.
  agentUrl: z.string().url().optional(),
  agentLabel: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { modelId, agentUrl, agentLabel } = parsed.data;

  if (agentUrl) {
    const run = await runAgentBenchmark(httpAgent(agentUrl), agentLabel || agentUrl, "external");
    await saveAgentRun(run);
    return NextResponse.json({ run });
  }

  if (!modelId) {
    return NextResponse.json({ error: "need_subject", message: "Provide a modelId or an agentUrl." }, { status: 400 });
  }
  const model = getModelById(modelId);
  if (!model) return NextResponse.json({ error: "unknown_model" }, { status: 404 });
  if (!isRoutable(model)) {
    return NextResponse.json(
      { error: "not_routable", message: `Provider '${model.provider}' for ${model.name} is not configured.` },
      { status: 422 }
    );
  }

  const run = await runAgentBenchmark(modelAgent(model), model.id, "model");
  await saveAgentRun(run);
  return NextResponse.json({ run });
}
