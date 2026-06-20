import { NextResponse } from "next/server";
import { MODELS } from "@/lib/db/models";
import { isRoutable } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const models = MODELS.map((m) => ({ ...m, routable: isRoutable(m) }));
  return NextResponse.json({ models });
}
