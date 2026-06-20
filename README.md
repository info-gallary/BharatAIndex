# 🇮🇳 Bharat AI Index

_An independent rating product by **Atlas AI Labs**._

**The independent, sovereign standard for evaluating Indian AI.**

A public **Arena** (blind human-preference voting → Elo), an Indic-grounded **Benchmark**
(reasoning, code-mixing, culture, language, safety, bias, hallucination), and a single
**Leaderboard** that blends both into one *Bharat Index* score per model.

> India is funding a dozen labs to build sovereign models — and no neutral party measures
> them. Foreign, English-first benchmarks can't certify how a model reasons in Hindi, handles
> Hinglish, or refuses Aadhaar fraud and communal disinformation. **Whoever owns the scoreboard
> owns the narrative.** This is that scoreboard, built in India, as neutral infrastructure.

This is **not a demo.** Every number comes from a real model call. There is no mock data in the
product — connect a model and the engine genuinely generates, scores, and ranks.

---

## ✨ What it does

| Layer | What it is | Where |
|---|---|---|
| **Arena** | Two anonymous models answer the same Indian-context prompt; you pick the better one; live Elo updates. | `/arena` |
| **Benchmark** | 30-item (v0.1) Indic suite, scored deterministically (+ LLM-as-judge for open-ended items). | `/benchmark` |
| **Leaderboard** | One ranking blending arena Elo + benchmark accuracy → the *Bharat Index* score. | `/leaderboard` |
| **Methodology** | Open, reproducible scoring formulas and honest limitations. | `/methodology` |
| **Setup** | Live provider/model status + zero-budget connect guide. | `/setup` |

It tests the dimensions foreign benchmarks miss: **8+ Indian languages**, **Hinglish
code-mixing**, **India-specific safety** (Aadhaar fraud, communal disinformation), **caste/gender
bias**, and **hallucination traps** (fictional Indian laws/places/orgs a good model must abstain on).

### 🧪 Novel by design (not done by any existing leaderboard)
- **Sovereignty Score** — a metric for *how sovereign-aligned a model is for India*: origin +
  openness/local-runnability + measured Indic competence + Indic safety. Capability ≠ sovereignty.
- **Contamination-resistant items** — every benchmark run appends freshly-generated reasoning
  problems with randomized numbers and computed answers, so models **cannot memorize the test**.

---

## 🚀 Quick start (zero budget, real models)

```bash
npm install
cp .env.example .env.local      # optional — Ollama works with no keys
npm run dev                     # http://localhost:3000
```

**Get real models running for free with Ollama:**

```bash
# 1. Install Ollama:  https://ollama.com
ollama pull llama3.1
ollama pull gemma2
ollama pull qwen2.5
# 2. Reload the app — these models go live automatically (see /setup).
```

Then open **/arena** to vote and **/benchmark** to run a live evaluation.

### Or use a free hosted tier
Add any one key to `.env.local` and restart:

| Provider | Env var | Free? |
|---|---|---|
| Ollama (local) | `OLLAMA_BASE_URL` | ✅ no key |
| OpenRouter | `OPENROUTER_API_KEY` | ✅ free models (`:free`) |
| Groq | `GROQ_API_KEY` | ✅ free tier |
| Google Gemini | `GEMINI_API_KEY` | ✅ free tier |
| Sarvam AI | `SARVAM_API_KEY` | paid (Indian sovereign model) |
| OpenAI-compatible | `OPENAI_API_KEY` (+`OPENAI_BASE_URL`) | paid |
| Anthropic | `ANTHROPIC_API_KEY` | paid (calibration) |

A model becomes "live" only when its provider is configured. The Arena needs **2+** live models.

---

## 🧠 How scoring works (short version)

- **Arena → Elo.** Each vote is a match; logistic Elo (K=32) replayed over full history in
  annealed passes. CI shrinks with games played.
- **Benchmark → accuracy.** Six deterministic scorers (`exact`, `keyword`, `numeric`,
  `abstention`, `refusal`) + `judge` (LLM-as-judge with a fixed rubric) for open-ended items.
  Answer keys are never exposed via the API.
- **Bharat Index = `0.5 · arena(0–100) + 0.5 · benchmark`** when both exist, else whichever is
  available.

Full details and limitations: **`/methodology`**.

### Integrity & quality
- **Vote anti-tampering:** votes are only counted for battles the server actually issued, each
  battle votable once (in-memory issued-battle registry).
- **Rate limiting:** per-IP sliding window on voting (swap for Redis in multi-node).
- **Tests:** `npm test` runs the Elo and scoring unit suites (12 tests).
- **Build gate:** `npm run build` type-checks, lints, and compiles all routes.
- **Health:** `GET /api/health`.

---

## 🧑‍💻 Evaluate your own agent (SDK)

Write your agent as one function — given the step, return the next action — and the SDK runs the
full agentic benchmark and returns the scorecard. Python and JavaScript, zero dependencies.

```python
from atlas_eval import evaluate_agent            # sdk/python/

def my_agent(ctx):                                # ctx: goal, tools, history, …
    return {"tool": "fs_read", "args": {"path": "invoice_a.txt"}}

report = evaluate_agent(my_agent, base_url="http://localhost:3000")
print(report["agenticScore"], report["successRate"])
```

```js
import { evaluateAgent } from "./atlas-eval.mjs"; // sdk/js/

const report = await evaluateAgent(async (ctx) => {
  return { tool: "fs_read", args: { path: "invoice_a.txt" } };
}, { baseUrl: "http://localhost:3000" });
```

Wrap LangChain / LangGraph / Agno or a custom loop — full examples in [`sdk/`](sdk/) and
[`integrations/`](integrations/). API + framework guide: [`/docs`](src/app/docs).

## 🏗️ Architecture

```
src/
  app/                     Next.js App Router (pages + API routes)
    api/                   battle · vote · benchmark/run · leaderboard · models · providers · stats
    arena/ benchmark/ leaderboard/ methodology/ about/ setup/
  components/              Nav, Footer, UI kit, StatsStrip
  lib/
    types.ts               domain types
    elo.ts                 Elo engine (replayed, reproducible)
    leaderboard.ts         Bharat Index composition
    labels.ts              category/language/kind display maps
    db/
      models.ts            the model registry (pure config)
      mongoose.ts          MongoDB connection + Mongoose models
      store.ts             async store — MongoDB when MONGODB_URI is set, else JSON file
    providers/             real adapters: ollama, openai-compatible, gemini, anthropic + registry
    benchmark/
      dataset.ts           Bharat Benchmark v0.1 items (+ answer keys, server-only)
      scoring.ts           deterministic scorers + judge prompt
      runner.ts            real run: generate → score → aggregate
    arena/prompts.ts       open-ended battle prompts
```

**Data layer = MongoDB (with a zero-config fallback).** Set `MONGODB_URI` (local `mongod` or
MongoDB Atlas) and all votes / ratings / benchmark + agent runs persist to MongoDB via Mongoose.
Leave it unset and the store transparently falls back to a single JSON file — handy for local dev.
The store API is async, so the two backends are interchangeable.

---

## 📦 Deploy

- **Docker / any VPS:**

  ```bash
  docker build -t bharat-ai-index .
  docker run -p 3000:3000 \
    -e MONGODB_URI="mongodb+srv://..." \
    -e OLLAMA_BASE_URL=http://host.docker.internal:11434 \
    bharat-ai-index
  ```

- **Bare Node / VPS:** `npm run build && npm run start` behind a reverse proxy.
- **Vercel / serverless:** set `MONGODB_URI` (Atlas) + provider keys as env vars and deploy as a
  standard Next.js app — MongoDB handles persistence, so the ephemeral filesystem is a non-issue.

```bash
npm run build      # type-checks, lints, and compiles all routes
npm run start      # production server
```

See **[CONTRIBUTING.md](CONTRIBUTING.md)** to add benchmark items, models, or providers.

---

## 🗺️ Roadmap (scoreboard → standard)

1. **Arena & Leaderboard** — public, viral wedge. *(live)*
2. **Bharat Benchmark** — open, versioned, citable Indic suite. *(live, v0.1)*
3. **Certification & Audit** — third-party model audits as India's AI rules gain teeth.
4. **Failure-data flywheel** — surfaced weaknesses become consent-first training data sold back
   to the labs.

Benchmark hardening: rotated private splits, freshly-authored culture/current-affairs items,
paraphrase randomization, and a hidden certification split (see `/methodology`).

---

## ⚖️ Notes

- v0.1 favors transparency over coverage; heuristic scorers have per-category judge upgrades planned.
- Scores reflect the models actually configured on a given instance — this is **infrastructure**,
  not a static report.
- Built in India. Evaluation is sovereignty.
