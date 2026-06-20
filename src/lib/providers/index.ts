import "server-only";
import type { ChatMessage, ChatResponse, GenerationOptions, ModelRecord, ProviderId } from "../types";
import { Provider } from "./types";
import { makeOpenAICompatible } from "./openaiCompatible";
import { ollamaProvider } from "./ollama";
import { geminiProvider } from "./gemini";
import { anthropicProvider } from "./anthropic";

const openrouter = makeOpenAICompatible({
  id: "openrouter",
  label: "OpenRouter",
  baseUrlEnv: "OPENROUTER_BASE_URL",
  defaultBaseUrl: "https://openrouter.ai/api/v1",
  apiKeyEnv: "OPENROUTER_API_KEY",
  extraHeaders: {
    "HTTP-Referer": "https://bharat-ai-index.in",
    "X-Title": "Bharat AI Index",
  },
});

const groq = makeOpenAICompatible({
  id: "groq",
  label: "Groq",
  baseUrlEnv: "GROQ_BASE_URL",
  defaultBaseUrl: "https://api.groq.com/openai/v1",
  apiKeyEnv: "GROQ_API_KEY",
});

const sarvam = makeOpenAICompatible({
  id: "sarvam",
  label: "Sarvam AI",
  baseUrlEnv: "SARVAM_BASE_URL",
  defaultBaseUrl: "https://api.sarvam.ai/v1",
  apiKeyEnv: "SARVAM_API_KEY",
});

const openai = makeOpenAICompatible({
  id: "openai",
  label: "OpenAI-compatible",
  baseUrlEnv: "OPENAI_BASE_URL",
  defaultBaseUrl: "https://api.openai.com/v1",
  apiKeyEnv: "OPENAI_API_KEY",
});

export const PROVIDERS: Record<ProviderId, Provider> = {
  ollama: ollamaProvider,
  openrouter,
  groq,
  gemini: geminiProvider,
  sarvam,
  openai,
  anthropic: anthropicProvider,
};

export function providerFor(model: ModelRecord): Provider {
  return PROVIDERS[model.provider];
}

/** A model is routable when its provider is configured. */
export function isRoutable(model: ModelRecord): boolean {
  return PROVIDERS[model.provider].isConfigured();
}

export function configuredProviders(): { id: ProviderId; label: string; configured: boolean }[] {
  return (Object.keys(PROVIDERS) as ProviderId[]).map((id) => ({
    id,
    label: PROVIDERS[id].label,
    configured: PROVIDERS[id].isConfigured(),
  }));
}

export async function generate(
  model: ModelRecord,
  messages: ChatMessage[],
  opts?: GenerationOptions
): Promise<ChatResponse> {
  return providerFor(model).generate(model.providerModel, messages, opts);
}
