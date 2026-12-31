"use client";

import { useState, type CSSProperties } from "react";

/** The same page twice: as a wireframe, and as the finished website. */
export function BuildVisual() {
  const [cut, setCut] = useState<number | null>(null);

  return (
    <figure className="w-full">
      <div
        className="build relative overflow-hidden @container rounded-2xl border border-white/20 bg-white shadow-[0_50px_100px_-40px_rgb(0_0_0/0.9)] focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-brand"
        data-auto={cut === null}
        style={cut === null ? undefined : ({ "--cut": `${cut}%` } as CSSProperties)}
      >
        <div aria-hidden className="flex items-center gap-1.5 border-b border-black/10 bg-surface px-4 py-3">
          <i className="size-2.5 rounded-full bg-white/25" /><i className="size-2.5 rounded-full bg-white/25" /><i className="size-2.5 rounded-full bg-brand" />
          <span className="ml-3 flex-1 truncate rounded-md bg-ink-deep px-3 py-1 text-xs text-soft">yourbusiness.in</span>
        </div>

        <div aria-hidden className="relative aspect-[5/5.2] select-none sm:aspect-[16/9]">
          <Finished />
          <Wireframe />
          <div className="build-edge absolute inset-0 bg-brand" />
        </div>

        <input
          type="range"
          min={-12}
          max={112}
          value={cut ?? 26}
          onChange={(e) => setCut(Number(e.target.value))}
          aria-label="Compare the wireframe with the finished website"
          aria-valuetext={`${Math.min(100, Math.max(0, cut ?? 26))}% wireframe`}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <figcaption className="mt-3 flex justify-between text-sm text-soft">
        <span>From wireframe</span>
        <span className="hidden sm:inline">Drag to compare</span>
        <span>to live website</span>
      </figcaption>
    </figure>
  );
}

function Finished() {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#fbfbf6] p-[6%] sm:p-[4.5%] text-ink">
      <div className="flex items-center justify-between text-[0.7rem] font-semibold">
        <span className="flex items-center gap-1.5 text-sm font-bold"><i className="size-4 rounded-sm bg-ink" />Your brand</span>
        <span className="flex gap-3"><b>Services</b><b>About</b><b>Contact</b></span>
      </div>
      <div className="mt-[7%] grid min-h-0 flex-1 sm:mt-[4%] grid-cols-[1.15fr_1fr] gap-[5%]">
        <div>
          <p className="max-w-[12ch] text-[clamp(1.35rem,5cqw,2.9rem)] font-bold leading-[1.02] tracking-tight">Good work deserves a good website.</p>
          <span className="mt-[9%] sm:mt-[5%] block h-1.5 w-11/12 rounded bg-ink/20" />
          <span className="mt-2 block h-1.5 w-3/4 rounded bg-ink/20" />
          <span className="mt-[11%] sm:mt-[6%] inline-block rounded-lg bg-ink px-4 py-2.5 text-xs font-semibold text-white">Get in touch</span>
        </div>
        <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" className="size-full min-h-0 rounded-xl bg-brand">
          <circle cx="138" cy="62" r="30" fill="#fff" />
          <path d="M0 240 78 70l58 170z" fill="#11181f" />
          <path d="M92 240 200 96v144z" fill="#1a1f26" />
        </svg>
      </div>
      <div className="mt-[6%] grid grid-cols-3 sm:mt-[3.5%] gap-[3%]">
        {["Services", "Our work", "Visit us"].map((t, i) => (
          <div key={t} className={`rounded-lg p-3 text-[0.7rem] font-semibold ${i === 1 ? "bg-brand" : "bg-ink/[0.07]"}`}>
            {t}
            <span className="mt-2 block h-1 w-full rounded bg-ink/20" /><span className="mt-1 block h-1 w-2/3 rounded bg-ink/20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Wireframe() {
  const box = "border border-dashed border-white/35";
  return (
    <div className="build-wire absolute inset-0 flex flex-col bg-ink-deep p-[6%] sm:p-[4.5%] text-[0.7rem] text-soft">
      <div className="flex items-center justify-between">
        <span className={`${box} px-3 py-0.5`}>logo</span>
        <span className="flex gap-3">{[0, 1, 2].map((i) => <i key={i} className={`${box} h-4 w-10`} />)}</span>
      </div>
      <div className="mt-[7%] grid min-h-0 flex-1 sm:mt-[4%] grid-cols-[1.15fr_1fr] gap-[5%]">
        <div>
          <span className={`${box} flex h-[38%] items-center justify-center`}>headline</span>
          <span className={`${box} mt-[9%] sm:mt-[5%] block h-2 w-11/12`} />
          <span className={`${box} mt-2 block h-2 w-3/4`} />
          <span className={`${box} mt-[11%] sm:mt-[6%] inline-block px-5 py-2`}>button</span>
        </div>
        <span className={`${box} relative grid place-items-center overflow-hidden`}>
          <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 10 10">
            <path d="M0 0 10 10M10 0 0 10" stroke="#fff" strokeOpacity=".2" vectorEffect="non-scaling-stroke" />
          </svg>
          <b className="relative bg-ink-deep px-2 font-normal">image</b>
        </span>
      </div>
      <div className="mt-[6%] grid grid-cols-3 sm:mt-[3.5%] gap-[3%]">
        {[0, 1, 2].map((i) => <span key={i} className={`${box} grid h-14 place-items-center`}>block</span>)}
      </div>
    </div>
  );
}
