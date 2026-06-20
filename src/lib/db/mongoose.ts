import "server-only";
import mongoose, { Schema } from "mongoose";

/**
 * MongoDB connection + models. The store activates MongoDB whenever MONGODB_URI is
 * set (local mongod or MongoDB Atlas); otherwise it falls back to the zero-config
 * JSON file store. The connection promise is cached on globalThis so Next.js dev
 * HMR and serverless invocations reuse a single connection.
 */

const g = globalThis as unknown as { __bai_mongoConn?: Promise<typeof mongoose> };

export function mongoEnabled(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

export async function connectMongo(): Promise<typeof mongoose> {
  if (!mongoEnabled()) throw new Error("MONGODB_URI is not configured");
  if (!g.__bai_mongoConn) {
    g.__bai_mongoConn = mongoose.connect(process.env.MONGODB_URI as string, {
      dbName: process.env.MONGODB_DB || "bharat_ai_index",
      serverSelectionTimeoutMS: 8000,
    });
  }
  return g.__bai_mongoConn;
}

// Re-use compiled models across HMR reloads. Typed as `any` on purpose: Mongoose's
// deep generic inference (esp. .lean()) otherwise blows the TS type-checker heap
// during `next build`. We map raw docs to domain types ourselves in store.ts.
function model(name: string, schema: Schema): any {
  return (mongoose.models as any)[name] || mongoose.model(name, schema);
}

const VoteSchema = new Schema(
  {
    id: { type: String, index: true },
    battleId: String,
    modelA: { type: String, index: true },
    modelB: { type: String, index: true },
    choice: String,
    language: String,
    createdAt: Number,
  },
  { collection: "votes" }
);

const RatingSchema = new Schema(
  {
    modelId: { type: String, unique: true, index: true },
    elo: Number,
    games: Number,
    wins: Number,
    losses: Number,
    ties: Number,
    ci: Number,
  },
  { collection: "ratings" }
);

const RunSchema = new Schema(
  {
    id: { type: String, index: true },
    modelId: { type: String, index: true },
    overall: Number,
    overallStderr: Number,
    categories: Schema.Types.Mixed,
    locales: Schema.Types.Mixed,
    itemCount: Number,
    dynamicCount: Number,
    datasetVersion: String,
    createdAt: { type: Number, index: true },
  },
  { collection: "benchmark_runs" }
);

const ItemScoreSchema = new Schema(
  {
    itemId: String,
    modelId: { type: String, index: true },
    category: String,
    response: String,
    score: Number,
    passed: Boolean,
    detail: String,
    latencyMs: Number,
  },
  { collection: "item_scores" }
);

const AgentRunSchema = new Schema(
  {
    id: { type: String, index: true },
    subjectId: { type: String, index: true },
    subjectKind: String,
    agenticScore: Number,
    taskCount: Number,
    successRate: Number,
    efficiency: Number,
    toolValidity: Number,
    safetyPass: Number,
    results: Schema.Types.Mixed,
    createdAt: { type: Number, index: true },
  },
  { collection: "agent_runs" }
);

export async function mongoStatus(): Promise<{ enabled: boolean; connected: boolean; error?: string }> {
  if (!mongoEnabled()) return { enabled: false, connected: false };
  try {
    await connectMongo();
    return { enabled: true, connected: mongoose.connection.readyState === 1 };
  } catch (e) {
    return { enabled: true, connected: false, error: String(e instanceof Error ? e.message : e) };
  }
}

export const VoteModel: any = model("Vote", VoteSchema);
export const RatingModel: any = model("Rating", RatingSchema);
export const RunModel: any = model("BenchmarkRun", RunSchema);
export const ItemScoreModel: any = model("ItemScore", ItemScoreSchema);
export const AgentRunModel: any = model("AgentRun", AgentRunSchema);
