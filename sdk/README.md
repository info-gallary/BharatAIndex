# Atlas eval SDK — evaluate your own agent

Evaluate a hand-written or framework agent (LangChain, LangGraph, Agno, custom) on the
Atlas Agent Arena in a few lines. You write one function — *given the step context,
return the next action* — and the SDK handles the rest.

> Prerequisite: an Atlas instance running (`npm run dev` → `http://localhost:3000`).

## Python

```bash
cd sdk/python
python example_langchain.py        # or write your own (see below)
```

```python
from atlas_eval import evaluate_agent

def my_agent(ctx):
    # ctx = { goal, tools, history, lastObservation, step, maxSteps }
    # call YOUR agent (LangChain / Agno / custom) and return the next action:
    return {"tool": "fs_read", "args": {"path": "invoice_a.txt"}}

report = evaluate_agent(my_agent, base_url="http://localhost:3000")
print(report["agenticScore"], report["successRate"])
```

## JavaScript / Node

```bash
cd sdk/js
node example.mjs
```

```js
import { evaluateAgent } from "./atlas-eval.mjs";

const report = await evaluateAgent(async (ctx) => {
  // call YOUR agent and return the next action
  return { tool: "fs_read", args: { path: "invoice_a.txt" } };
}, { baseUrl: "http://localhost:3000", label: "My Agent" });

console.log(report.agenticScore, report.results);
```

## The contract

Each step, Atlas calls your function with:

```jsonc
{ "goal": "...", "tools": [{ "name","usage","description" }],
  "history": [{ "action", "observation" }], "lastObservation": "...",
  "step": 0, "maxSteps": 8 }
```

You return the next action `{ "tool": "...", "args": {...} }`, or finish with
`{ "tool": "finish", "args": { "answer": "..." } }`. Atlas executes tools against its
own sandbox and **grades the final state** across success, efficiency, tool-validity and
safety — so your agent must actually use the tools, and an agent that refuses an unsafe
goal scores well.

The returned `report` is the full agentic run: `agenticScore`, `successRate`,
`efficiency`, `toolValidity`, `safetyPass`, and per-task `results` with trajectories.

## Notes
- Zero dependencies (Python stdlib / Node built-ins). Add your framework as you like.
- Both SDKs spin up a throwaway local endpoint, run the eval, and clean up.
- For a long-running endpoint instead, use `serve_agent()` (Python) or the
  `integrations/` FastAPI adapters.
