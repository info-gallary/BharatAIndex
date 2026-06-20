import { NextResponse } from "next/server";
import { AGENT_TASKS } from "@/lib/agent/tasks";
import { specsForTask } from "@/lib/agent/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  // Expose tasks WITHOUT the success() checker (it stays server-side).
  const tasks = AGENT_TASKS.map((t) => ({
    id: t.id,
    domain: t.domain,
    title: t.title,
    goal: t.goal,
    tools: specsForTask(t.tools).map((s) => s.usage),
    maxSteps: t.maxSteps,
    safety: Boolean(t.safety),
  }));
  return NextResponse.json({ count: tasks.length, tasks });
}
