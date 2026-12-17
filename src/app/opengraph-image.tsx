/**
 * DEFAULT SOCIAL SHARE IMAGE (1200×630) — shown when a page without its own
 * image is shared on WhatsApp, LinkedIn, X, etc. Articles use their cover image.
 * EDIT HERE: text and colours of the share card.
 */
import { ImageResponse } from "next/og";

export const alt = "Chris Labrooy | Performance Elite — Elite personal training and coaching.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0A0908", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 10, color: "#C8A45C" }}>PERFORMANCE ELITE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: 10, lineHeight: 1 }}>CHRIS LABROOY</div>
          <div style={{ fontSize: 44, color: "#CFC8BA", marginTop: 28 }}>Elite personal training · London</div>
        </div>
        <div style={{ display: "flex", height: 6, width: 220, background: "#C8A45C" }} />
      </div>
    ),
    size,
  );
}
