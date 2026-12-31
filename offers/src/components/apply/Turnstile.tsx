"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

type Api = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };
const api = () => (window as unknown as { turnstile?: Api }).turnstile;

export const captchaKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Change `attempt` to discard a used token and request a fresh one. */
export function Turnstile({ attempt, onToken }: { attempt: number; onToken: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);

  const render = useCallback(() => {
    if (!box.current || !api() || id.current) return;
    id.current = api()!.render(box.current, {
      sitekey: captchaKey, theme: "dark", callback: onToken, "expired-callback": () => onToken(""),
    });
  }, [onToken]);

  useEffect(() => {
    render();
    return () => {
      if (id.current) api()?.remove(id.current);
      id.current = null;
    };
  }, [render, attempt]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={render} />
      <div ref={box} />
    </>
  );
}
