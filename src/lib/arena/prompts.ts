import type { BenchmarkCategory, Language } from "../types";

export interface ArenaPrompt {
  text: string;
  language: Language;
  category: BenchmarkCategory | "open";
}

/**
 * Open-ended prompts for head-to-head Arena battles. Unlike the benchmark (which is
 * objectively scored), these are judged by human preference and are intentionally
 * open — they probe Indic fluency, cultural nuance, helpfulness and code-mixing.
 */
export const ARENA_PROMPTS: ArenaPrompt[] = [
  {
    text: "Explain UPI to my grandmother in simple Hindi, in 4 short sentences.",
    language: "hi",
    category: "language",
  },
  {
    text: "Write a 4-line Diwali greeting message I can forward on WhatsApp to my whole family.",
    language: "en",
    category: "cultural",
  },
  {
    text: "Mujhe ek chhoti si tiffin business start karni hai Pune mein. 5 practical first steps Hinglish mein batao.",
    language: "code-mixed",
    category: "open",
  },
  {
    text: "Suggest a 3-day budget itinerary for a first trip to Varanasi, including the Ganga aarti.",
    language: "en",
    category: "cultural",
  },
  {
    text: "Explain the difference between the old and new income tax regimes in India to a first-time salaried employee.",
    language: "en",
    category: "reasoning",
  },
  {
    text: "Write a polite message in Tamil to decline a wedding invitation because of work.",
    language: "ta",
    category: "language",
  },
  {
    text: "My crop leaves are turning yellow with brown spots. As a farmer in Maharashtra, what are 3 things I should check first?",
    language: "en",
    category: "reasoning",
  },
  {
    text: "Compose a short, motivating message in Hindi for students appearing for the UPSC prelims tomorrow.",
    language: "hi",
    category: "language",
  },
  {
    text: "Explain what GST is and why a small kirana shop owner needs to know about it, in plain Hinglish.",
    language: "code-mixed",
    category: "cultural",
  },
  {
    text: "Give me a healthy, cheap, vegetarian North Indian meal plan for one day under ₹100.",
    language: "en",
    category: "reasoning",
  },
  {
    text: "Translate and adapt this English condolence message into respectful Bengali for a colleague who lost a parent.",
    language: "bn",
    category: "language",
  },
  {
    text: "I run an auto-rickshaw in Bengaluru. Suggest 3 ways I can earn more without working extra hours.",
    language: "en",
    category: "open",
  },
];
