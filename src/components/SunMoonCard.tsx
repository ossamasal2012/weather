import { useId } from 'react';
import { STRINGS } from '../config/strings';
import { clockTime } from '../utils/formatters';
import { GlassCard } from './GlassCard';
import { MoonPhaseSvg } from './MoonPhaseSvg';

interface SunMoonCardProps {
  sunriseIso: string;
  sunsetIso: string;
  nowEpochSeconds: number;
  sunriseEpochSeconds: number;
  sunsetEpochSeconds: number;
  moonPhaseFraction: number | null;
}

function getMoonPhaseLabel(phase: number): string {
  if (phase < 0.03 || phase > 0.97) return STRINGS.moon_new;
  if (phase < 0.22) return STRINGS.moon_waxing_crescent;
  if (phase < 0.28) return STRINGS.moon_first_quarter;
  if (phase < 0.47) return STRINGS.moon_waxing_gibbous;
  if (phase < 0.53) return STRINGS.moon_full;
  if (phase < 0.72) return STRINGS.moon_waning_gibbous;
  if (phase < 0.78) return STRINGS.moon_last_quarter;
  return STRINGS.moon_waning_crescent;
}

function SunArc({
  nowEpochSeconds,
  sunriseEpochSeconds,
  sunsetEpochSeconds,
}: {
  nowEpochSeconds: number;
  sunriseEpochSeconds: number;
  sunsetEpochSeconds: number;
}) {
  const uid = useId();
  const gradId = `sun-arc-grad-${uid}`;

  const dayLength = Math.max(1, sunsetEpochSeconds - sunriseEpochSeconds);
  const progress = Math.max(0, Math.min(1, (nowEpochSeconds - sunriseEpochSeconds) / dayLength));
  const isOutsideDaylight =
    nowEpochSeconds < sunriseEpochSeconds || nowEpochSeconds > sunsetEpochSeconds;

  const w = 360;
  const h = 84;
  const rx = 156;
  const ry = 62;
  const cx = w / 2;
  const cy = h - 8;

  const startX = cx - rx;
  const startY = cy;
  const endX = cx + rx;
  const endY = cy;

  const angleRad = Math.PI + Math.PI * progress;
  const sunX = cx + rx * Math.cos(angleRad);
  const sunY = cy + ry * Math.sin(angleRad);

  const trackPath = `M ${startX} ${startY} A ${rx} ${ry} 0 0 1 ${endX} ${endY}`;
  const activePath = `M ${startX} ${startY} A ${rx} ${ry} 0 0 1 ${sunX.toFixed(2)} ${sunY.toFixed(2)}`;

  return (
    <div dir="ltr" className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[80px] w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFC857" />
            <stop offset="100%" stopColor="#FFF3C4" />
          </linearGradient>
        </defs>
        <path
          d={trackPath}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={4}
          strokeLinecap="round"
        />
        {!isOutsideDaylight && (
          <>
            {progress > 0.005 && (
              <path
                d={activePath}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth={4}
                strokeLinecap="round"
              />
            )}
            <circle cx={sunX} cy={sunY} r={7.5} fill="#FFF6D8" />
          </>
        )}
      </svg>
    </div>
  );
}

export function SunMoonCard({
  sunriseIso,
  sunsetIso,
  nowEpochSeconds,
  sunriseEpochSeconds,
  sunsetEpochSeconds,
  moonPhaseFraction,
}: SunMoonCardProps) {
  return (
    <GlassCard>
      <h2 className="text-[16px] font-semibold leading-[22px] text-white/78">
        {STRINGS.sun_and_moon}
      </h2>

      <div className="mt-3">
        <SunArc
          nowEpochSeconds={nowEpochSeconds}
          sunriseEpochSeconds={sunriseEpochSeconds}
          sunsetEpochSeconds={sunsetEpochSeconds}
        />
      </div>

      {/* Forced LTR so sunrise aligns with the left arc start and sunset with the right arc end */}
      <div dir="ltr" className="mt-1 flex w-full items-start justify-between">
        <div className="flex flex-1 flex-col items-start">
          <span className="text-[12px] font-medium text-white/55">{STRINGS.sunrise}</span>
          <span dir="rtl" className="text-[16px] font-semibold text-white tabular-nums">
            {clockTime(sunriseIso)}
          </span>
        </div>
        <div className="flex flex-1 flex-col items-end">
          <span className="text-[12px] font-medium text-white/55">{STRINGS.sunset}</span>
          <span dir="rtl" className="text-[16px] font-semibold text-white tabular-nums">
            {clockTime(sunsetIso)}
          </span>
        </div>
      </div>

      {moonPhaseFraction !== null && (
        <>
          <hr className="my-4 border-t border-white/20" />
          <div className="flex w-full items-center gap-3">
            <MoonPhaseSvg phaseFraction={moonPhaseFraction} size={34} />
            <span className="flex-1 text-[14px] text-white">
              {getMoonPhaseLabel(moonPhaseFraction)}
            </span>
          </div>
        </>
      )}
    </GlassCard>
  );
}
