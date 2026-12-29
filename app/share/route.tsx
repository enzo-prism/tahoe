import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: "#0c263d",
        color: "white",
        padding: 84
      }}
    >
      <div style={{ display: "flex", fontSize: 32, color: "#7dd3fc", letterSpacing: 5 }}>
        BAY AREA / LAKE TAHOE
      </div>
      <div style={{ display: "flex", fontSize: 86, letterSpacing: -4, marginTop: 28 }}>Tahoe</div>
      <div style={{ display: "flex", fontSize: 86, letterSpacing: -4 }}>Chain Control Map</div>
      <div style={{ display: "flex", fontSize: 38, marginTop: 56, color: "#bae6fd" }}>
        I-80 · US-50 · SR-88
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
}
