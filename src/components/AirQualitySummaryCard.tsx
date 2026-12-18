import { ArrowLeft, Wind } from 'lucide-react';
import { useId } from 'react';
import { STRINGS } from '../config/strings';
import {
  US_AQI_META,
  getDominantUsPollutant,
  usAqiCategoryFromValue,
  type HourlyAirQualityEntry,
} from '../types/airQuality';
import { usAqiHexColor } from '../utils/weatherMetrics';
import { GlassCard } from './GlassCard';

interface AirQualitySummaryCardProps {
  entry: HourlyAirQualityEntry | null;
  onClick: () => void;
}

export function AirQualitySummaryCard({ entry, onClick }: AirQualitySummaryCardProps) {
  const uid = useId();
  const usAqi = entry?.usAqi ?? null;
  const meta = usAqi !== null ? US_AQI_META[usAqiCategoryFromValue(usAqi)] : null;
  const dominant = entry ? getDominantUsPollutant(entry) : null;

  const fraction = usAqi !== null ? Math.max(0, Math.min(1, usAqi / 300)) : 0;
  const markerX = Math.max(6, Math.min(294, fraction * 300));
  const gradId = `aqi-sum-${uid}`;
  const accentHex = usAqi !== null ? usAqiHexColor(usAqi) : '#94A3B8';

  return (
    <GlassCard onClick={onClick} ariaLabel={STRINGS.air_quality}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
          <Wind className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>{STRINGS.air_quality}</span>
        </div>
        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-white/70">
          <span>التفاصيل</span>
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>

      {usAqi !== null && meta ? (
        <div className="mt-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span
                dir="ltr"
                className={`text-[32px] leading-none font-bold tabular-nums ${meta.textClass}`}
              >
                {usAqi}
              </span>
              <span className="text-[18px] font-semibold text-white">
                {STRINGS[meta.labelKey]}
              </span>
            </div>
            {dominant && (
              <span className="text-[12px] font-medium text-white/60">
                {STRINGS.dominant_pollutant}:{' '}
                <strong dir="ltr" className="inline-block font-semibold text-white/85">
                  {dominant.name}
                </strong>
              </span>
            )}
          </div>

          <div dir="ltr" className="mt-3 w-full">
            <svg viewBox="0 0 360 16" aria-hidden="true" className="block h-auto w-full">
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4ADE80" />
                  <stop offset="22%" stopColor="#F6C453" />
                  <stop offset="44%" stopColor="#FB923C" />
                  <stop offset="66%" stopColor="#F87171" />
                  <stop offset="86%" stopColor="#C084FC" />
                  <stop offset="100%" stopColor="#FB7185" />
                </linearGradient>
              </defs>
              <rect x="0" y="5" width="360" height="6" rx="3" fill={`url(#${gradId})`} />
              <circle
                cx={Math.max(7, Math.min(353, (markerX / 300) * 360))}
                cy="8"
                r="5.2"
                fill="#FFFFFF"
                stroke={accentHex}
                strokeWidth="2.4"
              />
            </svg>
          </div>

          <p className="mt-2.5 text-[13px] leading-[1.6] text-white/75">
            {STRINGS[meta.adviceKey]}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-[13px] text-white/65">
          افتح الصفحة لعرض مؤشرات جودة الهواء والملوثات
        </p>
      )}
    </GlassCard>
  );
}
