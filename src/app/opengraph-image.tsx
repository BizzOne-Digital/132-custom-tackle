import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OG() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(120deg,#080808 55%,#581C87)", color: "white" }}>
      <div style={{ fontSize: 34, color: "#A855F7", letterSpacing: 6 }}>132 CUSTOM TACKLE</div>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, marginTop: 20 }}>BUILT LOCAL.</div>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1 }}>FISHED EVERYWHERE.</div>
      <div style={{ width: 420, height: 14, background: "#A855F7", borderRadius: 8, marginTop: 24 }} />
      <div style={{ fontSize: 30, marginTop: 30, color: "#d4d4d8" }}>Wilmington, CA · LA Harbor · SoCal Coast</div>
    </div>, size);
}
