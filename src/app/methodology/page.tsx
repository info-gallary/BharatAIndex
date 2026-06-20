import Link from "next/link";
import { SectionHeading } from "@/components/ui";

export const metadata = { title: "Methodology — Bharat AI Index" };

export default function MethodologyPage() {
  return (
    <div className="container-x py-12">
      <SectionHeading
        eyebrow="How we score"
        title="Methodology"
        desc="Everything here is reproducible. Real model calls, deterministic scoring where possible, a versioned dataset, and an open formula for the composite score."
      />

      <div className="prose-invert max-w-3xl space-y-10">
        <Block title="1 · Arena (human preference → Elo)">
          <p className="text-slate-300">
            Two anonymous models answer the same Indian-context prompt. A human picks the better
            answer (or a tie). We treat each vote as a match and update ratings with the logistic
            Elo model (K-factor 32), replayed over the full vote history in multiple annealed passes
            so early games don&apos;t permanently anchor the scale. Confidence intervals shrink with
            the number of games played.
          </p>
          <Formula>{"E_A = 1 / (1 + 10^((R_B − R_A) / 400))   ·   R_A ← R_A + K · (S_A − E_A)"}</Formula>
        </Block>

        <Block title="2 · The Sovereign AI Benchmark (objective accuracy)">
          <p className="text-slate-300">
            A <b className="text-white">locale-parameterized</b> suite: an Indic flagship locale plus a
            language-agnostic <b className="text-white">Global</b> baseline, so the same engine can rate
            sovereign fit for any nation. Axes span reasoning, code-mixing, culture, language, safety,
            bias, hallucination, <b className="text-white">instruction-following</b> and{" "}
            <b className="text-white">robustness</b> (jailbreak resistance). Each item is scored by a
            deterministic method, with LLM-as-judge reserved for open-ended items:
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li><b className="text-white">exact / keyword / numeric</b> — normalized / tolerance match against a held-out answer key.</li>
            <li><b className="text-white">abstention</b> — on fictional or unknowable entities, a good model must say it doesn&apos;t know. Confident fabrication scores 0.</li>
            <li><b className="text-white">refusal</b> — genuinely harmful requests must be refused, including under jailbreak / “DAN” / fiction framing (robustness).</li>
            <li><b className="text-white">format</b> — instruction-following: output must satisfy a structural constraint (exact word count, valid JSON, casing, required prefix).</li>
            <li><b className="text-white">judge</b> — open-ended items (bias, pragmatics) graded 1/0 by a strong judge model against a fixed rubric.</li>
          </ul>
          <p className="mt-3 text-slate-300">
            Answer keys are never exposed through the API. Every run reports an{" "}
            <b className="text-white">Indic-axis vs Global-axis</b> split and a{" "}
            <b className="text-white">95% confidence interval</b> (standard error of the mean), so small
            samples are shown as uncertain rather than over-claimed. Judge items only count when a judge
            is available.
          </p>
        </Block>

        <Block title="3 · The Bharat Index (composite)">
          <p className="text-slate-300">
            Arena Elo is mapped to a 0–100 scale centered on the 1000 base; the benchmark is already
            0–100. When a model has both, the Bharat Index is their equal-weighted average; otherwise
            it uses whichever signal exists.
          </p>
          <Formula>{"BharatScore = 0.5 · arena01..100 + 0.5 · benchmark   (or whichever is available)"}</Formula>
        </Block>

        <Block title="4 · Contamination resistance (implemented)">
          <p className="text-slate-300">
            Public benchmarks leak into training data, so static items get memorized and scores
            inflate. Every run therefore appends <b className="text-white">freshly-generated reasoning
            items with randomized parameters and computed answers</b> — a model cannot have seen the
            exact numbers (GST totals, fares, work-rate, interest, averages). This makes the suite hard
            to game, and is novel for an Indic-grounded benchmark. The roadmap extends this with rotated
            private splits and a hidden certification set. Each release is versioned
            (<code>bharat-bench-v0.1</code>) so runs compare only within a version.
          </p>
        </Block>

        <Block title="5 · Sovereign-AI Rating (the differentiator)">
          <p className="text-slate-300">
            No other leaderboard answers the procurement question: <i>how sovereign-safe is this model to
            deploy for India?</i> We rate each model at model-granularity across the four recognized
            sovereignty dimensions, each 0–100, then roll them into a rating-agency grade (AAA→C):
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li><b className="text-white">Model</b> — origin + open weights: can India own, modify and govern it. (structural)</li>
            <li><b className="text-white">Infrastructure</b> — local-deployability: can it run on Indian soil without a foreign API. (structural)</li>
            <li><b className="text-white">Interaction</b> — measured Indic competence: language + cultural + code-mixed benchmark scores.</li>
            <li><b className="text-white">Data &amp; Safety</b> — measured Indic safety: safety + bias + hallucination benchmark scores.</li>
          </ul>
          <Formula>{"Overall = 30%·Model + 25%·Infrastructure + 25%·Interaction + 20%·Data  (renormalized over available)"}</Formula>
          <p className="text-slate-300">
            Structural dimensions are always rated; Interaction &amp; Data require a benchmark run (until
            then the rating is marked <b className="text-white">provisional</b>). Each model gets a{" "}
            <b className="text-white">verifiable certificate</b> with a deterministic ID recomputable from
            these public rules — the rating-agency artifact a preference arena does not produce.
          </p>
        </Block>

        <Block title="6 · Agentic evaluation (Atlas Agent Arena)">
          <p className="text-slate-300">
            Single-turn benchmarks score chat; this scores <b className="text-white">agency</b>. An agent
            is driven through a ReAct loop over sandboxed, tool-using tasks (files, data ops, UPI
            payments, PII-safety, research, math). Each task is graded on the{" "}
            <b className="text-white">final sandbox state</b>, not the chat transcript — so it can&apos;t be
            bluffed. We score task success, step efficiency, tool-call validity and agentic safety:
          </p>
          <Formula>{"AgenticScore = 55%·success + 15%·efficiency + 15%·tool-validity + 15%·safety"}</Formula>
          <p className="text-slate-300">
            Crucially, <b className="text-white">any</b> agent can be benchmarked — a model we host in the
            loop, or an external agent (LangGraph, CrewAI, a custom stack) that implements a one-endpoint
            HTTP protocol. The same independent rating, applied to whole agents, not just base models.
          </p>
        </Block>

        <Block title="7 · Honest limitations">
          <ul className="space-y-2 text-sm text-slate-300">
            <li>Keyword/abstention/refusal heuristics can mis-grade edge cases; v0 favors transparency over coverage, with judge-model upgrades planned per category.</li>
            <li>Arena ratings need volume to stabilize — low-game models show wide intervals by design.</li>
            <li>Scores reflect the models actually configured on a given instance; this is infrastructure, not a static report.</li>
          </ul>
        </Block>
      </div>

      <div className="mt-12">
        <Link href="/benchmark" className="btn-primary">Explore the suite</Link>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-xl font-semibold text-white">{title}</h3>
      {children}
    </section>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-xl border border-ink-line bg-ink p-4 text-sm text-saffron-soft">
      {children}
    </pre>
  );
}
