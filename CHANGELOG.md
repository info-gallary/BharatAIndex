# Changelog

All notable changes to this project are documented here.

## [0.1.0] — 2026-06-20

Initial public release.

### Platform
- **Sovereign AI Benchmark (sab-v1.0)** — Indic + Global locales, instruction-following &
  robustness axes, contamination-resistant generated items, per-run confidence intervals.
- **Sovereignty rating** (4 dimensions) + **verifiable certificates**; **Bharat Index**
  leaderboard; **Elo / Bradley–Terry** arena with bootstrap CIs.
- **Atlas Agent Arena** — sandboxed agentic tasks; **bring-your-own-agent** over HTTP.
- Multidimensional metrics: **CLCS**, **CMRS**, paired safety, **Sovereign Utility**.
- **MongoDB** persistence (Atlas) with a zero-config JSON fallback; REST API; MIT; CI.

### SDK (`atlas-eval`, Python + JS)
- `evaluate_agent` / `evaluateAgent` — benchmark your agent in a few lines.
- Code-first evals (Agno-style): **AccuracyEval**, **PerformanceEval**, **ReliabilityEval**
  (+ JS `accuracyEval` / `performanceEval` / `reliabilityEval`).
- Packaged: `pyproject.toml` (PyPI-ready) and `package.json` (npm-ready); friendly errors
  and a `check()` preflight; pure-local primitives need no server.

### Known limitations
- SDK requires a running Atlas instance (self-hosted) — a hosted API is on the roadmap.
- Inner pages still use the legacy dark theme (home/docs are the new light command style).
- Benchmark is v0.1 scale; growth to 1k+ native-reviewed items is a tracked data effort.
