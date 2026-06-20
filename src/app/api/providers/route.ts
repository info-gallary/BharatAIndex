import { NextResponse } from "next/server";
import { configuredProviders } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const providers = configuredProviders();
  const configuredCount = providers.filter((p) => p.configured).length;
  return NextResponse.json({ providers, configuredCount });
}
