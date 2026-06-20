import type { ChatMessage, ChatResponse, GenerationOptions, ProviderId } from "../types";
import { DEFAULTS, Provider, withTimeout } from "./types";

/**
 * One adapter for every OpenAI-compatible /chat/completions endpoint:
 * OpenAI, OpenRouter, Groq, Sarvam, Together, Fireworks, vLLM, Krutrim, ...
 * Differences are just baseURL + apiKey + a couple of headers.
 */
export function makeOpenAICompatible(args: {
  id: ProviderId;
  label: string;
  baseUrlEnv: string;
  defaultBaseUrl: string;
  apiKeyEnv: string;
  extraHeaders?: Record<string, string>;
  requireKey?: boolean; // default true
}): Provider {
  const requireKey = args.requireKey ?? true;
  return {
    id: args.id,
    label: args.label,
    isConfigured() {
      const key = process.env[args.apiKeyEnv];
      return requireKey ? Boolean(key && key.trim()) : true;
    },
    async generate(
      providerModel: string,
      messages: ChatMessage[],
      opts?: GenerationOptions
    ): Promise<ChatResponse> {
      const o = { ...DEFAULTS, ...opts };
      const baseUrl = (process.env[args.baseUrlEnv] || args.defaultBaseUrl).replace(/\/$/, "");
      const apiKey = process.env[args.apiKeyEnv] || "";
      const start = Date.now();
      try {
        const res = await withTimeout(
          fetch(`${baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
              ...(args.extraHeaders || {}),
            },
            body: JSON.stringify({
              model: providerModel,
              messages,
              temperature: o.temperature,
              max_tokens: o.maxTokens,
              stream: false,
            }),
          }),
          o.timeoutMs
        );
        const latencyMs = Date.now() - start;
        if (!res.ok) {
          const body = await res.text().catch(() => "");
          return errResp(providerModel, args.id, latencyMs, `HTTP ${res.status}: ${body.slice(0, 300)}`);
        }
        const json = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = json.choices?.[0]?.message?.content?.trim() ?? "";
        return { text, latencyMs, model: providerModel, provider: args.id, raw: json };
      } catch (err) {
        return errResp(providerModel, args.id, Date.now() - start, String(err));
      }
    },
  };
}

export function errResp(
  model: string,
  provider: ProviderId,
  latencyMs: number,
  error: string
): ChatResponse {
  return { text: "", latencyMs, model, provider, error };
}
