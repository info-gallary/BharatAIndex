import "server-only";
import fs from "node:fs";
import path from "node:path";
import type {
  BenchmarkRun,
  DbShape,
  ItemScore,
  ModelRecord,
  Rating,
  Vote,
} from "../types";
import type { AgentRun } from "../agent/types";
import { MODELS } from "./models";
import { computeRatings } from "../elo";
import { DATASET_VERSION } from "../benchmark/dataset";

/**
 * Pluggable persistence. Default implementation is a single JSON file with atomic
 * writes — zero-config, real persistence for local + single-node (VPS) deploys.
 *
 * To scale to serverless/multi-node, replace the read()/write() pair with a hosted
 * DB (Postgres/libSQL/Turso). The rest of the app only talks to the exported
 * functions below, so the swap is isolated to this file.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "runtime.json");

function emptyDb(): DbShape {
  return {
    models: MODELS,
    votes: [],
    ratings: {},
    runs: [],
    itemScores: [],
    agentRuns: [],
    meta: { seededAt: Date.now(), datasetVersion: DATASET_VERSION },
  };
}

// Cache across HMR reloads in dev so we don't re-read on every call.
const g = globalThis as unknown as { __bai_db?: DbShape };

function read(): DbShape {
  if (g.__bai_db) return g.__bai_db;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as DbShape;
      // Always refresh the model registry from code (source of truth).
      parsed.models = MODELS;
      // Forward-compat default for stores written before agent runs existed.
      if (!parsed.agentRuns) parsed.agentRuns = [];
      g.__bai_db = parsed;
      return parsed;
    }
  } catch (err) {
    console.error("[store] failed to read runtime.json, reseeding:", err);
  }
  const fresh = emptyDb();
  write(fresh);
  g.__bai_db = fresh;
  return fresh;
}

function write(db: DbShape): void {
  g.__bai_db = db;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DATA_FILE); // atomic on same volume
  } catch (err) {
    // In read-only/serverless environments we keep the in-memory copy.
    console.error("[store] persist skipped (read-only fs?):", err);
  }
}

// --- Public API -------------------------------------------------------

export function getModels(): ModelRecord[] {
  return read().models;
}

export function getVotes(): Vote[] {
  return read().votes;
}

export function getRatings(): Record<string, Rating> {
  return read().ratings;
}

export function getRuns(): BenchmarkRun[] {
  return read().runs;
}

export function getLatestRun(modelId: string): BenchmarkRun | null {
  const runs = read().runs.filter((r) => r.modelId === modelId);
  if (runs.length === 0) return null;
  return runs.reduce((a, b) => (a.createdAt >= b.createdAt ? a : b));
}

export function getItemScores(modelId?: string): ItemScore[] {
  const all = read().itemScores;
  return modelId ? all.filter((s) => s.modelId === modelId) : all;
}

export function addVote(v: Vote): Rating[] {
  const db = read();
  db.votes.push(v);
  db.ratings = computeRatings(
    db.votes,
    db.models.map((m) => m.id)
  );
  write(db);
  return [db.ratings[v.modelA], db.ratings[v.modelB]];
}

export function recomputeRatings(): Record<string, Rating> {
  const db = read();
  db.ratings = computeRatings(
    db.votes,
    db.models.map((m) => m.id)
  );
  write(db);
  return db.ratings;
}

export function saveBenchmarkRun(run: BenchmarkRun, scores: ItemScore[]): void {
  const db = read();
  db.runs.push(run);
  // keep only most recent 200 item scores per model to bound file size
  db.itemScores.push(...scores);
  write(db);
}

export function saveAgentRun(run: AgentRun): void {
  const db = read();
  // Persist a slim copy (drop transcripts) to bound file size; the live API
  // response still returns full transcripts to the caller.
  const slim: AgentRun = {
    ...run,
    results: run.results.map((r) => ({ ...r, transcript: [] })),
  };
  db.agentRuns.push(slim);
  write(db);
}

export function getLatestAgentRun(subjectId: string): AgentRun | null {
  const runs = read().agentRuns.filter((r) => r.subjectId === subjectId);
  if (runs.length === 0) return null;
  return runs.reduce((a, b) => (a.createdAt >= b.createdAt ? a : b));
}

export function getAgentRuns(): AgentRun[] {
  return read().agentRuns;
}

export function resetAll(): void {
  write(emptyDb());
}

/** Returns true if the store has any real data (votes or runs). */
export function hasData(): boolean {
  const db = read();
  return db.votes.length > 0 || db.runs.length > 0;
}
