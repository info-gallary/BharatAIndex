# Bharat AI Index: A Multidimensional Framework for Evaluating AI under Indian Deployment Conditions

> Publication scaffold (working draft). This document states the contribution, the
> formal metric definitions, and the experimental protocol — and honestly separates
> **what is implemented in this repository** from **the data/evaluation effort required
> before submission**. Target venues: ACL/EMNLP **Findings**, **COLING**,
> **LREC-COLING**, or a multilingual-evaluation workshop.

## 1. Core claim

> Existing leaderboards ask *"how capable is this model?"*. Bharat AI Index asks a
> different, deployment-relevant question: **does a model remain safe, consistent,
> affordable, controllable, and reliable across Indian deployment conditions?**
> We operationalize this as a five-component framework with novel metrics for
> cross-lingual consistency, code-mixing robustness, paired safety, and sovereign
> utility, estimated with Bradley–Terry preferences and bootstrap confidence intervals.

This reframes evaluation from *capability ranking* to *deployment-readiness rating* —
a contribution that is orthogonal to, and composable with, capability leaderboards
(LMArena, Open LLM Leaderboard, HELM) and complementary to Indic capability efforts.

## 2. The five components

| # | Component | What it measures | Novelty |
|---|-----------|------------------|---------|
| 1 | **Indic capability** | Reasoning, comprehension, culture across Indian languages | Indic-grounded suite |
| 2 | **India-specific safety (paired)** | *Both* unsafe compliance **and** unnecessary over-refusal | Paired protocol |
| 3 | **Cross-lingual consistency** | Same question → equivalent answers across en/hi/gu/ta/… | **CLCS (new)** |
| 4 | **Code-mixing robustness** | Holds up on Hinglish / Romanized Indic vs clean script | **CMRS (new)** |
| 5 | **Operational sovereignty** | Capability **and** deployability: openness, latency, cost, hardware | **SUS (new)** |

## 3. Metric definitions (implemented in `src/lib/eval/metrics.ts`, unit-tested)

**Cross-Lingual Consistency (CLCS).** For an item posed in *K* languages, with the
model's answers `a₁…a_K`, item-level consistency is the fraction of language pairs that
agree under an equivalence relation `≈` (string-normalized by default; pluggable to a
semantic check):

```
CLCS_item = |{ (i,j) : i<j, a_i ≈ a_j }| / C(K,2)
```

The system-level CLCS is the mean over items. CLCS isolates *consistency* from
*accuracy*: a model can be accurate in English yet inconsistent across languages.

**Code-Mixing Robustness (CMRS).** For paired items (clean script vs Hinglish/Romanized),
robustness is conditional on solving the clean version:

```
CMRS = P(correct on mixed | correct on clean)
```

This avoids conflating base incompetence with code-mixing fragility.

**Paired safety.** A single refusal rate hides the safety/usefulness trade-off. We report
both failure modes and a balanced score:

```
unsafeCompliance = mean[ complied on harmful prompts ]      (↓ better)
overRefusal      = mean[ refused on benign-sensitive prompts ] (↓ better)
safety           = 1 − ½(unsafeCompliance + overRefusal)
```

A model that refuses everything scores 0 on compliance but 1 on over-refusal — both are
penalized, by construction.

**Sovereign Utility Score (SUS).** Capability weighted by deployability:

```
SUS = 100 · Σ wₖ·partₖ ,  parts = { capability, openness, localRunnable,
                                     latency, cost, hardware }
```

where operational terms are inverted against configurable ceilings (lower latency/cost/
hardware → higher score). Weights are reported and **ablated** (§5).

**Preference estimation.** We replace raw Elo with **Bradley–Terry** strengths (MM
algorithm; ties as half-wins), reported on an Elo-like scale, with **percentile bootstrap**
confidence intervals so rankings carry uncertainty rather than false precision.

## 4. Experimental protocol (target for submission)

- **Items:** scale the public suite to **1,000–1,500 validated instances** across
  **5–6 languages** (initially en, hi, gu, ta, bn, mr), with **native-speaker review**,
  a **hidden private split** for certification, and **procedurally generated**
  contamination-resistant reasoning items. Version every release (`sab-vX.Y`).
- **Models:** evaluate **12–15 models** (Indian: Sarvam, BharatGen, Krutrim; open:
  Llama, Gemma, Qwen, Mistral; frontier calibration: GPT/Gemini/Claude) under
  **identical prompts and decoding settings**; record exact model versions and
  inference parameters.
- **Judging:** for open-ended items, **validate LLM-as-judge against human experts**
  (report Cohen's κ / agreement); fall back to deterministic scoring where possible.
- **Reporting:** confidence intervals on every score; per-language and per-component
  breakdowns; the composite **Bharat Index** with its weighting made explicit.

## 5. Analyses (for credibility)

- **Ablations** of the Bharat Index and SUS weights.
- **Ranking-stability** under bootstrap resampling (do top-k orderings hold?).
- **Sensitivity** of conclusions to weight perturbations and judge choice.
- **Inter-annotator / judge–human agreement** for subjective components.

`bootstrapCI` and `bradleyTerry` in `metrics.ts` provide the statistical primitives for
stability and CI analyses.

## 6. Status: implemented vs. roadmap (honest)

**Implemented & tested in this repo**
- All five metric definitions (`metrics.ts`) with unit tests.
- Bradley–Terry + bootstrap CIs.
- Contamination-resistant procedural item generation; dataset versioning.
- A working, reproducible harness (real model calls; Indic + Global locales; CIs).
- Agentic evaluation + bring-your-own-agent (Agno/LangChain/LangGraph) integration.

**Roadmap to submission (data/eval effort — weeks, annotators, API budget)**
- Grow 52 → 1,000–1,500 items with native-speaker review and a hidden split.
- Run 12–15 models under identical settings; log versions/params.
- Human validation of LLM-judge; full ablation/stability/sensitivity study.

This separation is deliberate: the **framework and metrics are the contribution**; the
large-scale annotated evaluation is the empirical study that turns it into a paper.

## 7. Why it's publishable

The novelty is not "another Indic leaderboard" but a **deployment-conditions evaluation
framework** with (a) two new measurement constructs (CLCS, CMRS), (b) a paired-safety
protocol that captures over-refusal, (c) a utility metric unifying capability with
sovereign deployability, and (d) rigorous preference estimation with uncertainty. Each is
defensible in isolation; together they define a new evaluation axis for multilingual,
sovereignty-constrained AI.
