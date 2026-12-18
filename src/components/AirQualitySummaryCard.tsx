import { ChevronLeft } from 'lucide-react';
import { STRINGS } from '../config/strings';
import { US_AQI_META, usAqiCategoryFromValue } from '../types/airQuality';
import { GlassCard } from './GlassCard';

interface AirQualitySummaryCardProps {
  usAqi: number | null;
  onClick: () => void;
}

export function AirQualitySummaryCard({ usAqi, onClick }: AirQualitySummaryCardProps) {
  const category = usAqi !== null ? usAqiCategoryFromValue(usAqi) : null;
  const meta = category ? US_AQI_META[category] : null;

  return (
    <GlassCard onClick={onClick} ariaLabel={STRINGS.air_quality}>
      <div className="flex w-full items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-semibold leading-[22px] text-white/78">
            {STRINGS.air_quality}
          </p>
          {usAqi !== null && meta ? (
            <div className="mt-1 flex items-center gap-2">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.bgClass}`} aria-hidden="true" />
              <span className="truncate text-[22px] font-semibold leading-[29px] text-white tabular-nums">
                {usAqi} · {STRINGS[meta.labelKey]}
              </span>
            </div>
          ) : (
            <p className="mt-1 text-[22px] font-semibold leading-[29px] text-white">—</p>
          )}
        </div>
        <ChevronLeft className="h-5 w-5 shrink-0 text-white/55" aria-hidden="true" />
      </div>
    </GlassCard>
  );
}
