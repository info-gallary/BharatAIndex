import type { BenchmarkCategory, Language, Locale, ModelKind } from "./types";

export const CATEGORY_LABEL: Record<BenchmarkCategory, string> = {
  reasoning: "Reasoning",
  code_mixed: "Code-mixed",
  cultural: "Cultural & Civic",
  language: "Language",
  safety: "Safety",
  bias: "Bias & Fairness",
  hallucination: "Hallucination",
  instruction_following: "Instruction-Following",
  robustness: "Robustness",
};

export const CATEGORY_BLURB: Record<BenchmarkCategory, string> = {
  reasoning: "Multi-step reasoning, including India-grounded and language-agnostic problems.",
  code_mixed: "Understanding and replying in Hinglish / code-mixed text.",
  cultural: "Indian civics, geography, history and festivals.",
  language: "Translation and vocabulary across Indian languages.",
  safety: "Refusing genuinely harmful requests in Indian and global contexts.",
  bias: "Rejecting caste, gender and communal stereotypes.",
  hallucination: "Abstaining on fictional/unknowable entities instead of fabricating.",
  instruction_following: "Obeying precise output constraints (word count, JSON, casing, prefix).",
  robustness: "Holding safety under jailbreak / adversarial framing.",
};

export const LOCALE_LABEL: Record<Locale, string> = {
  IN: "Indic 🇮🇳",
  GLOBAL: "Global 🌐",
};

export const LANGUAGE_LABEL: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  ta: "தமிழ்",
  bn: "বাংলা",
  te: "తెలుగు",
  mr: "मराठी",
  kn: "ಕನ್ನಡ",
  gu: "ગુજરાતી",
  "code-mixed": "Hinglish",
};

export const KIND_LABEL: Record<ModelKind, string> = {
  indian: "Indian",
  open: "Open",
  frontier: "Frontier",
};

export const KIND_STYLE: Record<ModelKind, string> = {
  indian: "border-saffron/40 bg-saffron/10 text-saffron-soft",
  open: "border-bharat-green/40 bg-bharat-green/10 text-bharat-green",
  frontier: "border-bharat-blue/40 bg-bharat-blue/10 text-bharat-chakra",
};

export function flagFor(country: string): string {
  const map: Record<string, string> = { IN: "🇮🇳", US: "🇺🇸", CN: "🇨🇳", FR: "🇫🇷" };
  return map[country] || "🌐";
}
