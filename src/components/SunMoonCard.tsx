import { Sun, Sunrise, Sunset } from 'lucide-react';
import { useId } from 'react';
import { STRINGS } from '../config/strings';
import { clockTime } from '../utils/formatters';
import { formatDurationArabic, getMoonPhaseLabel } from '../utils/weatherMetrics';
import { GlassCard } from './GlassCard';
import { MoonPhaseSvg } from './MoonPhaseSvg';

interface SunMoonCardProps {
  sunriseIso: string;
  sunsetIso: string;
  nowEpochSeconds: number;
  sunriseEpochSeconds: number;
  sunsetEpochSeconds: number;
  daylightDurationSeconds: number;
  moonPhaseFraction: number | null;
}

export function SunMoonCard({
  sunriseIso,
  sunsetIso,
  nowEpochSeconds,
  sunriseEpochSeconds,
  sunsetEpochSeconds,
  daylightDurationSeconds,
  moonPhaseFraction,
}: SunMoonCardProps) {
  const uid = useId();
  const daylightSpan = Math.max(1, sunsetEpochSeconds - sunriseEpochSeconds);
  const isDaytime =
    sunriseEpochSeconds > 0 &&
    sunsetEpochSeconds > sunriseEpochSeconds &&
    nowEpochSeconds >= sunriseEpochSeconds &&
    nowEpochSeconds <= sunsetEpochSeconds;

  const rawProgress = (nowEpochSeconds - sunriseEpochSeconds) / daylightSpan;
  const progress = Math.max(0, Math.min(1, rawProgress));

  // Panoramic sine-like solar trajectory inside viewBox 0 0 360 106 (RTL: sunrise right -> sunset left)
  const width = 360;
  const startX = width - 28;
  const endX = 28;
  const horizonY = 86;
  const arcPeakY = 18;
  const arcSpanX = endX - startX;
  const amplitude = horizonY - arcPeakY;

  const pointAt = (t: number) => {
    const x = startX + t * arcSpanX;
    const y = horizonY - Math.sin(t * Math.PI) * amplitude;
    return { x, y };
  };

  const steps = 48;
  const fullArcParts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const pt = pointAt(i / steps);
    fullArcParts.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`);
  }
  const fullArcPath = fullArcParts.join(' ');

  const sunPt = pointAt(progress);
  const traveledSteps = Math.max(1, Math.round(progress * steps));
  const traveledParts: string[] = [];
  for (let i = 0; i <= traveledSteps; i++) {
    const t = Math.min(progress, (i / traveledSteps) * progress);
    const pt = pointAt(t);
    traveledParts.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`);
  }
  const traveledArcPath = isDaytime ? traveledParts.join(' ') : '';
  const traveledAreaPath = isDaytime
    ? `${traveledArcPath} L ${sunPt.x.toFixed(2)} ${horizonY} L ${startX} ${horizonY} Z`
    : '';

  let statusLine = '';
  if (isDaytime) {
    statusLine = `المتبقي للغروب ${formatDurationArabic(sunsetEpochSeconds - nowEpochSeconds)}`;
  } else if (nowEpochSeconds < sunriseEpochSeconds && sunriseEpochSeconds > 0) {
    statusLine = `الشروق بعد ${formatDurationArabic(sunriseEpochSeconds - nowEpochSeconds)}`;
  } else if (sunsetEpochSeconds > 0) {
    statusLine = 'بعد الغروب';
  }

  const effectiveDaylight =
    daylightDurationSeconds > 0 ? daylightDurationSeconds : Math.max(0, sunsetEpochSeconds - sunriseEpochSeconds);
  const clipId = `sun-clip-${uid}`;
  const fillGradId = `sun-fill-${uid}`;
  const glowId = `sun-orb-glow-${uid}`;

  return (
    <GlassCard as="section" ariaLabel={STRINGS.sun_and_moon}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
          <Sun className="h-4 w-4 text-[#F6C453]" strokeWidth={2} aria-hidden="true" />
          <h2>{STRINGS.sun_and_moon}</h2>
        </div>
        {statusLine && (
          <span className="text-[12px] font-semibold text-[#FFD26E] tabular-nums">
            {statusLine}
          </span>
        )}
      </div>

      {/* Panoramic solar trajectory SVG */}
      <div dir="ltr" className="mt-3 w-full">
        <svg
          viewBox={`0 0 ${width} 106`}
          aria-hidden="true"
          className="h-auto w-full max-w-full overflow-visible"
        >
          <defs>
            <linearGradient id={fillGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F6C453" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F6C453" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.8" />
              <stop offset="55%" stopColor="#F6C453" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F6C453" stopOpacity="0" />
            </radialGradient>
            <clipPath id={clipId}>
              <rect x="0" y="0" width={width} height={horizonY} />
            </clipPath>
          </defs>

          {/* Subtle sub-horizon dashed tails */}
          <path
            d={`M ${width - 8} ${horizonY + 14} Q ${width - 18} ${horizonY + 10} ${startX} ${horizonY}`}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.6"
            strokeDasharray="3 4"
          />
          <path
            d={`M ${endX} ${horizonY} Q 18 ${horizonY + 10} 8 ${horizonY + 14}`}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.6"
            strokeDasharray="3 4"
          />

          {/* Horizon baseline */}
          <line
            x1="8"
            y1={horizonY}
            x2={width - 8}
            y2={horizonY}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.2"
          />

          {/* Remaining solar path */}
          <path
            d={fullArcPath}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeDasharray="4 5"
          />

          {/* Elapsed golden daylight fill & stroke */}
          <g clipPath={`url(#${clipId})`}>
            {traveledAreaPath && <path d={traveledAreaPath} fill={`url(#${fillGradId})`} />}
            {traveledArcPath && (
              <path
                d={traveledArcPath}
                fill="none"
                stroke="#F6C453"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Sunrise & sunset anchor markers */}
          <circle cx={startX} cy={horizonY} r="3.4" fill="#F6C453" />
          <circle cx={endX} cy={horizonY} r="3.4" fill="#FB923C" />

          {/* Luminous live sun orb when above horizon */}
          {isDaytime && (
            <g>
              <line
                x1={sunPt.x}
                y1={sunPt.y}
                x2={sunPt.x}
                y2={horizonY}
                stroke="rgba(246,196,83,0.28)"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <circle cx={sunPt.x} cy={sunPt.y} r="17" fill={`url(#${glowId})`} />
              <circle
                cx={sunPt.x}
                cy={sunPt.y}
                r="6.5"
                fill="#FFF6D6"
                stroke="#F6C453"
                strokeWidth="2.4"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Sunrise / Daylight / Sunset + Moon phase strip */}
      <div className="mt-1 grid grid-cols-3 items-center gap-2 border-b border-white/[0.10] pb-4 text-[13px]">
        <div className="flex flex-col items-start">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
            <Sunrise className="h-3.5 w-3.5 text-[#F6C453]" strokeWidth={2} aria-hidden="true" />
            {STRINGS.sunrise}
          </span>
          <span className="mt-0.5 font-semibold text-white tabular-nums">
            {clockTime(sunriseIso)}
          </span>
        </div>

        <div className="flex flex-col items-center text-center">
          <span className="text-[11px] font-medium text-white/60">
            {STRINGS.daylight_duration}
          </span>
          <span className="mt-0.5 font-semibold text-white tabular-nums">
            {effectiveDaylight > 0 ? formatDurationArabic(effectiveDaylight) : '—'}
          </span>
        </div>

        <div className="flex flex-col items-end text-end">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
            {STRINGS.sunset}
            <Sunset className="h-3.5 w-3.5 text-[#FB923C]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="mt-0.5 font-semibold text-white tabular-nums">
            {clockTime(sunsetIso)}
          </span>
        </div>
      </div>

      {moonPhaseFraction !== null && (
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MoonPhaseSvg phaseFraction={moonPhaseFraction} size={34} />
            <div>
              <p className="text-[11px] font-medium text-white/55">{STRINGS.moon_phase}</p>
              <p className="text-[14px] font-semibold text-white">
                {getMoonPhaseLabel(moonPhaseFraction)}
              </p>
            </div>
          </div>
          <span className="text-[12px] font-medium text-white/60 tabular-nums">
            إضاءة {Math.round((1 - Math.abs(moonPhaseFraction - 0.5) * 2) * 100)}%
          </span>
        </div>
      )}
    </GlassCard>
  );
}
