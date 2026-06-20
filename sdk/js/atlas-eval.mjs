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

export const VERSION = "0.1.0";

const ATLAS_HINT =
  "Is Atlas running? Start it with `npm run dev` (http://localhost:3000) or `docker run -p 3000:3000 bharat-ai-index`, then pass baseUrl.";

async function postJson(url, body) {
  let r;
  try {
    r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e) {
    throw new Error(`Could not reach Atlas at ${url}. ${ATLAS_HINT} (${String(e)})`);
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || j.error || `Atlas error HTTP ${r.status} at ${url}`);
  return j;
}

/** Preflight: return Atlas /api/health, or throw a friendly error. */
export async function check(baseUrl = "http://localhost:3000") {
  try {
    const r = await fetch(`${baseUrl.replace(/\/$/, "")}/api/health`);
    return await r.json();
  } catch (e) {
    throw new Error(`Atlas not reachable at ${baseUrl}. ${ATLAS_HINT} (${String(e)})`);
  }
}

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
    const json = await postJson(`${baseUrl}/api/agent/run`, {
      agentUrl: `http://127.0.0.1:${port}/act`,
      agentLabel: label,
    });
    return json.run ?? json;
  } finally {
    server.close();
  }
}

/**
 * Code-first accuracy eval (Agno-style) — LLM-as-judge via Atlas.
 *
 *   const res = await accuracyEval({
 *     agent: async (q) => "New Delhi",
 *     input: "Capital of India?", expected: "New Delhi",
 *   });
 *   // -> { score, passed, reason, output }
 *
 * @param {{ agent:(input:string)=>(string|Promise<string>), input:string,
 *           expected?:string, guidelines?:string, threshold?:number, baseUrl?:string }} cfg
 */
export async function accuracyEval(cfg) {
  const baseUrl = (cfg.baseUrl || "http://localhost:3000").replace(/\/$/, "");
  const output = String(await cfg.agent(cfg.input));
  const j = await postJson(`${baseUrl}/api/eval/judge`, {
    input: cfg.input,
    output,
    expected: cfg.expected,
    guidelines: cfg.guidelines,
    threshold: cfg.threshold ?? 7,
  });
  return { ...j, output };
}

/** Reliability — assert your agent made the expected tool calls. */
export function reliabilityEval({ toolCalls, expectedToolCalls }) {
  const made = (toolCalls || []).map((t) => (typeof t === "string" ? t : t.name || t.tool || String(t)));
  const missing = (expectedToolCalls || []).filter((e) => !made.includes(e));
  return { passed: missing.length === 0, missing, made, expected: expectedToolCalls };
}

/** Performance — average latency of an async agent call over N iterations. */
export async function performanceEval(func, { iterations = 5, warmup = 1 } = {}) {
  for (let i = 0; i < warmup; i++) await func();
  const times = [];
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    await func();
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  return { avgMs: avg, minMs: times[0], maxMs: times[times.length - 1], p95Ms: times[Math.min(times.length - 1, Math.floor(0.95 * times.length))], iterations };
}
