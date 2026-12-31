import { Mark } from "./Mark";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-[1.2rem] font-bold tracking-[-0.04em] sm:text-[1.6rem]">
      <Mark className="h-8 w-auto text-brand sm:h-10" />
      <span>4KMEDIA<sup className="ml-0.5 text-[0.4em] font-semibold" aria-hidden>™</sup></span>
    </span>
  );
}
