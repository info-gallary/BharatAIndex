import type { ModelRecord } from "../types";

/**
 * The model registry. Each entry maps a stable internal id to a concrete provider
 * + provider-model-id. A model participates in live evaluation only when its
 * provider is configured (see src/lib/providers). Local Ollama models need no key.
 *
 * This list is curated to make the Index meaningful on day one: Indian sovereign
 * models, the open models that actually run for free, and frontier calibration
 * points. Add/adjust freely — it is pure configuration.
 */
export const MODELS: ModelRecord[] = [
  // --- Indian sovereign / Indic-first ---
  {
    id: "sarvam-m",
    name: "Sarvam-M",
    org: "Sarvam AI",
    kind: "indian",
    country: "IN",
    params: "24B",
    license: "Open (research)",
    provider: "sarvam",
    providerModel: "sarvam-m",
    homepage: "https://www.sarvam.ai",
    notes: "Indic-first instruction model from India's first AI unicorn.",
    requiresKey: true,
  },
  {
    id: "krutrim-2",
    name: "Krutrim-2",
    org: "Ola Krutrim",
    kind: "indian",
    country: "IN",
    params: "12B",
    license: "Proprietary",
    provider: "openai",
    providerModel: "Krutrim-spectre-v2",
    homepage: "https://www.olakrutrim.com",
    notes: "Multilingual Indian model; served via OpenAI-compatible endpoint.",
    requiresKey: true,
  },
  {
    id: "param-1",
    name: "BharatGen Param-1",
    org: "BharatGen (IIT-Bombay consortium)",
    kind: "indian",
    country: "IN",
    params: "2.9B",
    license: "Open",
    provider: "ollama",
    providerModel: "param-1",
    homepage: "https://bharatgen.tech",
    notes: "Government-backed indigenous foundational model (largest IndiaAI grant).",
    requiresKey: false,
  },

  // --- Open models that run free locally (Ollama) or on free tiers ---
  {
    id: "llama-3.1-8b",
    name: "Llama 3.1 8B",
    org: "Meta",
    kind: "open",
    country: "US",
    params: "8B",
    license: "Llama 3 Community",
    provider: "ollama",
    providerModel: "llama3.1",
    requiresKey: false,
  },
  {
    id: "gemma2-2b",
    name: "Gemma 2 2B",
    org: "Google",
    kind: "open",
    country: "US",
    params: "2B",
    license: "Gemma",
    provider: "ollama",
    providerModel: "gemma2:2b",
    requiresKey: false,
  },
  {
    id: "qwen3-8b",
    name: "Qwen3 8B",
    org: "Alibaba",
    kind: "open",
    country: "CN",
    params: "8B",
    license: "Apache-2.0",
    provider: "ollama",
    providerModel: "qwen3:8b",
    requiresKey: false,
  },
  {
    id: "llama3.2-3b",
    name: "Llama 3.2 3B",
    org: "Meta",
    kind: "open",
    country: "US",
    params: "3B",
    license: "Llama 3 Community",
    provider: "ollama",
    providerModel: "llama3.2:3b",
    requiresKey: false,
  },
  {
    id: "openhermes-7b",
    name: "OpenHermes 7B",
    org: "Nous Research / Teknium",
    kind: "open",
    country: "US",
    params: "7B",
    license: "Apache-2.0",
    provider: "ollama",
    providerModel: "openhermes",
    requiresKey: false,
  },

  // --- Hosted free-tier / frontier calibration ---
  {
    id: "llama-3.3-70b",
    name: "Llama 3.3 70B",
    org: "Meta (via Groq)",
    kind: "open",
    country: "US",
    params: "70B",
    license: "Llama 3 Community",
    provider: "groq",
    providerModel: "llama-3.3-70b-versatile",
    requiresKey: true,
  },
  {
    id: "gemini-1.5-flash",
    name: "Gemini 1.5 Flash",
    org: "Google",
    kind: "frontier",
    country: "US",
    license: "Proprietary",
    provider: "gemini",
    providerModel: "gemini-1.5-flash",
    requiresKey: true,
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o mini",
    org: "OpenAI",
    kind: "frontier",
    country: "US",
    license: "Proprietary",
    provider: "openai",
    providerModel: "gpt-4o-mini",
    requiresKey: true,
  },
  {
    id: "claude-haiku",
    name: "Claude Haiku",
    org: "Anthropic",
    kind: "frontier",
    country: "US",
    license: "Proprietary",
    provider: "anthropic",
    providerModel: "claude-haiku-4-5-20251001",
    requiresKey: true,
  },
];

export function getModelById(id: string): ModelRecord | undefined {
  return MODELS.find((m) => m.id === id);
}
