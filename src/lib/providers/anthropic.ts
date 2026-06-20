import type { ChatMessage, ChatResponse, GenerationOptions } from "../types";
import { DEFAULTS, Provider, withTimeout } from "./types";
import { errResp } from "./openaiCompatible";

/** Anthropic Messages API adapter — frontier calibration point. */
export const anthropicProvider: Provider = {
  id: "anthropic",
  label: "Anthropic",
  isConfigured() {
    return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  },
  async generate(
    providerModel: string,
    messages: ChatMessage[],
    opts?: GenerationOptions
  ): Promise<ChatResponse> {
    const o = { ...DEFAULTS, ...opts };
    const key = process.env.ANTHROPIC_API_KEY || "";
    const start = Date.now();
    const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    const msgs = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));
    try {
      const res = await withTimeout(
        fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: providerModel,
            max_tokens: o.maxTokens,
            temperature: o.temperature,
            ...(system ? { system } : {}),
            messages: msgs,
          }),
        }),
        o.timeoutMs
      );
      const latencyMs = Date.now() - start;
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return errResp(providerModel, "anthropic", latencyMs, `HTTP ${res.status}: ${body.slice(0, 200)}`);
      }
      const json = (await res.json()) as { content?: { text?: string }[] };
      const text = json.content?.map((c) => c.text || "").join("").trim() ?? "";
      return { text, latencyMs, model: providerModel, provider: "anthropic", raw: json };
    } catch (err) {
      return errResp(providerModel, "anthropic", Date.now() - start, String(err));
    }
  },
};
