import { ImageResponse } from "next/og";
import { profile } from "@/content/portfolio";

export const alt = `${profile.name} — Full-Stack Developer, Software Engineer & PCB Designer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const traces = Array.from({ length: 14 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(135deg,#050505 0%,#0F0F0F 100%)", position: "relative", fontFamily: "sans-serif" }}>
        {traces.map((i) => (
          <div key={i} style={{ position: "absolute", right: 0, top: 60 + i * 38, width: 260 + (i % 4) * 70, height: 2, background: i % 3 === 0 ? "#D4D4D4" : "#262626", opacity: i % 3 === 0 ? 0.7 : 1 }} />
        ))}
        <div style={{ position: "absolute", right: 120, top: 195, width: 240, height: 240, borderRadius: 24, background: "linear-gradient(135deg,#EAEAEA,#969696)", border: "14px solid #2E2E2E", display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, maxWidth: 760 }}>
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#D4D4D4" }}>PORTFOLIO</div>
          <div style={{ fontSize: 92, fontWeight: 700, color: "#FAFAFA", lineHeight: 1, marginTop: 18 }}>JOHAN COLACO</div>
          <div style={{ fontSize: 32, color: "#B5B5B5", marginTop: 26 }}>Engineering Software. Designing Hardware.</div>
          <div style={{ fontSize: 24, color: "#A1A1A1", marginTop: 18 }}>Full-Stack Developer · Software Engineer · PCB Designer</div>
        </div>
      </div>
    ),
    size,
  );
}
