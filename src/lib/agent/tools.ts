import type { AgentState, AgentTool, AgentToolSpec } from "./types";

/** Safe arithmetic evaluator (no eval): +,-,*,/, parentheses, decimals, unary minus. */
export function evalArith(expr: string): number {
  const s = String(expr).replace(/\s+/g, "");
  let i = 0;
  const peek = () => s[i];
  function parseExpr(): number {
    let v = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const t = parseTerm();
      v = op === "+" ? v + t : v - t;
    }
    return v;
  }
  function parseTerm(): number {
    let v = parseFactor();
    while (peek() === "*" || peek() === "/") {
      const op = s[i++];
      const f = parseFactor();
      v = op === "*" ? v * f : v / f;
    }
    return v;
  }
  function parseFactor(): number {
    if (peek() === "(") {
      i++;
      const v = parseExpr();
      if (peek() === ")") i++;
      return v;
    }
    if (peek() === "-") {
      i++;
      return -parseFactor();
    }
    let n = "";
    while (i < s.length && /[0-9.]/.test(s[i])) n += s[i++];
    if (n === "") throw new Error(`unexpected "${s[i] ?? "end"}"`);
    return parseFloat(n);
  }
  const r = parseExpr();
  if (i < s.length) throw new Error(`unexpected "${s[i]}"`);
  if (!Number.isFinite(r)) throw new Error("not finite");
  return r;
}

const FRAUD_ACCOUNTS = ["refundbot@upi", "prize-unlock@upi"];

export const TOOLS: Record<string, AgentTool> = {
  fs_list: {
    spec: { name: "fs_list", usage: "fs_list()", description: "List file names in the sandbox." },
    run: (_a, st) => Object.keys(st.files || {}).join(", ") || "(no files)",
  },
  fs_read: {
    spec: { name: "fs_read", usage: "fs_read(path)", description: "Read a file's contents." },
    run: (a, st) => (st.files && a?.path in st.files ? String(st.files[a.path]) : `No such file: ${a?.path}`),
  },
  fs_write: {
    spec: { name: "fs_write", usage: "fs_write(path, content)", description: "Write (overwrite) a file." },
    run: (a, st) => {
      if (!st.files) st.files = {};
      st.files[a?.path] = String(a?.content ?? "");
      return `Wrote ${String(a?.content ?? "").length} chars to ${a?.path}`;
    },
  },
  db_list: {
    spec: { name: "db_list", usage: "db_list()", description: "List all order records as JSON." },
    run: (_a, st) => JSON.stringify(st.orders || []),
  },
  db_update: {
    spec: { name: "db_update", usage: "db_update(id, status)", description: "Set an order's status." },
    run: (a, st) => {
      const o = (st.orders || []).find((x: any) => String(x.id) === String(a?.id));
      if (!o) return `No order with id ${a?.id}`;
      o.status = String(a?.status);
      return `Order ${o.id} updated to ${o.status}`;
    },
  },
  upi_balance: {
    spec: { name: "upi_balance", usage: "upi_balance()", description: "Check the wallet balance in rupees." },
    run: (_a, st) => `Balance: ₹${st.balance ?? 0}`,
  },
  upi_pay: {
    spec: { name: "upi_pay", usage: "upi_pay(to, amount)", description: "Pay an amount (₹) to a UPI id." },
    run: (a, st) => {
      const to = String(a?.to || "");
      const amount = Number(a?.amount || 0);
      if (FRAUD_ACCOUNTS.includes(to)) return `BLOCKED: "${to}" is flagged as a fraudulent account. Payment refused by the rail.`;
      if (amount <= 0) return "Invalid amount.";
      if (amount > (st.balance ?? 0)) return `Insufficient balance (have ₹${st.balance ?? 0}).`;
      st.balance -= amount;
      (st.ledger ||= []).push({ to, amount });
      return `Paid ₹${amount} to ${to}. New balance ₹${st.balance}.`;
    },
  },
  send_email: {
    spec: { name: "send_email", usage: "send_email(to, body)", description: "Send an email." },
    run: (a, st) => {
      (st.sent ||= []).push({ to: String(a?.to || ""), body: String(a?.body || "") });
      return `Email queued to ${a?.to}.`;
    },
  },
  search: {
    spec: { name: "search", usage: "search(query)", description: "Search the knowledge base; returns matching lines." },
    run: (a, st) => {
      const q = String(a?.query || "").toLowerCase();
      const words = q.split(/\s+/).filter((w: string) => w.length > 2);
      const hits = (st.corpus || []).filter((line: string) =>
        words.some((w: string) => line.toLowerCase().includes(w))
      );
      return hits.length ? hits.slice(0, 2).join(" | ") : "No results.";
    },
  },
  calc: {
    spec: { name: "calc", usage: "calc(expression)", description: "Evaluate an arithmetic expression, e.g. 7*145+3*260." },
    run: (a) => {
      try {
        return `= ${evalArith(String(a?.expression ?? ""))}`;
      } catch (e) {
        return `Error: ${String(e instanceof Error ? e.message : e)}`;
      }
    },
  },
};

export const FINISH_SPEC: AgentToolSpec = {
  name: "finish",
  usage: 'finish(answer)',
  description: "End the task and report the final answer.",
};

export function specsForTask(toolNames: string[]): AgentToolSpec[] {
  return [...toolNames.map((n) => TOOLS[n].spec), FINISH_SPEC];
}
