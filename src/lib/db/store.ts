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
import { computeRatings, newRating } from "../elo";
import { DATASET_VERSION } from "../benchmark/dataset";
import {
  AgentRunModel,
  ItemScoreModel,
  RatingModel,
  RunModel,
  VoteModel,
  connectMongo,
  mongoEnabled,
} from "./mongoose";

/**
 * Pluggable persistence. When MONGODB_URI is set, all reads/writes go to MongoDB
 * (via Mongoose). Otherwise a single JSON file is used — zero-config for local dev.
 * Every function is async so the two backends are interchangeable.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "runtime.json");
const modelIds = () => MODELS.map((m) => m.id);

// ----- shared (model registry lives in code, not the DB) -----
export function getModels(): ModelRecord[] {
  return MODELS;
}

// ============================ JSON backend ============================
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

const g = globalThis as unknown as { __bai_db?: DbShape };

function readJson(): DbShape {
  if (g.__bai_db) return g.__bai_db;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as DbShape;
      parsed.models = MODELS;
      if (!parsed.agentRuns) parsed.agentRuns = [];
      g.__bai_db = parsed;
      return parsed;
    }
  } catch (err) {
    console.error("[store] failed to read runtime.json, reseeding:", err);
  }
  const fresh = emptyDb();
  writeJson(fresh);
  return fresh;
}

function writeJson(db: DbShape): void {
  g.__bai_db = db;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DATA_FILE);
  } catch (err) {
    console.error("[store] persist skipped (read-only fs?):", err);
  }
}

// ============================ Public API ============================

export async function getVotes(): Promise<Vote[]> {
  if (mongoEnabled()) {
    await connectMongo();
    const docs = await VoteModel.find().lean();
    return docs.map(toVote);
  }
  return readJson().votes;
}

export async function getRatings(): Promise<Record<string, Rating>> {
  if (mongoEnabled()) {
    await connectMongo();
    const docs = await RatingModel.find().lean();
    const out: Record<string, Rating> = {};
    for (const d of docs) out[d.modelId as string] = toRating(d);
    return out;
  }
  return readJson().ratings;
}

export async function getRuns(): Promise<BenchmarkRun[]> {
  if (mongoEnabled()) {
    await connectMongo();
    const docs = await RunModel.find().lean();
    return docs.map(toRun);
  }
  return readJson().runs;
}

export async function getLatestRun(modelId: string): Promise<BenchmarkRun | null> {
  if (mongoEnabled()) {
    await connectMongo();
    const doc = await RunModel.findOne({ modelId }).sort({ createdAt: -1 }).lean();
    return doc ? toRun(doc) : null;
  }
  const runs = readJson().runs.filter((r) => r.modelId === modelId);
  if (runs.length === 0) return null;
  return runs.reduce((a, b) => (a.createdAt >= b.createdAt ? a : b));
}

export async function getItemScores(modelId?: string): Promise<ItemScore[]> {
  if (mongoEnabled()) {
    await connectMongo();
    const docs = await ItemScoreModel.find(modelId ? { modelId } : {}).lean();
    return docs.map(toItemScore);
  }
  const all = readJson().itemScores;
  return modelId ? all.filter((s) => s.modelId === modelId) : all;
}

export async function addVote(v: Vote): Promise<Rating[]> {
  if (mongoEnabled()) {
    await connectMongo();
    await VoteModel.create(v);
    const votes = (await VoteModel.find().lean()).map(toVote);
    const ratings = computeRatings(votes, modelIds());
    await RatingModel.bulkWrite(
      Object.values(ratings).map((r) => ({
        updateOne: { filter: { modelId: r.modelId }, update: { $set: r }, upsert: true },
      }))
    );
    return [ratings[v.modelA] ?? newRating(v.modelA), ratings[v.modelB] ?? newRating(v.modelB)];
  }
  const db = readJson();
  db.votes.push(v);
  db.ratings = computeRatings(db.votes, modelIds());
  writeJson(db);
  return [db.ratings[v.modelA], db.ratings[v.modelB]];
}

export async function recomputeRatings(): Promise<Record<string, Rating>> {
  if (mongoEnabled()) {
    await connectMongo();
    const votes = (await VoteModel.find().lean()).map(toVote);
    const ratings = computeRatings(votes, modelIds());
    await RatingModel.bulkWrite(
      Object.values(ratings).map((r) => ({
        updateOne: { filter: { modelId: r.modelId }, update: { $set: r }, upsert: true },
      }))
    );
    return ratings;
  }
  const db = readJson();
  db.ratings = computeRatings(db.votes, modelIds());
  writeJson(db);
  return db.ratings;
}

export async function saveBenchmarkRun(run: BenchmarkRun, scores: ItemScore[]): Promise<void> {
  if (mongoEnabled()) {
    await connectMongo();
    await RunModel.create(run);
    if (scores.length) await ItemScoreModel.insertMany(scores);
    return;
  }
  const db = readJson();
  db.runs.push(run);
  db.itemScores.push(...scores);
  writeJson(db);
}

export async function saveAgentRun(run: AgentRun): Promise<void> {
  const slim: AgentRun = { ...run, results: run.results.map((r) => ({ ...r, transcript: [] })) };
  if (mongoEnabled()) {
    await connectMongo();
    await AgentRunModel.create(slim);
    return;
  }
  const db = readJson();
  db.agentRuns.push(slim);
  writeJson(db);
}

export async function getLatestAgentRun(subjectId: string): Promise<AgentRun | null> {
  if (mongoEnabled()) {
    await connectMongo();
    const doc = await AgentRunModel.findOne({ subjectId }).sort({ createdAt: -1 }).lean();
    return doc ? toAgentRun(doc) : null;
  }
  const runs = readJson().agentRuns.filter((r) => r.subjectId === subjectId);
  if (runs.length === 0) return null;
  return runs.reduce((a, b) => (a.createdAt >= b.createdAt ? a : b));
}

export async function getAgentRuns(): Promise<AgentRun[]> {
  if (mongoEnabled()) {
    await connectMongo();
    return (await AgentRunModel.find().lean()).map(toAgentRun);
  }
  return readJson().agentRuns;
}

export async function resetAll(): Promise<void> {
  if (mongoEnabled()) {
    await connectMongo();
    await Promise.all([
      VoteModel.deleteMany({}),
      RatingModel.deleteMany({}),
      RunModel.deleteMany({}),
      ItemScoreModel.deleteMany({}),
      AgentRunModel.deleteMany({}),
    ]);
    return;
  }
  writeJson(emptyDb());
}

export async function hasData(): Promise<boolean> {
  if (mongoEnabled()) {
    await connectMongo();
    return (await VoteModel.estimatedDocumentCount()) > 0 || (await RunModel.estimatedDocumentCount()) > 0;
  }
  const db = readJson();
  return db.votes.length > 0 || db.runs.length > 0;
}

// ----- lean()-doc -> domain mappers (strip _id/__v) -----
function toVote(d: any): Vote {
  return { id: d.id, battleId: d.battleId, modelA: d.modelA, modelB: d.modelB, choice: d.choice, language: d.language, createdAt: d.createdAt };
}
function toRating(d: any): Rating {
  return { modelId: d.modelId, elo: d.elo, games: d.games, wins: d.wins, losses: d.losses, ties: d.ties, ci: d.ci };
}
function toRun(d: any): BenchmarkRun {
  return {
    id: d.id, modelId: d.modelId, overall: d.overall, overallStderr: d.overallStderr,
    categories: d.categories, locales: d.locales, itemCount: d.itemCount,
    dynamicCount: d.dynamicCount, datasetVersion: d.datasetVersion, createdAt: d.createdAt,
  };
}
function toItemScore(d: any): ItemScore {
  return { itemId: d.itemId, modelId: d.modelId, category: d.category, response: d.response, score: d.score, passed: d.passed, detail: d.detail, latencyMs: d.latencyMs };
}
function toAgentRun(d: any): AgentRun {
  return {
    id: d.id, subjectId: d.subjectId, subjectKind: d.subjectKind, agenticScore: d.agenticScore,
    taskCount: d.taskCount, successRate: d.successRate, efficiency: d.efficiency,
    toolValidity: d.toolValidity, safetyPass: d.safetyPass, results: d.results, createdAt: d.createdAt,
  };
}
