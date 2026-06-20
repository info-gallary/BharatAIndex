/**
 * Atlas eval SDK (JavaScript / Node) — evaluate YOUR agentic system in a few lines.
 *
 * Write your agent as one function: given the step context, return the next action.
 * `evaluateAgent` exposes it on a local endpoint, asks a running Atlas instance to
 * benchmark it on the Agent Arena, and resolves with the full scorecard.
 *
 *   import { evaluateAgent } from "./atlas-eval.mjs";
 *
 *   const report = await evaluateAgent(async (ctx) => {
 *     // ctx = { goal, tools, history, lastObservation, step, maxSteps }
 *     return { tool: "fs_read", args: { path: "invoice_a.txt" } };
 *   }, { baseUrl: "http://localhost:3000", label: "My Agent" });
 *
 *   console.log(report.agenticScore, report.successRate);
 *
 * Node 18+ (built-in fetch). Zero dependencies.
 */
import http from "node:http";

/**
 * @param {(ctx: object) => (object | Promise<object>)} decide  returns the next action
 * @param {{ baseUrl?: string, label?: string }} [opts]
 * @returns {Promise<object>} the agentic run (agenticScore, successRate, results, …)
 */
export async function evaluateAgent(decide, opts = {}) {
  const baseUrl = (opts.baseUrl || "http://localhost:3000").replace(/\/$/, "");
  const label = opts.label || "JS Agent";

  const server = http.createServer(async (req, res) => {
    if (req.method !== "POST") {
      res.statusCode = 404;
      return res.end();
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    let action;
    try {
      action = await decide(JSON.parse(body || "{}"));
    } catch (e) {
      action = { tool: "finish", args: { answer: `agent error: ${String(e)}` } };
    }
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ action }));
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    const r = await fetch(`${baseUrl}/api/agent/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentUrl: `http://127.0.0.1:${port}/act`, agentLabel: label }),
    });
    const json = await r.json();
    if (!r.ok) throw new Error(json.message || json.error || `HTTP ${r.status}`);
    return json.run ?? json;
  } finally {
    server.close();
  }
}
