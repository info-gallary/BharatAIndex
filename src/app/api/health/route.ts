import { NextResponse } from "next/server";
import { configuredProviders } from "@/lib/providers";
import { DATASET_VERSION } from "@/lib/benchmark/dataset";
import { mongoStatus } from "@/lib/db/mongoose";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const providers = configuredProviders();
  const mongo = await mongoStatus();
  return NextResponse.json({
    status: "ok",
    service: "bharat-ai-index",
    datasetVersion: DATASET_VERSION,
    providersConfigured: providers.filter((p) => p.configured).length,
    storage: mongo.enabled ? (mongo.connected ? "mongodb (connected)" : "mongodb (NOT connected)") : "json-file",
    mongo,
  });
}
