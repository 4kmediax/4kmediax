"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Animates [data-reveal] elements into place the first time they are scrolled to, and lights cards under the pointer. */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // Anything already scrolled past is shown too, for jumps to an anchor.
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        e.target.removeAttribute("data-wait");
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    waiting.forEach((el) => {
      el.setAttribute("data-wait", "");
      io.observe(el);
    });
    return () => {
      io.disconnect();
      waiting.forEach((el) => el.removeAttribute("data-wait"));
    };
  }, [pathname]);

  // The light on a card follows a mouse or trackpad.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = e.pointerType === "mouse" && (e.target as Element).closest?.<HTMLElement>(".card");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - box.left}px`);
      card.style.setProperty("--my", `${e.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
