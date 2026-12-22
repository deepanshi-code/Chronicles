import { ImageResponse } from "next/og";

export const alt = "Deepanshi Agarwal — Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#050505",
          color: "#f5f3f2",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              borderRadius: 12,
              background: "#f5f3f2",
              color: "#050505",
              fontSize: 28,
              fontWeight: 700,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            D
          </div>
          <div style={{ fontSize: 28, letterSpacing: 4, color: "#9b989d" }}>
            PORTFOLIO
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>
          Deepanshi Agarwal
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 32,
            color: "#9b989d",
            marginTop: 24,
            maxWidth: 900,
          }}
        >
          AI & ML enthusiast and B.Tech CSE student building full-stack and
          machine learning projects.
        </div>
      </div>
    ),
    { ...size },
  );
}
