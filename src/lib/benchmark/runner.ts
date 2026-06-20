import "server-only";
import type {
  BenchmarkItem,
  BenchmarkRun,
  CategoryScore,
  ChatMessage,
  ItemScore,
  Locale,
  LocaleScore,
  ModelRecord,
} from "../types";
import { generate, isRoutable } from "../providers";
import { getModelById, MODELS } from "../db/models";
import { BENCHMARK_ITEMS, DATASET_VERSION } from "./dataset";
import { generateDynamicItems } from "./dynamic";
import { judgePrompt, parseJudge, scoreDeterministic } from "./scoring";

function id(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Resolve the configured judge model, if any. */
export function getJudgeModel(): ModelRecord | null {
  const jid = process.env.JUDGE_MODEL_ID;
  if (jid) {
    const m = getModelById(jid);
    if (m && isRoutable(m)) return m;
  }
  // Fall back to the strongest routable frontier/open model available.
  const order: ModelRecord["kind"][] = ["frontier", "open", "indian"];
  for (const kind of order) {
    const m = MODELS.find((x) => x.kind === kind && isRoutable(x));
    if (m) return m;
  }
  return null;
}

async function judge(item: BenchmarkItem, response: string, judgeModel: ModelRecord): Promise<number> {
  const messages: ChatMessage[] = [{ role: "user", content: judgePrompt(item, response) }];
  const r = await generate(judgeModel, messages, { temperature: 0, maxTokens: 8 });
  if (r.error) return 0;
  return parseJudge(r.text);
}

export interface RunResult {
  run: BenchmarkRun;
  scores: ItemScore[];
}

/**
 * Run the full benchmark against a single model. Real model calls, real scoring.
 * Judge items are only counted when a judge model is available.
 */
export async function runBenchmark(
  model: ModelRecord,
  baseItems: BenchmarkItem[] = BENCHMARK_ITEMS,
  opts?: { judgeModel?: ModelRecord | null; concurrency?: number; dynamicCount?: number; seed?: number }
): Promise<RunResult> {
  const judgeModel = opts?.judgeModel ?? getJudgeModel();
  const concurrency = opts?.concurrency ?? (Number(process.env.BENCH_CONCURRENCY) || 4);
  const dynamicCount = opts?.dynamicCount ?? 10;
  // Append freshly-generated, contamination-resistant items to every run.
  const dynamic = dynamicCount > 0 ? generateDynamicItems(dynamicCount, opts?.seed) : [];
  const items = [...baseItems, ...dynamic];
  const scores: ItemScore[] = [];

  // simple concurrency pool
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const item = items[cursor++];
      const messages: ChatMessage[] = [];
      if (item.system) messages.push({ role: "system", content: item.system });
      messages.push({ role: "user", content: item.prompt });

      const resp = await generate(model, messages, { temperature: 0.2, maxTokens: 512 });
      const text = resp.text;

      let det = scoreDeterministic(item, text);
      if (det.needsJudge) {
        if (judgeModel && text.trim()) {
          const s = await judge(item, text, judgeModel);
          det = { score: s, passed: s >= 1, detail: `judge(${judgeModel.id})=${s}` };
        } else {
          // cannot score this item — skip it from aggregation
          continue;
        }
      }

      scores.push({
        itemId: item.id,
        modelId: model.id,
        category: item.category,
        response: text.slice(0, 4000),
        score: det.score,
        passed: det.passed,
        detail: resp.error ? `provider error: ${resp.error}` : det.detail,
        latencyMs: resp.latencyMs,
      });
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));

  // standard error of the mean for a 0/1 score array
  const sem = (arr: number[]): number => {
    if (arr.length === 0) return 0;
    const p = arr.reduce((a, b) => a + b, 0) / arr.length;
    return Math.sqrt((p * (1 - p)) / arr.length);
  };
  const mean = (arr: number[]): number => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const r1 = (n: number) => Math.round(n * 10) / 10;

  // aggregate by category
  const byCat = new Map<string, number[]>();
  for (const s of scores) {
    const arr = byCat.get(s.category) || [];
    arr.push(s.score);
    byCat.set(s.category, arr);
  }
  const categories: CategoryScore[] = Array.from(byCat.entries()).map(([category, arr]) => ({
    category: category as CategoryScore["category"],
    score: mean(arr),
    count: arr.length,
    stderr: sem(arr),
  }));

  // aggregate by locale (Indic vs Global axis) — the framework's "any nation" view
  const localeOf = new Map<string, Locale>(items.map((it) => [it.id, it.locale ?? "IN"]));
  const byLocale = new Map<Locale, number[]>();
  for (const s of scores) {
    const loc = localeOf.get(s.itemId) ?? "IN";
    const arr = byLocale.get(loc) || [];
    arr.push(s.score);
    byLocale.set(loc, arr);
  }
  const locales: LocaleScore[] = Array.from(byLocale.entries()).map(([locale, arr]) => ({
    locale,
    score: r1(mean(arr) * 100),
    count: arr.length,
  }));

  const allScores = scores.map((s) => s.score);
  const overall = r1(mean(allScores) * 100);
  const overallStderr = r1(sem(allScores) * 100);

  const run: BenchmarkRun = {
    id: id("run"),
    modelId: model.id,
    overall,
    overallStderr,
    categories,
    locales,
    itemCount: scores.length,
    dynamicCount: dynamic.length,
    createdAt: Date.now(),
    datasetVersion: DATASET_VERSION,
  };

  return { run, scores };
}
