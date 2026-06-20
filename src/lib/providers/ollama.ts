import type { ChatMessage, ChatResponse, GenerationOptions } from "../types";
import { DEFAULTS, Provider, withTimeout } from "./types";
import { errResp } from "./openaiCompatible";

/**
 * Local Ollama adapter (native /api/chat). No key required — runs real model
 * inference on the user's machine. This is the zero-budget path to real results.
 */
export const ollamaProvider: Provider = {
  id: "ollama",
  label: "Ollama (local)",
  isConfigured() {
    // Local-first: enabled by default (assumes Ollama on localhost). Set
    // OLLAMA_DISABLED=1 to turn it off. Reachability is verified at call time;
    // failures degrade gracefully with a clear message.
    return process.env.OLLAMA_DISABLED !== "1";
  },
  async generate(
    providerModel: string,
    messages: ChatMessage[],
    opts?: GenerationOptions
  ): Promise<ChatResponse> {
    const o = { ...DEFAULTS, ...opts };
    const baseUrl = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
    const start = Date.now();
    try {
      const res = await withTimeout(
        fetch(`${baseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: providerModel,
            messages,
            stream: false,
            options: { temperature: o.temperature, num_predict: o.maxTokens },
          }),
        }),
        o.timeoutMs
      );
      const latencyMs = Date.now() - start;
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return errResp(providerModel, "ollama", latencyMs, `HTTP ${res.status}: ${body.slice(0, 200)}`);
      }
      const json = (await res.json()) as { message?: { content?: string } };
      const text = json.message?.content?.trim() ?? "";
      return { text, latencyMs, model: providerModel, provider: "ollama", raw: json };
    } catch (err) {
      return errResp(providerModel, "ollama", Date.now() - start, String(err));
    }
  },
};
