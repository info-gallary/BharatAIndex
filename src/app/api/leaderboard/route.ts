import { NextResponse } from "next/server";
import { buildLeaderboard } from "@/lib/leaderboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const leaderboard = await buildLeaderboard();
  return NextResponse.json({ leaderboard });
}
