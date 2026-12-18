import { STRINGS } from '../config/strings';
import type { MinutelyEntry } from '../types/weather';
import { hourLabel } from '../utils/formatters';
import { GlassCard } from './GlassCard';

interface NowcastPrecipChartProps {
  steps: MinutelyEntry[];
  utcOffsetSeconds: number;
}

/**
 * Displays the next 2 hours (8 × 15-minute steps) of precipitation as a compact
 * vertical bar chart. Renders nothing when no precipitation is expected soon.
 */
export function NowcastPrecipChart({ steps, utcOffsetSeconds }: NowcastPrecipChartProps) {
  const nextSteps = steps.slice(0, 8);
  const anyPrecip = nextSteps.some((s) => s.precipitation > 0.05);
  if (!anyPrecip || nextSteps.length === 0) return null;

  const maxPrecip = Math.max(
    0.5,
    ...nextSteps.map((s) => s.precipitation)
  );

  const viewWidth = 320;
  const viewHeight = 48;
  const barSlot = viewWidth / nextSteps.length;
  const barWidth = barSlot * 0.5;
  const lastStep = nextSteps[nextSteps.length - 1];

  return (
    <GlassCard>
      <h2 className="text-[16px] font-semibold leading-[22px] text-white/78">
        {STRINGS.next_hours_precip}
      </h2>

      <div dir="ltr" className="mt-2 w-full">
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          preserveAspectRatio="none"
          className="h-12 w-full"
          aria-hidden="true"
        >
          {nextSteps.map((step, i) => {
            const frac = Math.max(0.08, Math.min(1, step.precipitation / maxPrecip));
            const h = Math.max(6, viewHeight * frac);
            const x = i * barSlot + (barSlot - barWidth) / 2;
            const y = viewHeight - h;
            const active = step.precipitation > 0.05;
            return (
              <rect
                key={step.time}
                x={x}
                y={y}
                width={barWidth}
                height={h}
                rx={barWidth / 2}
                fill={active ? '#FFC857' : 'rgba(255,255,255,0.25)'}
              />
            );
          })}
        </svg>
      </div>

      <div className="mt-1 flex w-full items-center justify-between text-[11px] font-medium text-white/55 tabular-nums">
        <span>{STRINGS.now}</span>
        {lastStep && <span>{hourLabel(lastStep.epochSeconds, utcOffsetSeconds)}</span>}
      </div>
    </GlassCard>
  );
}
