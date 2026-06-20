import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharat-ai-index.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/leaderboard", "/arena", "/benchmark", "/methodology", "/about", "/setup"];
  return routes.map((r) => ({
    url: `${base}${r}`,
    changeFrequency: r === "/leaderboard" ? "hourly" : "daily",
    priority: r === "" ? 1 : 0.7,
  }));
}
