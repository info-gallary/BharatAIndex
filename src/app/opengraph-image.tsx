import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Bharat AI Index — the sovereign standard for Indian AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0e1a",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              display: "flex",
              background: "linear-gradient(135deg,#ff8a3d,#1fb57a)",
            }}
          />
          <div style={{ display: "flex", color: "#ffffff", fontSize: "34px", fontWeight: 700 }}>
            Bharat AI Index
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: "#ffffff", fontSize: "74px", fontWeight: 800 }}>
            The sovereign standard
          </div>
          <div style={{ display: "flex", color: "#ff8a3d", fontSize: "74px", fontWeight: 800 }}>
            for Indian AI
          </div>
          <div style={{ display: "flex", color: "#9fb0c9", fontSize: "30px", marginTop: "26px" }}>
            Arena · Benchmark · Leaderboard · Sovereignty Score
          </div>
        </div>

        <div style={{ display: "flex", color: "#6b7a99", fontSize: "24px" }}>
          Independent · Indic-grounded · Contamination-resistant · Reproducible
        </div>
      </div>
    ),
    { ...size }
  );
}
