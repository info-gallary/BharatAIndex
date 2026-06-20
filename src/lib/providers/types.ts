import type { ChatMessage, ChatResponse, GenerationOptions, ProviderId } from "../types";

export interface Provider {
  id: ProviderId;
  /** True when the necessary credentials/endpoint are configured. */
  isConfigured(): boolean;
  /** Human label for UI/status. */
  label: string;
  generate(
    providerModel: string,
    messages: ChatMessage[],
    opts?: GenerationOptions
  ): Promise<ChatResponse>;
}

export const DEFAULTS: Required<GenerationOptions> = {
  temperature: 0.7,
  maxTokens: 768,
  // Local models (Ollama) can be slow to cold-start; allow overriding via env.
  timeoutMs: Number(process.env.GEN_TIMEOUT_MS) || 60_000,
};

export async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([p, timeout]);
  } finally {
    clearTimeout(timer!);
  }
}
