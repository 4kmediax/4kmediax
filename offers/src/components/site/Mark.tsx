/** The 4KMEDIA figure as a graphic shape, solid or as a line that draws itself. Use Logo for the official logo. */
export function Mark({ className, outline }: { className?: string; outline?: boolean }) {
  const line = outline ? { fill: "none", stroke: "currentColor", strokeWidth: 5, className: "draw draw-slow", pathLength: 1 } : { fill: "currentColor" };
  return (
    <svg aria-hidden viewBox="-6 -6 802 1112" className={className}>
      <path {...line} fillRule="evenodd" d="M196 9 370 385 788 109 453 574 689 1098 282 1060 264 639 0 886Z M198 352 259 493 117 651Z" />
      <circle {...line} cx="358" cy="83" r="82" />
    </svg>
  );
}
