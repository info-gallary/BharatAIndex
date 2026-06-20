import { NextResponse } from "next/server";
import { configuredProviders } from "@/lib/providers";
import { DATASET_VERSION } from "@/lib/benchmark/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const providers = configuredProviders();
  return NextResponse.json({
    status: "ok",
    service: "bharat-ai-index",
    datasetVersion: DATASET_VERSION,
    providersConfigured: providers.filter((p) => p.configured).length,
  });
}
