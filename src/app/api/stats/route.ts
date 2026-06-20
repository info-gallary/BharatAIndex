import { NextResponse } from "next/server";
import { getVotes, getRuns } from "@/lib/db/store";
import { MODELS } from "@/lib/db/models";
import { configuredProviders, isRoutable } from "@/lib/providers";
import { BENCHMARK_ITEMS, DATASET_VERSION } from "@/lib/benchmark/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const votes = await getVotes();
  const runs = await getRuns();
  const routable = MODELS.filter(isRoutable).length;
  return NextResponse.json({
    votes: votes.length,
    runs: runs.length,
    models: MODELS.length,
    routableModels: routable,
    benchmarkItems: BENCHMARK_ITEMS.length,
    datasetVersion: DATASET_VERSION,
    providers: configuredProviders(),
  });
}
