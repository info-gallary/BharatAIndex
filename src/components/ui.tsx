import { clsx } from "clsx";
import type { ModelKind } from "@/lib/types";
import { KIND_LABEL, KIND_STYLE } from "@/lib/labels";

export function KindBadge({ kind }: { kind: ModelKind }) {
  return <span className={clsx("badge", KIND_STYLE[kind])}>{KIND_LABEL[kind]}</span>;
}

export function ScoreBar({ value, className }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const color =
    pct >= 66 ? "from-bharat-green to-emerald-400" : pct >= 40 ? "from-saffron to-amber-300" : "from-rose-500 to-orange-400";
  return (
    <div className={clsx("h-2 w-full overflow-hidden rounded-full bg-ink-soft", className)}>
      <div
        className={clsx("shimmer h-full rounded-full bg-gradient-to-r transition-[width] duration-700 ease-out", color)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function StatCard({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="card lift p-5">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</div>
      <div className="stat-num gradient-text mt-2">{value}</div>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-saffron">{eyebrow}</div>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">{title}</h2>
      {desc && <p className="mt-2 max-w-2xl text-slate-400">{desc}</p>}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-400">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-saffron" />
      {label}
    </span>
  );
}

export function Pill({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "warn" | "ok" }) {
  const styles = {
    default: "border-ink-line bg-ink-soft text-slate-300",
    warn: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    ok: "border-bharat-green/40 bg-bharat-green/10 text-bharat-green",
  } as const;
  return <span className={clsx("badge", styles[tone])}>{children}</span>;
}
