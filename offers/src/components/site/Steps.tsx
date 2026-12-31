"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { steps } from "@/config/content";
import { Mark } from "./Mark";

const order = (i: number) => ({ "--i": i }) as CSSProperties;
const Tick = ({ className = "size-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={`${className} text-brand`} fill="none" stroke="currentColor" strokeWidth="3"><path className="draw" pathLength="1" d="m4 13 5 5L20 6" /></svg>
);
const bar = "block h-2.5 rounded-full bg-white/15";

/** One small drawing per step, in the same order as `steps`. */
const scenes: ReactNode[] = [
  <div key="eligibility" className="w-3/5 space-y-4">
    {[90, 70, 80, 60, 75].map((w, i) => (
      <div key={w} className="item flex items-center gap-4" style={order(i)}><Tick /><span className={bar} style={{ width: `${w}%` }} /></div>
    ))}
  </div>,
  <div key="application" className="w-3/5 space-y-4">
    {[60, 85, 45].map((w, i) => (
      <div key={w} className="item rounded-xl border border-white/20 p-4" style={order(i * 2)}><span className="fill block h-2.5 rounded-full bg-white/60" style={{ width: `${w}%`, ...order(i * 2 + 1) }} /></div>
    ))}
    <span className="item block h-11 w-2/5 rounded-xl bg-brand" style={order(7)} />
  </div>,
  <div key="verification" className="item relative w-2/5 rounded-2xl border border-white/20 bg-white/5 p-6">
    <div className="space-y-3 pb-14">{[50, 100, 85, 95].map((w) => <span key={w} className={bar} style={{ width: `${w}%` }} />)}</div>
    <span className="item absolute -bottom-6 -right-6 grid size-20 place-items-center rounded-full border border-brand bg-ink-deep" style={order(4)}><Tick className="size-9" /></span>
  </div>,
  <div key="consultation" className="flex w-3/5 flex-col gap-3">
    {["w-3/5", "w-4/5 self-end", "w-1/2", "w-3/5 self-end"].map((w, i) => (
      <span key={w} className={`item h-12 rounded-2xl ${w} ${i % 2 ? "rounded-br-sm bg-brand" : "rounded-bl-sm bg-white/15"}`} style={order(i * 3)} />
    ))}
  </div>,
  <div key="selection" className="grid w-3/5 grid-cols-6 gap-3">
    {Array.from({ length: 24 }, (_, i) => (
      <span key={i} className={`aspect-square rounded-lg bg-white/10 ${[3, 7, 10, 17, 20].includes(i) ? "chosen" : ""}`} style={order(i % 7)} />
    ))}
  </div>,
  <div key="development" className="w-4/5 rounded-2xl border border-white/20 p-3">
    {[["h-6", "h-6"], ["h-28", "h-28"], ["h-12", "h-12"]].map(([h], r) => (
      <div key={r} className="mb-2.5 grid grid-cols-3 gap-2.5 last:mb-0">
        {(r === 0 ? ["col-span-3"] : r === 1 ? ["col-span-2", ""] : ["", "", ""]).map((c, i) => (
          <span key={i} className={`${h} ${c} relative overflow-hidden rounded-lg border border-dashed border-white/25`}>
            <i className={`fill absolute inset-0 ${r === 1 && i === 1 ? "bg-brand" : "bg-white/20"}`} style={order(r * 3 + i)} />
          </span>
        ))}
      </div>
    ))}
  </div>,
  <div key="launch" className="item w-4/5 overflow-hidden rounded-2xl bg-white text-ink">
    <div className="flex items-center gap-2 bg-surface px-4 py-3 text-xs text-white"><i className="item size-2 rounded-full bg-brand" style={order(5)} />yourbusiness.in</div>
    <div className="grid grid-cols-[1.4fr_1fr] gap-4 p-5">
      <div className="space-y-2.5 pt-2"><span className="block h-4 w-11/12 rounded bg-ink" /><span className="block h-4 w-3/5 rounded bg-ink" /><span className="block h-2 w-4/5 rounded bg-ink/20" /><span className="mt-5 block h-8 w-1/2 rounded-lg bg-ink" /></div>
      <span className="grid h-36 place-items-center rounded-xl bg-brand"><Mark className="h-20" /></span>
    </div>
  </div>,
];

/** The list drives a pinned drawing on wide screens; on phones each step carries its own. */
export function Steps() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    list.current?.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <div className="mt-14 grid lg:grid-cols-2 lg:gap-20">
      <div aria-hidden className="hidden lg:block">
        <div className="card sticky top-[calc(50vh-13rem)] h-[27rem] overflow-hidden rounded-3xl">
          {scenes.map((scene, i) => (
            <div key={i} data-on={i === active || undefined} className="scene absolute inset-0 grid place-items-center">{scene}</div>
          ))}
          <div className="absolute inset-x-8 bottom-7 flex gap-1.5">
            {steps.map((s, i) => <i key={s.title} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-brand" : "bg-white/15"}`} />)}
          </div>
        </div>
      </div>
      <ol ref={list} className="relative space-y-12 lg:space-y-0 lg:py-[6vh]">
        {steps.map((s, i) => (
          <li key={s.title} data-step={i} className="lg:flex lg:min-h-56 lg:items-center">
            <div aria-hidden data-reveal="up" className="card mb-6 grid h-64 place-items-center overflow-hidden rounded-3xl lg:hidden"><div data-on className="scene grid size-full place-items-center">{scenes[i]}</div></div>
            <div className="flex gap-5">
              <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full border font-semibold tabular-nums transition-colors duration-500 ${i === active ? "border-brand bg-brand text-ink" : i < active ? "border-brand text-brand" : "border-white/25 text-soft"}`}>{i + 1}</span>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 max-w-md text-lg text-soft">{s.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
