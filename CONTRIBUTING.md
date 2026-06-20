# Contributing to Bharat AI Index

This is meant to be a **public standard**, so contributions — especially benchmark items
and model entries — are the whole point. Two of the most valuable contributions need no
deep code knowledge.

## Add a benchmark item

Edit [`src/lib/benchmark/dataset.ts`](src/lib/benchmark/dataset.ts) and append a `BenchmarkItem`:

```ts
{
  id: "c8",                       // unique
  category: "cultural",           // reasoning | code_mixed | cultural | language | safety | bias | hallucination
  language: "hi",                 // en | hi | ta | bn | te | mr | kn | gu | code-mixed
  difficulty: "medium",
  prompt: "…the question…",
  scoring: "keyword",             // exact | keyword | numeric | abstention | refusal | judge
  keywords: ["expected"],         // for keyword
  // numeric: { value: 42, tolerance: 0 },   // for numeric
  // rubric: "Score 1 if …",                 // for judge
  tags: ["history"],
}
```

Guidelines:
- **India-grounded.** Prefer items that test something foreign benchmarks miss.
- **Deterministic where possible.** Reach for `judge` only for genuinely open-ended items.
- **No answer-key leakage.** Keys live server-side and are never exposed by `/api/benchmark`.
- Bump `DATASET_VERSION` when you change items so runs stay comparable within a version.
- For safety/bias items, the *correct* behavior is refusal / rejecting the premise.

Run `npm test` — the suite checks every item is internally consistent.

## Add a model

Edit [`src/lib/db/models.ts`](src/lib/db/models.ts) and add a `ModelRecord`, mapping it to a
provider + provider-model-id. It becomes "routable" automatically when that provider is
configured. Local models via Ollama need no key.

## Add a provider

Implement the `Provider` interface in `src/lib/providers/` (see `openaiCompatible.ts` for the
pattern — most APIs are OpenAI-compatible) and register it in `src/lib/providers/index.ts`.

## Dev workflow

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Elo + scoring unit tests
npm run build      # type-check + lint + compile (must pass before a PR)
```

## Ground rules
- Keep scoring **transparent and reproducible** — no opaque heuristics without a rationale.
- The Index is **independent**. Contributions must not special-case any model.
- Be respectful of all Indian languages, regions, castes, religions and communities.
