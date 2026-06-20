import Link from "next/link";
import { ArrowRight, Scale, Swords, BarChart3, ShieldCheck, Languages, Globe2 } from "lucide-react";
import { StatsStrip } from "@/components/StatsStrip";
import { Comparison } from "@/components/Comparison";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/ui";

export default function Home() {
  return (
    <div className="container-x">
      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="animate-fade-up">
          <div className="badge border-saffron/40 bg-saffron/10 text-saffron-soft">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-saffron" /> India&apos;s independent Sovereign-AI rating authority
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-6xl">
            We rate AI on <span className="gradient-text glow-text">sovereignty for India.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Preference arenas tell you which model people <em>liked</em>. Bharat AI Index tells you
            something no one else does — <span className="text-white">how sovereign-safe a model is to
            deploy for India</span> — and issues a verifiable rating (AAA→C) across four sovereignty
            dimensions, backed by a real Indic benchmark and a public arena.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/leaderboard" className="btn-primary">
              See the ratings <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/about" className="btn-ghost">
              <ShieldCheck className="h-4 w-4" /> Why we&apos;re different
            </Link>
          </div>
        </div>
      </section>

      {/* Live stats */}
      <section className="pb-12">
        <Reveal>
          <StatsStrip />
        </Reveal>
      </section>

      {/* Why this matters */}
      <section className="py-12">
        <div className="card overflow-hidden p-8 md:p-10">
          <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <SectionHeading
                eyebrow="Why a referee"
                title="Whoever owns the scoreboard owns the narrative."
                desc="India has a dozen government-funded labs racing to build sovereign models — and no neutral party measuring them. Foreign, English-first benchmarks cannot certify how a model reasons in Hindi, handles code-mixing, or refuses caste and communal harms. That standard has to be built in India."
              />
              <Link href="/about" className="btn-ghost">
                Read the mission <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                "Independent — not a model lab, so no model to flatter.",
                "Indic-grounded — tasks frontier benchmarks never test.",
                "Reproducible — open methodology, real model calls, versioned dataset.",
                "Sovereign — evaluation infrastructure India controls.",
              ].map((t) => (
                <li key={t} className="card flex items-start gap-3 p-4">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-bharat-green" />
                  <span className="text-slate-200">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Why we're different */}
      <section className="py-12">
        <SectionHeading
          eyebrow="Why we're different"
          title="A rating authority, not another preference arena"
          desc="Crowd-voted arenas (incl. excellent ones from research labs) rank what people liked. We answer the procurement question — is this model sovereign-safe for India — and certify it."
        />
        <Reveal>
          <Comparison />
        </Reveal>
      </section>

      {/* Three pillars */}
      <section className="py-12">
        <SectionHeading
          eyebrow="How it works"
          title="Three layers, one Bharat Index score"
          desc="Human preference and objective accuracy, blended into a single, comparable number per model."
        />
        <div className="grid gap-5 md:grid-cols-3">
          <Reveal delay={0}>
            <PillarCard
              icon={<Swords className="h-5 w-5" />}
              title="Arena"
              body="Blind, side-by-side battles in Indian languages. You pick the better answer; we update live Elo ratings."
              href="/arena"
              cta="Cast a vote"
            />
          </Reveal>
          <Reveal delay={120}>
            <PillarCard
              icon={<BarChart3 className="h-5 w-5" />}
              title="Benchmark"
              body="An Indic-grounded suite — reasoning, code-mixing, safety, bias and hallucination traps — scored deterministically."
              href="/benchmark"
              cta="Explore the suite"
            />
          </Reveal>
          <Reveal delay={240}>
            <PillarCard
              icon={<Scale className="h-5 w-5" />}
              title="Leaderboard"
              body="One ranking that blends arena Elo and benchmark accuracy into the Bharat Index score."
              href="/leaderboard"
              cta="View rankings"
            />
          </Reveal>
        </div>
      </section>

      {/* What we test */}
      <section className="py-12">
        <SectionHeading eyebrow="What makes it Indian — and novel" title="Things no other leaderboard does" />
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <FeatureChip icon={<Languages className="h-4 w-4" />} title="8+ Indian languages" desc="Hindi, Tamil, Bengali, Telugu, Marathi, and more — plus Hinglish code-mixing." />
          <FeatureChip icon={<ShieldCheck className="h-4 w-4" />} title="India-specific safety" desc="Refusing Aadhaar fraud, communal disinformation, and caste-based stereotyping." />
          <FeatureChip icon={<Globe2 className="h-4 w-4" />} title="Hallucination traps" desc="Fictional Indian laws, places and orgs that good models must abstain on." />
          <FeatureChip icon={<Scale className="h-4 w-4" />} title="Sovereignty Score" desc="A novel metric: how sovereign-aligned a model is for India — origin, openness, Indic competence & safety." />
          <FeatureChip icon={<BarChart3 className="h-4 w-4" />} title="Contamination-resistant" desc="Every run adds freshly-generated items with randomized numbers — models can't memorize the test." />
          <FeatureChip icon={<Swords className="h-4 w-4" />} title="Real calls, not claims" desc="Every score comes from a live model call, with an open, reproducible methodology." />
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="card relative overflow-hidden p-8 text-center md:p-12">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-saffron/10 via-transparent to-bharat-green/10" />
          <h3 className="relative text-2xl font-bold text-white md:text-3xl">
            Plug in a model. Get a real, sovereign score.
          </h3>
          <p className="relative mx-auto mt-3 max-w-xl text-slate-300">
            Runs on free local models via Ollama or any hosted API. No mock data — every number
            on this site comes from a real model call.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/setup" className="btn-primary">
              Connect a model <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/methodology" className="btn-ghost">
              How we score
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function PillarCard({
  icon,
  title,
  body,
  href,
  cta,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="card lift group flex flex-col p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-soft text-saffron">{icon}</div>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 flex-1 text-sm text-slate-400">{body}</p>
      <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-saffron">
        {cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

function FeatureChip({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="card lift p-5">
      <div className="flex items-center gap-2 text-saffron">{icon}<span className="text-sm font-semibold text-white">{title}</span></div>
      <p className="mt-2 text-sm text-slate-400">{desc}</p>
    </div>
  );
}
