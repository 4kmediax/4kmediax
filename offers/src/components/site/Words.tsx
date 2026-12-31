import type { CSSProperties } from "react";

/** A heading whose words rise in one after another; `accent` is set in the yellow serif. */
export function Words({ text, accent, start = 0 }: { text?: string; accent?: string; start?: number }) {
  const words = [
    ...(text ? text.split(" ").map((w) => [w, false] as const) : []),
    ...(accent ? accent.split(" ").map((w) => [w, true] as const) : []),
  ];
  return words.map(([w, serif], i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="word" style={{ "--i": start + i } as CSSProperties}><span className={serif ? "serif" : undefined}>{w}</span></span>
    </span>
  ));
}
