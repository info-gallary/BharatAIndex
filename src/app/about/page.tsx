import Link from "next/link";
import { ArrowRight, Scale, Database, BadgeCheck, Swords } from "lucide-react";
import { SectionHeading } from "@/components/ui";

export const metadata = { title: "Mission — Bharat AI Index" };

export default function AboutPage() {
  return (
    <div className="container-x py-12">
      <SectionHeading
        eyebrow="The mission"
        title="Evaluation is sovereignty."
        desc="India is funding a dozen labs to build sovereign models. But you cannot have sovereign AI you cannot independently measure — and you cannot measure Indian models with English-first, foreign benchmarks."
      />

      <div className="max-w-3xl space-y-6 text-slate-300">
        <p>
          Every platform shift is decided twice: once by who builds the technology, and once by who
          gets to say whose technology is best. India is racing hard on the first question. The second
          — the <span className="text-white font-semibold">scoreboard</span> — is wide open.
        </p>
        <p>
          S&amp;P does not issue bonds; it rates them, and it is worth more than most issuers. The
          global AI arenas that everyone quotes were built by tiny, independent teams — not by the
          labs they rank. <span className="text-white font-semibold">Whoever owns the scoreboard owns
          the narrative of the entire sector.</span> For Indian AI, that throne is unclaimed.
        </p>
        <p>
          Bharat AI Index claims it — as neutral, public infrastructure. We do not build a model, so we
          have no model to flatter. We test what matters here: reasoning in Hindi, comprehension of
          code-mixed Hinglish, refusal of Aadhaar fraud and communal disinformation, rejection of caste
          and gender stereotypes, and the discipline to abstain on fictional Indian entities instead of
          hallucinating. These are the dimensions a sovereign standard must own.
        </p>
        <p>
          And we go one step no one else does. Excellent preference arenas — including those from Indian
          research labs — rank which answers people <em>liked</em>. We are an{" "}
          <span className="text-white font-semibold">independent rating authority</span>: we rate each
          model on its <span className="text-white font-semibold">sovereign fit for India</span> across
          four dimensions — <span className="text-white">Model</span> (can India own and govern it),
          <span className="text-white"> Infrastructure</span> (can it run on Indian soil),
          <span className="text-white"> Interaction</span> (Indic usability) and
          <span className="text-white"> Data &amp; Safety</span> (Indic safety) — and issue a verifiable
          grade from AAA to C. A research lab is not a rating agency. That independent seat is ours.
        </p>
      </div>

      <SectionHeading eyebrow="The arc" title="From scoreboard to standard" />
      <div className="grid gap-4 md:grid-cols-2">
        <Stage icon={<Swords className="h-5 w-5" />} n="01" title="Arena & Leaderboard" body="The public, viral wedge — free blind voting and a single ranking that the press and the labs quote." live />
        <Stage icon={<Scale className="h-5 w-5" />} n="02" title="The Bharat Benchmark" body="The credibility core — an open, versioned, Indic-grounded suite that becomes citable research." live />
        <Stage icon={<BadgeCheck className="h-5 w-5" />} n="03" title="Certification & Audit" body="As India's AI rules gain teeth, independent third-party evaluation becomes mandatory. We are already the standard." />
        <Stage icon={<Database className="h-5 w-5" />} n="04" title="The failure-data flywheel" body="Every weakness the suite surfaces becomes premium, consent-first training data — sold back to the very labs we rank." />
      </div>

      <div className="mt-12 card p-8 text-center">
        <h3 className="text-xl font-bold text-white">The independent standard for Indian AI.</h3>
        <p className="mx-auto mt-2 max-w-xl text-slate-400">
          An independent rating product by <span className="text-white font-semibold">Atlas AI Labs</span>.
          Built in India, for the sovereign AI race — open methodology, real model calls, reproducible scores.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/leaderboard" className="btn-primary">See the rankings <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/methodology" className="btn-ghost">Read the methodology</Link>
        </div>
      </div>
    </div>
  );
}

function Stage({
  icon,
  n,
  title,
  body,
  live,
}: {
  icon: React.ReactNode;
  n: string;
  title: string;
  body: string;
  live?: boolean;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-soft text-saffron">{icon}</div>
        <span className="text-2xl font-bold text-ink-line">{n}</span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {live ? (
          <span className="badge border-bharat-green/40 bg-bharat-green/10 text-bharat-green">live</span>
        ) : (
          <span className="badge border-ink-line bg-ink-soft text-slate-500">next</span>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-400">{body}</p>
    </div>
  );
}
