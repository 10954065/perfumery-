import { SEAL, beadPositions, monogramPath } from "@/lib/seal";

const MONOGRAM = monogramPath("display");
const BEADS = beadPositions(SEAL.beads, SEAL.beadRing);

interface SealProps {
  className?: string;
}

/**
 * The maison's seal: the É inside a beaded medallion, drawn in the current
 * text colour so it follows the header from light sections to dark ones.
 * The bead ring carries `data-seal-beads` so a parent can turn it on hover.
 */
export function Seal({ className }: SealProps) {
  return (
    <svg className={className} viewBox={SEAL.viewBox} aria-hidden="true" focusable="false">
      <circle r={SEAL.outerRing} fill="none" stroke="currentColor" strokeWidth={SEAL.outerStroke} />
      <g data-seal-beads="" fill="currentColor">
        {BEADS.map(({ cx, cy }) => (
          <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={SEAL.beadRadius} />
        ))}
      </g>
      <circle r={SEAL.innerRing} fill="none" stroke="currentColor" strokeWidth={SEAL.innerStroke} />
      <path d={MONOGRAM} fill="currentColor" />
    </svg>
  );
}
