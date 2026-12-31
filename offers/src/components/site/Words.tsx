import type { CSSProperties } from "react";

/** A heading whose words rise into place one after another. Reads as plain text to assistive technology. */
export function Words({ text, accent, start = 0 }: { text: string; accent?: string; start?: number }) {
  const words = [...text.split(" ").map((w) => [w, false] as const), ...(accent ? accent.split(" ").map((w) => [w, true] as const) : [])];
  return words.map(([w, bright], i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="word" style={{ "--i": start + i } as CSSProperties}><span className={bright ? "text-brand" : undefined}>{w}</span></span>
    </span>
  ));
}
