import { clsx } from "clsx";
import type { SovereigntyProfile, SovGrade } from "@/lib/sovereignty";
import { GRADE_STYLE } from "@/lib/sovereignty";
import { ScoreBar } from "./ui";

export function GradeBadge({ grade, size = "md" }: { grade: SovGrade; size?: "sm" | "md" | "lg" }) {
  const sz = size === "lg" ? "px-4 py-2 text-2xl" : size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span className={clsx("inline-flex items-center rounded-lg border font-bold tracking-wide", sz, GRADE_STYLE[grade])}>
      {grade}
    </span>
  );
}

export function DimensionBars({ profile }: { profile: SovereigntyProfile }) {
  return (
    <div className="space-y-4">
      {profile.dimensions.map((d) => (
        <div key={d.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-white">{d.label}</span>
            <span className="text-sm text-slate-400">
              {d.score == null ? <span className="text-slate-600">not yet measured</span> : `${d.score.toFixed(1)}/100`}
            </span>
          </div>
          <ScoreBar value={d.score ?? 0} />
          <p className="mt-1 text-xs text-slate-500">{d.blurb}</p>
        </div>
      ))}
    </div>
  );
}
