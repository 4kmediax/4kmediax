"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { company } from "@/config/campaign";
import { nav } from "@/config/content";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink-deep/95 backdrop-blur">
      <div className="wrap flex h-18 items-center justify-between gap-4">
        <Link href="/" aria-label="4KMEDIA Free Website Program, home" className="rounded-xl" onClick={() => setOpen(false)}>
          <Logo priority />
        </Link>

        <nav aria-label="Main" className="hidden items-center rounded-full border border-line bg-white/5 p-1 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-medium text-soft transition-colors hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
          <a href={company.website} className="flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-medium text-soft transition-colors hover:bg-white/10 hover:text-white">
            4kmedia.in <span aria-hidden>↗</span>
          </a>
        </nav>
        <Link href="/apply" data-track="header" className="btn btn-brand hidden min-h-11 px-6 py-2 text-sm lg:inline-flex">Apply Now</Link>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-11 items-center gap-2.5 rounded-xl border border-line px-4 text-sm font-semibold lg:hidden"
        >
          <span aria-hidden className="relative block h-2.5 w-4">
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-brand transition-transform ${open ? "translate-y-1 rotate-45" : ""}`} />
            <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-brand transition-transform ${open ? "-translate-y-1 -rotate-45" : ""}`} />
          </span>
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto bg-ink-deep lg:hidden"
      >
        <ul className="wrap py-4">
          {[...nav, { href: company.website, label: "Visit 4kmedia.in" }].map((n) => (
            <li key={n.href} className="border-b border-line">
              <Link href={n.href} onClick={() => setOpen(false)} className="block py-4 text-2xl font-semibold tracking-tight">
                {n.label}
              </Link>
            </li>
          ))}
          <li className="pt-6">
            <Link href="/apply" data-track="mobile_menu" onClick={() => setOpen(false)} className="btn btn-brand w-full">
              Apply Now
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
