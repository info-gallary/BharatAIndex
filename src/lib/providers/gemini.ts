import type { ChatMessage, ChatResponse, GenerationOptions } from "../types";
import { DEFAULTS, Provider, withTimeout } from "./types";
import { errResp } from "./openaiCompatible";

/** Google Gemini (AI Studio) adapter — generateContent REST API. */
export const geminiProvider: Provider = {
  id: "gemini",
  label: "Google Gemini",
  isConfigured() {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  },
  async generate(
    providerModel: string,
    messages: ChatMessage[],
    opts?: GenerationOptions
  ): Promise<ChatResponse> {
    const o = { ...DEFAULTS, ...opts };
    const key = process.env.GEMINI_API_KEY || "";
    const start = Date.now();

    const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    try {
      const url =
        `https://generativelanguage.googleapis.com/v1beta/models/${providerModel}:generateContent?key=${key}`;
      const res = await withTimeout(
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
            generationConfig: {
              temperature: o.temperature,
              maxOutputTokens: o.maxTokens,
            },
          }),
        }),
        o.timeoutMs
      );
      const latencyMs = Date.now() - start;
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return errResp(providerModel, "gemini", latencyMs, `HTTP ${res.status}: ${body.slice(0, 200)}`);
      }
      const json = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text =
        json.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim() ?? "";
      return { text, latencyMs, model: providerModel, provider: "gemini", raw: json };
    } catch (err) {
      return errResp(providerModel, "gemini", Date.now() - start, String(err));
    }
  },
};
