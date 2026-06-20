import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Bharat AI Index — the sovereign standard for Indian AI",
  description:
    "The independent, sovereign evaluation arena, leaderboard and benchmark for Indian AI models. Real model calls, open methodology, reproducible scores.",
  keywords: [
    "India AI",
    "sovereign AI",
    "LLM leaderboard",
    "Indic benchmark",
    "AI evaluation",
    "Sarvam",
    "BharatGen",
  ],
  openGraph: {
    title: "Bharat AI Index",
    description: "The sovereign standard for evaluating Indian AI.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
