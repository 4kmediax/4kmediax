import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "4KMEDIA Free Website Program 2027. Your Business. Your Website. Zero Development Cost.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/4kmedia-logo.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#10161e", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 38, fontWeight: 700 }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img src={`data:image/png;base64,${logo}`} width={76} height={76} />
          4KMEDIA
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1, letterSpacing: -4 }}>
          <span>Your Business.</span>
          <span>Your Website.</span>
          <span style={{ color: "#e1d537" }}>Zero Development Cost.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#b9c0c8" }}>
          <span>Free Website Program 2027</span>
          <span>offers.4kmedia.in</span>
        </div>
      </div>
    ),
    size,
  );
}
