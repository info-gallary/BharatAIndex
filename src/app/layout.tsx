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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        <div className="fx-bg" aria-hidden />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
