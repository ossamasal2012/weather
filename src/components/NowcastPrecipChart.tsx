import { CloudRain, Umbrella } from 'lucide-react';
import { useState } from 'react';
import { STRINGS } from '../config/strings';
import type { MinutelyEntry, PrecipitationUnit } from '../types/weather';
import { liveClock } from '../utils/formatters';
import { convertPrecipitation, precipitationUnitLabel } from '../utils/unitConverters';
import { GlassCard } from './GlassCard';

interface NowcastPrecipChartProps {
  steps: MinutelyEntry[];
  utcOffsetSeconds: number;
  precipUnit: PrecipitationUnit;
}

function intensityLabel(mmPer15Min: number): string {
  const mmPerHour = mmPer15Min * 4;
  if (mmPerHour <= 0) return 'لا هطول';
  if (mmPerHour < 2.5) return 'هطول خفيف';
  if (mmPerHour < 7.5) return 'هطول متوسط';
  return 'هطول غزير';
}

export function NowcastPrecipChart({
  steps,
  utcOffsetSeconds,
  precipUnit,
}: NowcastPrecipChartProps) {
  const windowSteps = steps.slice(0, 8);
  const hasAnyPrecip = windowSteps.some((step) => step.precipitation > 0);
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!hasAnyPrecip) {
    return (
      <GlassCard noPadding className="px-5 py-3.5">
        <div className="flex items-center gap-3 text-[13px] font-medium text-white/80 sm:text-[14px]">
          <Umbrella className="h-4 w-4 shrink-0 text-[#5CC8FF]" strokeWidth={2} aria-hidden="true" />
          <span>{STRINGS.no_precip_expected}</span>
        </div>
      </GlassCard>
    );
  }

  const safeIdx = Math.min(selectedIdx, windowSteps.length - 1);
  const activeStep = windowSteps[safeIdx];
  const maxMm = Math.max(
    1.5,
    ...windowSteps.map((step) => step.precipitation)
  );
  const unitLabel = precipitationUnitLabel(precipUnit);
  const formattedActive = convertPrecipitation(activeStep.precipitation, precipUnit).toFixed(
    unitLabel === 'إنش' ? 2 : 1
  );

  return (
    <GlassCard as="section" ariaLabel={STRINGS.next_hours_precip}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-white/75">
          <CloudRain className="h-4 w-4 text-[#5CC8FF]" strokeWidth={2} aria-hidden="true" />
          <span>الهطول خلال الساعتين القادمتين</span>
        </div>
        <p className="text-[13px] font-medium text-white/90 tabular-nums">
          <span>{safeIdx === 0 ? STRINGS.now : liveClock(activeStep.epochSeconds, utcOffsetSeconds)}</span>
          <span aria-hidden="true" className="mx-1.5 text-white/40">·</span>
          <span className="text-[#7DD3FC]">{intensityLabel(activeStep.precipitation)}</span>
          <span aria-hidden="true" className="mx-1.5 text-white/40">·</span>
          <span dir="ltr" className="inline-block font-semibold text-white">
            {formattedActive} {unitLabel}
          </span>
        </p>
      </div>

      <div className="mt-4 grid grid-cols-8 gap-1.5 sm:gap-2.5">
        {windowSteps.map((step, idx) => {
          const isSelected = idx === safeIdx;
          const ratio = step.precipitation > 0 ? Math.max(0.12, step.precipitation / maxMm) : 0.04;
          const barH = Math.round(ratio * 48);
          const barY = 52 - barH;
          const timeText = idx === 0 ? STRINGS.now : `${idx * 15} د`;

          return (
            <button
              key={step.time}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              onMouseEnter={() => setSelectedIdx(idx)}
              className={`flex min-h-[44px] flex-col items-center gap-1.5 rounded-xl px-1 py-2 transition-colors ${
                isSelected ? 'bg-white/[0.12]' : 'hover:bg-white/[0.06]'
              }`}
            >
              <svg width="24" height="54" viewBox="0 0 24 54" aria-hidden="true">
                <rect x="6" y="4" width="12" height="48" rx="6" fill="rgba(255,255,255,0.08)" />
                <rect
                  x="6"
                  y={barY}
                  width="12"
                  height={barH}
                  rx="6"
                  fill={
                    step.precipitation <= 0
                      ? 'rgba(255,255,255,0.18)'
                      : isSelected
                        ? '#7DD3FC'
                        : '#38BDF8'
                  }
                />
              </svg>
              <span
                className={`text-[11px] font-medium whitespace-nowrap tabular-nums ${
                  isSelected ? 'text-white' : 'text-white/60'
                }`}
              >
                {timeText}
              </span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}
