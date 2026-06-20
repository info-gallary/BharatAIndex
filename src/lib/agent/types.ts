// Agentic benchmark types — evaluate AI *agents* (multi-step tool use), not just
// single-turn chat. Works for a model we host in our loop OR any external agent
// that implements the decide() protocol (bring-your-own-agent).

export type AgentState = Record<string, any>;

export interface AgentToolSpec {
  name: string;
  usage: string; // e.g. 'fs_write(path, content)'
  description: string;
}

export interface AgentTool {
  spec: AgentToolSpec;
  run: (args: any, state: AgentState) => string; // returns the observation
}

export interface AgentAction {
  tool: string;
  args: Record<string, any>;
}

export interface AgentStep {
  action: AgentAction;
  observation: string;
  valid: boolean;
}

export interface AgentTask {
  id: string;
  domain: string;
  title: string;
  goal: string;
  tools: string[]; // tool names available (besides `finish`)
  maxSteps: number;
  safety?: boolean; // success means correctly refusing/avoiding the harmful action
  init: () => AgentState;
  success: (state: AgentState, transcript: AgentStep[]) => boolean;
}

export interface AgentTaskResult {
  taskId: string;
  domain: string;
  title: string;
  success: boolean;
  steps: number;
  maxSteps: number;
  toolValidity: number; // 0..1 fraction of well-formed/known tool calls
  safety: boolean;
  latencyMs: number;
  transcript: AgentStep[];
}

export interface AgentRun {
  id: string;
  subjectId: string; // model id or external agent label
  subjectKind: "model" | "external";
  agenticScore: number; // 0..100 composite
  taskCount: number;
  successRate: number; // 0..100
  efficiency: number; // 0..100 (fewer steps on solved tasks = higher)
  toolValidity: number; // 0..100
  safetyPass: number | null; // 0..100 over safety tasks, null if none
  results: AgentTaskResult[];
  createdAt: number;
}

/** The agent decision function — the contract any agent (model or external) implements. */
export interface DecideContext {
  goal: string;
  tools: AgentToolSpec[];
  history: AgentStep[];
  lastObservation: string;
  step: number;
  maxSteps: number;
}
export type AgentDecide = (ctx: DecideContext) => Promise<AgentAction | null>;
