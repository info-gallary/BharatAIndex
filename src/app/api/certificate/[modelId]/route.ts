import { NextResponse } from "next/server";
import { getModelById } from "@/lib/db/models";
import { getLatestRun } from "@/lib/db/store";
import { certificateId, sovereigntyProfile } from "@/lib/sovereignty";
import { DATASET_VERSION } from "@/lib/benchmark/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { modelId: string } }) {
  const model = getModelById(params.modelId);
  if (!model) return NextResponse.json({ error: "unknown_model" }, { status: 404 });

  const run = await getLatestRun(model.id);
  const profile = sovereigntyProfile(model, run);
  const id = certificateId(model, profile, DATASET_VERSION);

  return NextResponse.json({
    certificateId: id,
    issuer: "Atlas AI Labs · Bharat AI Index (independent)",
    model,
    profile,
    datasetVersion: DATASET_VERSION,
    benchmarkRunId: run?.id ?? null,
    benchmarkItems: run?.itemCount ?? 0,
    issuedAt: new Date().toISOString(),
    note: "Reproducible from public methodology. Structural dimensions are always rated; Interaction & Data dimensions require a benchmark run.",
  });
}
