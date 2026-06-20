import { NextResponse } from "next/server";
import { BENCHMARK_ITEMS, DATASET_VERSION } from "@/lib/benchmark/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  // Expose items WITHOUT leaking answer keys (reference/keywords/numeric/rubric/format).
  const items = BENCHMARK_ITEMS.map((it) => ({
    id: it.id,
    category: it.category,
    language: it.language,
    locale: it.locale ?? "IN",
    difficulty: it.difficulty,
    prompt: it.prompt,
    scoring: it.scoring,
    tags: it.tags ?? [],
  }));
  return NextResponse.json({
    datasetVersion: DATASET_VERSION,
    count: items.length,
    note: "Static items only. Every live run additionally appends fresh, contamination-resistant generated items.",
    items,
  });
}
