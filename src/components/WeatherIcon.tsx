import { useId } from 'react';
import { WeatherCondition } from '../types/weather';

interface WeatherIconProps {
  condition: WeatherCondition;
  isDay: boolean;
  size?: number;
  className?: string;
}

type CloudTone = 'bright' | 'muted' | 'night' | 'icy' | 'storm';

const CLOUD_TONES: Record<CloudTone, [string, string]> = {
  bright: ['#FFFFFF', '#DCE6EF'],
  muted: ['#EDF2F6', '#B9C6D2'],
  night: ['#B7C0D6', '#7C88A3'],
  icy: ['#E4F3FA', '#AED7E8'],
  storm: ['#7B8291', '#454B58'],
};

function SunGlyph({
  uid,
  radiusFrac,
  offsetX = 0,
  offsetY = 0,
}: {
  uid: string;
  radiusFrac: number;
  offsetX?: number;
  offsetY?: number;
}) {
  const cx = 50 + offsetX;
  const cy = 50 + offsetY;
  const r = 100 * radiusFrac;
  const rays = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * 45 * Math.PI) / 180;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const px = -dy;
    const py = dx;
    const inner = r * 1.18;
    const outer = r * 1.68;
    const hw = r * 0.09;
    const p1x = cx + dx * inner - px * hw;
    const p1y = cy + dy * inner - py * hw;
    const p2x = cx + dx * outer;
    const p2y = cy + dy * outer;
    const p3x = cx + dx * inner + px * hw;
    const p3y = cy + dy * inner + py * hw;
    return `M ${p1x.toFixed(2)} ${p1y.toFixed(2)} L ${p2x.toFixed(2)} ${p2y.toFixed(2)} L ${p3x.toFixed(2)} ${p3y.toFixed(2)} Z`;
  });

  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 2.2} fill={`url(#sun-glow-${uid})`} />
      {rays.map((d, idx) => (
        <path key={idx} d={d} fill="#FFDA7A" fillOpacity="0.85" />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={`url(#sun-core-${uid})`} />
    </g>
  );
}

function MoonGlyph({
  uid,
  radiusFrac,
  offsetX = 0,
  offsetY = 0,
}: {
  uid: string;
  radiusFrac: number;
  offsetX?: number;
  offsetY?: number;
}) {
  const cx = 50 + offsetX;
  const cy = 50 + offsetY;
  const r = 100 * radiusFrac;
  const shift = (0.68 - 0.5) * 2;
  const maskId = `icon-moon-mask-${uid}`;

  return (
    <g>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="100" height="100" fill="white" />
          <circle cx={cx + shift * r * 1.85} cy={cy} r={r * 1.04} fill="black" />
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={r * 2.1} fill={`url(#moon-glow-${uid})`} />
      <g mask={`url(#${maskId})`}>
        <circle cx={cx} cy={cy} r={r} fill={`url(#moon-disc-${uid})`} />
        <circle cx={cx - r * 0.25} cy={cy - r * 0.15} r={r * 0.14} fill="#536080" fillOpacity="0.14" />
        <circle cx={cx + r * 0.2} cy={cy + r * 0.28} r={r * 0.09} fill="#536080" fillOpacity="0.14" />
      </g>
    </g>
  );
}

function CloudGlyph({
  uid,
  tone,
  offsetX = 0,
  offsetY = 0,
  scale = 1,
}: {
  uid: string;
  tone: CloudTone;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
}) {
  const cx = 50 + offsetX;
  const cy = 50 + offsetY;
  const r = 20 * scale;
  const puffs = [
    { x: cx - r * 1.15, y: cy + r * 0.32, pr: r * 0.58 },
    { x: cx - r * 0.55, y: cy + r * 0.38, pr: r * 0.62 },
    { x: cx - r * 0.3, y: cy - r * 0.25, pr: r * 0.82 },
    { x: cx + r * 0.5, y: cy - r * 0.05, pr: r * 0.7 },
    { x: cx + r * 0.65, y: cy + r * 0.36, pr: r * 0.6 },
    { x: cx + r * 1.1, y: cy + r * 0.32, pr: r * 0.5 },
  ];

  return (
    <g>
      <g fill={`url(#cloud-${tone}-${uid})`}>
        {puffs.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.pr} />
        ))}
      </g>
      <circle cx={cx - r * 0.2} cy={cy - r * 0.3} r={r * 0.9} fill={`url(#cloud-hi-${uid})`} />
    </g>
  );
}

function RainDropsGlyph({
  uid,
  count,
  offsetY,
  short,
  icy = false,
}: {
  uid: string;
  count: number;
  offsetY: number;
  short: boolean;
  icy?: boolean;
}) {
  const cy = 50 + offsetY;
  const len = short ? 14 : 19;
  const spacing = 17;
  const startX = 50 - (spacing * (count - 1)) / 2;
  const gradId = icy ? `drop-icy-${uid}` : `drop-rain-${uid}`;

  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = startX + i * spacing;
        const tipX = x - len * 0.22;
        const d = `M ${x} ${cy} Q ${x + len * 0.32} ${cy + len * 0.55} ${tipX} ${cy + len} Q ${x - len * 0.32} ${cy + len * 0.55} ${x} ${cy} Z`;
        return <path key={i} d={d} fill={`url(#${gradId})`} />;
      })}
    </g>
  );
}

function SnowflakesGlyph({ offsetY }: { offsetY: number }) {
  const cy = 50 + offsetY;
  const spacing = 19;
  const startX = 50 - spacing;
  const fcx = startX + spacing;
  const fcy = cy - 2;
  const arm = 7.5;

  const arms = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * 60 * Math.PI) / 180;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const px = -dy;
    const py = dx;
    const bx = fcx + dx * arm * 0.6;
    const by = fcy + dy * arm * 0.6;
    const bl = arm * 0.32;
    return {
      ex: fcx + dx * arm,
      ey: fcy + dy * arm,
      bx,
      by,
      b1x: bx + px * bl,
      b1y: by + py * bl,
      b2x: bx - px * bl,
      b2y: by - py * bl,
    };
  });

  return (
    <g stroke="#FFFFFF" strokeLinecap="round">
      {arms.map((a, i) => (
        <g key={i}>
          <line x1={fcx} y1={fcy} x2={a.ex} y2={a.ey} strokeWidth={arm * 0.16} />
          <line x1={a.bx} y1={a.by} x2={a.b1x} y2={a.b1y} strokeWidth={arm * 0.12} />
          <line x1={a.bx} y1={a.by} x2={a.b2x} y2={a.b2y} strokeWidth={arm * 0.12} />
        </g>
      ))}
      <circle cx={fcx} cy={fcy} r={arm * 0.18} fill="#FFFFFF" stroke="none" />
      <circle cx={startX} cy={cy + 5} r={3.2} fill="#FFFFFF" fillOpacity="0.92" stroke="none" />
      <circle cx={startX + spacing * 2} cy={cy + 5} r={3.2} fill="#FFFFFF" fillOpacity="0.92" stroke="none" />
    </g>
  );
}

function BoltGlyph() {
  const cx = 50;
  const cy = 66;
  const d = `M ${cx + 7} ${cy - 6} L ${cx - 9} ${cy + 13} L ${cx + 1} ${cy + 13} L ${cx - 7} ${cy + 32} L ${cx + 11} ${cy + 9} L ${cx + 2} ${cy + 9} Z`;
  return (
    <g>
      <path d={d} fill="none" stroke="#FFD873" strokeOpacity="0.45" strokeWidth={9} strokeLinejoin="round" />
      <path d={d} fill="#FFD873" />
    </g>
  );
}

function FogGlyph({ uid }: { uid: string }) {
  const widths = [62, 78, 50];
  return (
    <g>
      {widths.map((w, i) => {
        const y = 50 + (i - 1) * 16;
        return (
          <line
            key={i}
            x1={50 - w / 2}
            y1={y}
            x2={50 + w / 2}
            y2={y}
            stroke={`url(#fog-line-${uid})`}
            strokeWidth={6.5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

export function WeatherIcon({ condition, isDay, size = 40, className = '' }: WeatherIconProps) {
  const uid = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id={`sun-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`sun-core-${uid}`} cx="32%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FFFBEF" />
          <stop offset="55%" stopColor="#FFE28A" />
          <stop offset="100%" stopColor="#FFC857" />
        </radialGradient>
        <radialGradient id={`moon-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EFE6C8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#EFE6C8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`moon-disc-${uid}`} cx="32%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#F6F1DE" />
          <stop offset="100%" stopColor="#D8D0B0" />
        </radialGradient>
        <radialGradient id={`cloud-hi-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        {(Object.keys(CLOUD_TONES) as CloudTone[]).map((tone) => (
          <linearGradient key={tone} id={`cloud-${tone}-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CLOUD_TONES[tone][0]} />
            <stop offset="100%" stopColor={CLOUD_TONES[tone][1]} />
          </linearGradient>
        ))}
        <linearGradient id={`drop-rain-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9AD4F5" />
          <stop offset="100%" stopColor="#3E9BDC" />
        </linearGradient>
        <linearGradient id={`drop-icy-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CDEBFA" />
          <stop offset="100%" stopColor="#7FC4E8" />
        </linearGradient>
        <linearGradient id={`fog-line-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {(condition === WeatherCondition.CLEAR || condition === WeatherCondition.MOSTLY_CLEAR) &&
        (isDay ? <SunGlyph uid={uid} radiusFrac={0.28} /> : <MoonGlyph uid={uid} radiusFrac={0.28} />)}

      {condition === WeatherCondition.PARTLY_CLOUDY && (
        <>
          {isDay ? (
            <>
              <SunGlyph uid={uid} radiusFrac={0.21} offsetX={-16} offsetY={-14} />
              <CloudGlyph uid={uid} tone="bright" offsetX={9} offsetY={12} />
            </>
          ) : (
            <>
              <MoonGlyph uid={uid} radiusFrac={0.19} offsetX={-16} offsetY={-14} />
              <CloudGlyph uid={uid} tone="night" offsetX={9} offsetY={12} />
            </>
          )}
        </>
      )}

      {condition === WeatherCondition.OVERCAST && (
        <>
          <CloudGlyph uid={uid} tone="muted" offsetX={-14} offsetY={-6} scale={0.72} />
          <CloudGlyph uid={uid} tone="bright" offsetX={11} offsetY={11} />
        </>
      )}

      {condition === WeatherCondition.FOG && <FogGlyph uid={uid} />}

      {condition === WeatherCondition.DRIZZLE && (
        <>
          <CloudGlyph uid={uid} tone="muted" offsetY={-10} />
          <RainDropsGlyph uid={uid} count={3} offsetY={20} short />
        </>
      )}

      {(condition === WeatherCondition.RAIN || condition === WeatherCondition.RAIN_SHOWERS) && (
        <>
          <CloudGlyph uid={uid} tone="muted" offsetY={-12} />
          <RainDropsGlyph uid={uid} count={4} offsetY={22} short={false} />
        </>
      )}

      {condition === WeatherCondition.FREEZING_RAIN && (
        <>
          <CloudGlyph uid={uid} tone="icy" offsetY={-12} />
          <RainDropsGlyph uid={uid} count={3} offsetY={22} short={false} icy />
        </>
      )}

      {(condition === WeatherCondition.SNOW || condition === WeatherCondition.SNOW_SHOWERS) && (
        <>
          <CloudGlyph uid={uid} tone="bright" offsetY={-12} />
          <SnowflakesGlyph offsetY={24} />
        </>
      )}

      {(condition === WeatherCondition.THUNDERSTORM ||
        condition === WeatherCondition.THUNDERSTORM_HAIL) && (
        <>
          <CloudGlyph uid={uid} tone="storm" offsetY={-14} />
          <BoltGlyph />
        </>
      )}
    </svg>
  );
}
