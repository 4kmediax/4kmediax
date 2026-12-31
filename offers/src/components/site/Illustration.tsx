import Image from "next/image";

const sizes = { studio: [750, 500], team: [500, 500], work: [750, 500], terms: [500, 500], faq: [750, 500] } as const;

/**
 * Storyset artwork, recoloured to the brand. The movement is inside each SVG and
 * stops for reduced motion, or when "#still" is added (see MotionToggle).
 * The Storyset licence requires the credit in the footer.
 */
export function Illustration({ name, eager, className }: { name: keyof typeof sizes; eager?: boolean; className?: string }) {
  const [width, height] = sizes[name];
  return (
    <picture>
      {/* Browsers do not reliably pass the reduced-motion setting into an SVG image. */}
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/illustrations/${name}.svg#still`} />
      <Image
        src={`/illustrations/${name}.svg`} alt="" width={width} height={height} unoptimized data-illustration
        loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className={`h-auto w-full ${className ?? ""}`}
      />
    </picture>
  );
}
