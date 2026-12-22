import { ImageResponse } from "next/og";
import { site } from "../data/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${site.name} – Video, Design, Apps, Web & Social`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "radial-gradient(ellipse 70% 60% at 85% 0%, rgba(0,229,255,0.18), transparent 65%), linear-gradient(150deg, #030609, #06121C 60%, #030609)",
          color: "#F5FAFC",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: 16,
              border: "1px solid rgba(0,229,255,0.4)",
              background: "rgba(0,229,255,0.1)",
              color: "#00E5FF",
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: "-0.04em",
            }}
          >
            YK
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>{site.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 32, height: 3, background: "#00E5FF" }} />
            <div style={{ fontSize: 18, color: "#00E5FF", letterSpacing: "0.16em", fontWeight: 700 }}>
              INDEPENDENT CREATIVE PARTNER
            </div>
          </div>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.04em", maxWidth: 980 }}>
            {site.headline}
          </div>
          <div style={{ fontSize: 24, color: "#9BAEB8" }}>
            Video · Design · Apps · Websites · Social media
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 18, color: "#9BAEB8" }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: "#00DCC8" }} />
          <span>{site.location}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
