"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Looping decoration needs an off switch (WCAG 2.2.2). */
export function MotionToggle({ className }: { className?: string }) {
  const [still, setStill] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", still);
    document.querySelectorAll<HTMLImageElement>("img[data-illustration]").forEach((img) => {
      const url = img.src.split("#")[0];
      if (still || img.src !== url) img.src = still ? `${url}#still` : url;
    });
  }, [still, pathname]);

  return (
    <button type="button" aria-pressed={still} onClick={() => setStill((s) => !s)} className={className}>
      Pause animations
    </button>
  );
}
