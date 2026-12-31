import Image from "next/image";

export function Logo({ priority = false }: { priority?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <Image
        src="/brand/4kmedia-logo.png"
        alt=""
        width={48}
        height={48}
        loading={priority ? "eager" : "lazy"}
        className="size-11 rounded-xl border-2 border-brand/40 p-0.5"
      />
      <span className="text-xl font-bold tracking-tight">4KMEDIA</span>
    </span>
  );
}
