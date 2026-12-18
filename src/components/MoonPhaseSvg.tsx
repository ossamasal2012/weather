import { useId } from 'react';

interface MoonPhaseSvgProps {
  phaseFraction: number;
  size?: number;
  className?: string;
}

/**
 * Renders a physically-shaped moon disc for any phase fraction (0/1 = new,
 * 0.25 = first quarter, 0.5 = full, 0.75 = last quarter) with a subtle dark
 * limb ring so new-moon phases remain clearly legible.
 */
export function MoonPhaseSvg({ phaseFraction, size = 36, className = '' }: MoonPhaseSvgProps) {
  const uid = useId();
  const gradId = `moon-grad-${uid}`;
  const maskId = `moon-mask-${uid}`;

  const r = 42;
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
        <radialGradient id={gradId} cx="32%" cy="30%" r="74%">
          <stop offset="0%" stopColor="#FAF6E6" />
          <stop offset="100%" stopColor="#D7CEAE" />
        </radialGradient>
        {!isFull && (
          <mask id={maskId}>
            <rect x="0" y="0" width="100" height="100" fill="white" />
            <circle cx={cx + shift * r * 1.85} cy={cy} r={r * 1.04} fill="black" />
          </mask>
        )}
      </defs>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="2"
      />
      <g mask={isFull ? undefined : `url(#${maskId})`}>
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
        <circle cx={cx - r * 0.25} cy={cy - r * 0.14} r={r * 0.14} fill="#536080" fillOpacity="0.16" />
        <circle cx={cx + r * 0.2} cy={cy + r * 0.26} r={r * 0.09} fill="#536080" fillOpacity="0.15" />
        <circle cx={cx + r * 0.06} cy={cy - r * 0.34} r={r * 0.06} fill="#536080" fillOpacity="0.14" />
      </g>
    </svg>
  );
}
