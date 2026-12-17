/**
 * DEFAULT SOCIAL SHARE IMAGE (1200×630) — shown when a page without its own
 * image is shared on WhatsApp, LinkedIn, X, etc. Articles use their cover image.
 * EDIT HERE: text and colours of the share card.
 */
import { ImageResponse } from "next/og";

export const alt = "GYROSCOPE — Personal training and coaching. Stay on axis.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0B0B0C", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 8, color: "#D4FF3A" }}>[ PERSONAL TRAINING · COACHING ]</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: 12, lineHeight: 1 }}>GYROSCOPE</div>
          <div style={{ fontSize: 44, color: "#C9CBCF", marginTop: 24 }}>Stay on axis.</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 220, background: "#D4FF3A" }} />
      </div>
    ),
    size,
  );
}
