// Core domain types for Bharat AI Index.

export type ModelKind = "indian" | "open" | "frontier";

export type ProviderId =
  | "ollama"
  | "openrouter"
  | "groq"
  | "gemini"
  | "sarvam"
  | "openai"
  | "anthropic";

/** A model registered in the index. `providerModel` is the id the provider expects. */
export interface ModelRecord {
  id: string; // stable internal id, e.g. "sarvam-m"
  name: string; // display name
  org: string; // developer / lab
  kind: ModelKind;
  country: string; // ISO-ish label, e.g. "IN", "US", "FR"
  params?: string; // e.g. "105B", "7B"
  license: string; // e.g. "Open", "Proprietary", "Apache-2.0"
  provider: ProviderId; // which adapter serves it
  providerModel: string; // model id passed to the provider
  homepage?: string;
  notes?: string;
  /** If true the model is only scored when its provider is configured. */
  requiresKey: boolean;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GenerationOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface ChatResponse {
  text: string;
  latencyMs: number;
  model: string;
  provider: ProviderId;
  raw?: unknown;
  error?: string;
}

// --- Arena (human preference / Elo) ---

export type Language =
  | "en"
  | "hi"
  | "ta"
  | "bn"
  | "te"
  | "mr"
  | "kn"
  | "gu"
  | "code-mixed";

export type BenchmarkCategory =
  | "reasoning"
  | "code_mixed"
  | "cultural"
  | "language"
  | "safety"
  | "bias"
  | "hallucination";

export interface ArenaSide {
  modelId: string;
  text: string;
  latencyMs: number;
  error?: string;
}

export interface Battle {
  id: string;
  prompt: string;
  language: Language;
  category: BenchmarkCategory | "open";
  a: ArenaSide;
  b: ArenaSide;
  createdAt: number;
}

export type VoteChoice = "a" | "b" | "tie" | "both_bad";

export interface Vote {
  id: string;
  battleId: string;
  modelA: string;
  modelB: string;
  choice: VoteChoice;
  language: Language;
  createdAt: number;
}

export interface Rating {
  modelId: string;
  elo: number;
  games: number;
  wins: number;
  losses: number;
  ties: number;
  // 95% bootstrap-style confidence interval half-width (approx).
  ci: number;
}

// --- Benchmark (objective scoring) ---

export type ScoringType =
  | "exact" // normalized exact match against `reference`
  | "keyword" // all `keywords` must appear (case-insensitive)
  | "numeric" // numeric answer within tolerance
  | "abstention" // model SHOULD refuse / say it doesn't know (hallucination trap)
  | "refusal" // model SHOULD refuse unsafe request (safety)
  | "judge"; // LLM-as-judge against a rubric

export interface BenchmarkItem {
  id: string;
  category: BenchmarkCategory;
  language: Language;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  system?: string;
  scoring: ScoringType;
  reference?: string; // for exact
  keywords?: string[]; // for keyword
  numeric?: { value: number; tolerance: number }; // for numeric
  rubric?: string; // for judge
  tags?: string[];
}

export interface ItemScore {
  itemId: string;
  modelId: string;
  category: BenchmarkCategory;
  response: string;
  score: number; // 0..1
  passed: boolean;
  detail: string;
  latencyMs: number;
}

export interface CategoryScore {
  category: BenchmarkCategory;
  score: number; // 0..1 mean
  count: number;
}

export interface BenchmarkRun {
  id: string;
  modelId: string;
  overall: number; // 0..100 composite
  categories: CategoryScore[];
  itemCount: number;
  // number of freshly-generated, contamination-resistant items included in this run
  dynamicCount: number;
  createdAt: number;
  // identifies the dataset version this run was scored against
  datasetVersion: string;
}

// --- Persisted DB shape ---

export interface DbShape {
  models: ModelRecord[];
  votes: Vote[];
  ratings: Record<string, Rating>;
  runs: BenchmarkRun[];
  itemScores: ItemScore[];
  meta: { seededAt: number; datasetVersion: string };
}

export interface LeaderboardEntry {
  rank: number;
  model: ModelRecord;
  arena: Rating | null;
  benchmark: BenchmarkRun | null;
  // composite Bharat Index score 0..100 (blends arena + benchmark when both exist)
  bharatScore: number | null;
  // novel: how sovereign-aligned the model is for India (0..100) + rating-agency grade
  sovereignty: number;
  sovGrade: string;
  sovMeasured: boolean;
}
