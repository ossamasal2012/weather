import { useId } from 'react';

interface MoonPhaseSvgProps {
  phaseFraction: number;
  size?: number;
  className?: string;
}

/**
 * Renders a physically-shaped moon disc for any phase fraction (0/1 = new,
 * 0.25 = first quarter, 0.5 = full, 0.75 = last quarter) using an SVG mask
 * to punch a genuine transparent crescent bite, mirroring MoonRenderer.kt.
 */
export function MoonPhaseSvg({ phaseFraction, size = 34, className = '' }: MoonPhaseSvgProps) {
  const uid = useId();
  const gradId = `moon-grad-${uid}`;
  const maskId = `moon-mask-${uid}`;

  const r = 44;
  const cx = 50;
  const cy = 50;
  const shift = Math.max(-1, Math.min(1, (phaseFraction - 0.5) * 2));
  const isFull = Math.abs(shift) < 0.03;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#F6F1DE" />
          <stop offset="100%" stopColor="#D8D0B0" />
        </radialGradient>
        {!isFull && (
          <mask id={maskId}>
            <rect x="0" y="0" width="100" height="100" fill="white" />
            <circle cx={cx + shift * r * 1.85} cy={cy} r={r * 1.04} fill="black" />
          </mask>
        )}
      </defs>
      <g mask={isFull ? undefined : `url(#${maskId})`}>
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
        <circle cx={cx - r * 0.25} cy={cy - r * 0.15} r={r * 0.14} fill="#536080" fillOpacity="0.14" />
        <circle cx={cx + r * 0.2} cy={cy + r * 0.28} r={r * 0.09} fill="#536080" fillOpacity="0.14" />
        <circle cx={cx + r * 0.05} cy={cy - r * 0.35} r={r * 0.06} fill="#536080" fillOpacity="0.14" />
      </g>
    </svg>
  );
}
