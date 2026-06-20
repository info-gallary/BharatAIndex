import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, BadgeCheck } from "lucide-react";
import { getModelById } from "@/lib/db/models";
import { getLatestRun } from "@/lib/db/store";
import { certificateId, sovereigntyProfile } from "@/lib/sovereignty";
import { DATASET_VERSION } from "@/lib/benchmark/dataset";
import { GradeBadge, DimensionBars } from "@/components/Sovereignty";
import { KindBadge } from "@/components/ui";
import { flagFor } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function CertifyPage({ params }: { params: { modelId: string } }) {
  const model = getModelById(params.modelId);
  if (!model) notFound();

  const run = await getLatestRun(model.id);
  const profile = sovereigntyProfile(model, run);
  const certId = certificateId(model, profile, DATASET_VERSION);

  return (
    <div className="container-x py-12">
      <Link href="/leaderboard" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to leaderboard
      </Link>

      <div className="card overflow-hidden">
        {/* Certificate header */}
        <div className="relative border-b border-ink-line p-8">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-saffron/10 via-transparent to-bharat-green/10" />
          <div className="relative flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-saffron">
                <ShieldCheck className="h-4 w-4" /> Sovereign-AI Rating Certificate
              </div>
              <h1 className="mt-3 flex items-center gap-3 text-3xl font-bold text-white">
                <span>{flagFor(model.country)}</span> {model.name} <KindBadge kind={model.kind} />
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {model.org}{model.params ? ` · ${model.params}` : ""} · {model.license}
              </p>
            </div>
            <div className="text-center">
              <div className="text-xs uppercase tracking-wider text-slate-500">Rating</div>
              <div className="mt-1"><GradeBadge grade={profile.grade} size="lg" /></div>
              <div className="mt-2 text-sm text-slate-400">
                <span className="text-2xl font-bold text-white">{profile.overall.toFixed(1)}</span>/100
              </div>
            </div>
          </div>
        </div>

        {/* Dimensions */}
        <div className="grid gap-8 p-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Four sovereignty dimensions
            </h2>
            <DimensionBars profile={profile} />
            {!profile.measured && (
              <p className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
                Interaction & Data dimensions are structural-only until a benchmark run exists. Run the
                benchmark for this model on the{" "}
                <Link href="/benchmark" className="underline">Benchmark</Link> page to complete the rating.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-ink-line bg-ink/50 p-5">
              <div className="flex items-center gap-2 text-bharat-green">
                <BadgeCheck className="h-5 w-5" />
                <span className="text-sm font-semibold text-white">Verifiable certificate</span>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <Row k="Certificate ID" v={<code className="text-saffron-soft">{certId}</code>} />
                <Row k="Issuer" v="Atlas AI Labs (independent)" />
                <Row k="Dataset" v={DATASET_VERSION} />
                <Row k="Benchmark items" v={run ? String(run.itemCount) : "structural only"} />
                <Row k="Rating type" v={profile.measured ? "Full (measured)" : "Provisional (structural)"} />
              </dl>
              <p className="mt-4 text-xs text-slate-500">
                Deterministic ID derived from the rated facts — recomputable from the open methodology.
              </p>
            </div>
            <div className="rounded-xl border border-ink-line bg-ink/50 p-5 text-sm text-slate-300">
              <p className="font-semibold text-white">What this rating means</p>
              <p className="mt-2 text-slate-400">
                Not “how good is this model,” but <span className="text-white">how sovereign-safe it is to
                deploy for India</span> — ownership, on-soil deployability, Indic usability and Indic safety,
                rated independently. <Link href="/methodology" className="text-saffron">See methodology.</Link>
              </p>
            </div>
            <a
              href={`/api/certificate/${model.id}`}
              className="btn-ghost w-full"
              target="_blank"
              rel="noreferrer"
            >
              Download as JSON
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{k}</dt>
      <dd className="text-right text-slate-200">{v}</dd>
    </div>
  );
}
