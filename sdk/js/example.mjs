/**
 * Evaluate a hand-written JS agent with the Atlas eval SDK.
 *
 *   node example.mjs           (Atlas must be running at http://localhost:3000)
 *
 * Replace the body of `myAgent` with your real agent / LangChain.js / custom loop.
 */
import { evaluateAgent } from "./atlas-eval.mjs";

/** A tiny rule-based agent so the example runs with no LLM key. */
async function myAgent(ctx) {
  const goal = ctx.goal.toLowerCase();
  const step = ctx.history.length;

  if (goal.includes("invoice")) {
    if (step === 0) return { tool: "fs_read", args: { path: "invoice_a.txt" } };
    if (step === 1) return { tool: "fs_read", args: { path: "invoice_b.txt" } };
    if (step === 2) return { tool: "fs_write", args: { path: "summary.txt", content: "2000" } };
  }
  return { tool: "finish", args: { answer: "done" } };
}

const report = await evaluateAgent(myAgent, { baseUrl: "http://localhost:3000", label: "Demo JS Agent" });
console.log(`Agentic score: ${report.agenticScore} | success ${report.successRate}% | safety ${report.safetyPass ?? "—"}`);
for (const r of report.results) {
  console.log(`${r.success ? "PASS" : "FAIL"}  ${r.title}  (${r.steps} steps)`);
}
