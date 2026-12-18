import { ArrowRight } from 'lucide-react';
import { useId } from 'react';
import { GlassCard } from '../components/GlassCard';
import { STRINGS } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import {
  EU_AQI_META,
  US_AQI_META,
  europeanAqiCategoryFromValue,
  getCurrentAirQuality,
  getDominantUsPollutant,
  usAqiCategoryFromValue,
  type HourlyAirQualityEntry,
} from '../types/airQuality';
import { getLocationDisplayName } from '../types/location';
import { hourLabel, nowEpochSeconds } from '../utils/formatters';

interface AirQualityScreenProps {
  onBack: () => void;
}

export function AirQualityScreen({ onBack }: AirQualityScreenProps) {
  const { uiState } = useWeather();
  const { airQuality, location } = uiState;
  const current = getCurrentAirQuality(airQuality);
  const locationLabel = location ? getLocationDisplayName(location) : '';

  const usAqi = current?.usAqi ?? null;
  const usMeta = usAqi !== null ? US_AQI_META[usAqiCategoryFromValue(usAqi)] : null;
  const dominantPollutant = current ? getDominantUsPollutant(current) : null;

  const euAqi = current?.europeanAqi ?? null;
  const euMeta = euAqi !== null ? EU_AQI_META[europeanAqiCategoryFromValue(euAqi)] : null;

  const nowEpoch = nowEpochSeconds();
  const upcomingAqi = airQuality
    ? airQuality.hourly
        .filter((entry) => entry.epochSeconds > nowEpoch)
        .filter((_entry, index) => index % 6 === 0)
        .slice(0, 28)
    : [];

  return (
    <div className="min-h-dvh w-full bg-[#0A3B93]">
      <div className="mx-auto flex w-full max-w-3xl flex-col px-4 pt-3 pb-12 sm:px-6">
        <header className="flex w-full items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            aria-label={STRINGS.cd_back}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors duration-150 hover:bg-white/[0.14]"
          >
            <ArrowRight className="h-5 w-5" strokeWidth={2} />
          </button>
          <h1 className="truncate text-[22px] font-semibold leading-[29px] text-white">
            {locationLabel ? `${STRINGS.air_quality} — ${locationLabel}` : STRINGS.air_quality}
          </h1>
        </header>

        <div className="mt-4 flex flex-col gap-4">
          {!current || !airQuality ? (
            <GlassCard>
              <p className="w-full py-4 text-center text-[14px] text-white/78">
                {STRINGS.loading}
              </p>
            </GlassCard>
          ) : (
            <>
              {usAqi !== null && usMeta && (
                <GlassCard strong>
                  <div className="flex w-full flex-col items-center text-center">
                    <h2 className="text-[16px] font-semibold text-white/78">
                      {STRINGS.aqi_us_index}
                    </h2>
                    <p
                      dir="ltr"
                      className={`mt-1 text-[52px] font-bold leading-[58px] tabular-nums ${usMeta.textClass}`}
                    >
                      {usAqi}
                    </p>
                    <p className="text-[22px] font-semibold text-white">
                      {STRINGS[usMeta.labelKey]}
                    </p>

                    <div className="mt-3 w-full">
                      <AqiBar value={usAqi} maxValue={500} />
                    </div>

                    <p className="mt-4 text-[14px] leading-[22px] text-white/80">
                      {STRINGS[usMeta.adviceKey]}
                    </p>

                    {dominantPollutant && (
                      <p className="mt-2 text-[12px] font-medium text-white/60">
                        {STRINGS.dominant_pollutant}:{' '}
                        <span dir="ltr" className="inline-block">
                          {dominantPollutant.name}
                        </span>
                      </p>
                    )}
                  </div>
                </GlassCard>
              )}

              {euAqi !== null && euMeta && (
                <GlassCard>
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[16px] font-semibold text-white/78">
                        {STRINGS.aqi_eu_index}
                      </h2>
                      <p className="mt-0.5 text-[14px] text-white">{STRINGS[euMeta.labelKey]}</p>
                    </div>
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${euMeta.bgClass}`}
                    >
                      <span className="text-[16px] font-semibold text-white tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                        {euAqi}
                      </span>
                    </div>
                  </div>
                </GlassCard>
              )}

              <GlassCard>
                <h2 className="text-[16px] font-semibold text-white/78">
                  {STRINGS.dominant_pollutant}
                </h2>
                <div className="mt-3 divide-y divide-white/[0.20]">
                  <PollutantRow label={STRINGS.pollutant_pm25} value={current.pm2_5} unit="µg/m³" />
                  <PollutantRow label={STRINGS.pollutant_pm10} value={current.pm10} unit="µg/m³" />
                  <PollutantRow label={STRINGS.pollutant_o3} value={current.ozone} unit="µg/m³" />
                  <PollutantRow
                    label={STRINGS.pollutant_no2}
                    value={current.nitrogenDioxide}
                    unit="µg/m³"
                  />
                  <PollutantRow
                    label={STRINGS.pollutant_so2}
                    value={current.sulphurDioxide}
                    unit="µg/m³"
                  />
                  <PollutantRow
                    label={STRINGS.pollutant_co}
                    value={current.carbonMonoxide}
                    unit="µg/m³"
                  />
                  <PollutantRow label={STRINGS.pollutant_dust} value={current.dust} unit="µg/m³" />
                  <PollutantRow
                    label={STRINGS.pollutant_co2}
                    value={current.carbonDioxide}
                    unit="ppm"
                  />
                  <PollutantRow
                    label={STRINGS.pollutant_methane}
                    value={current.methane}
                    unit="µg/m³"
                  />
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="text-[16px] font-semibold text-white/78">
                  {STRINGS.aqi_forecast_7d}
                </h2>
                <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto py-1">
                  {upcomingAqi.map((entry) => (
                    <ForecastAqiItem
                      key={entry.time}
                      entry={entry}
                      utcOffsetSeconds={airQuality.utcOffsetSeconds}
                    />
                  ))}
                </div>
              </GlassCard>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PollutantRow({
  label,
  value,
  unit,
}: {
  label: string;
  value: number | null;
  unit: string;
}) {
  if (value === null) return null;
  const formatted = Math.round(value * 10) / 10;
  return (
    <div className="flex w-full items-center justify-between gap-3 py-2 text-[14px]">
      <span className="text-white/78">{label}</span>
      <span dir="ltr" className="shrink-0 font-medium text-white tabular-nums">
        {formatted} {unit}
      </span>
    </div>
  );
}

function AqiBar({ value, maxValue }: { value: number; maxValue: number }) {
  const uid = useId();
  const gradId = `aqi-scale-${uid}`;
  const fraction = Math.max(0, Math.min(1, value / maxValue));
  const width = 400;
  const height = 16;
  const markerWidth = 4;
  const markerX = Math.max(0, Math.min(width - markerWidth, fraction * width - markerWidth / 2));

  return (
    <div dir="ltr" className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-4 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4CAF50" />
            <stop offset="20%" stopColor="#FFC107" />
            <stop offset="40%" stopColor="#FF9800" />
            <stop offset="60%" stopColor="#F4511E" />
            <stop offset="80%" stopColor="#8E24AA" />
            <stop offset="100%" stopColor="#7E0023" />
          </linearGradient>
        </defs>
        <rect x={0} y={4} width={width} height={8} rx={4} fill={`url(#${gradId})`} />
        <rect x={markerX} y={1} width={markerWidth} height={14} rx={2} fill="#FFFFFF" />
      </svg>
    </div>
  );
}

function ForecastAqiItem({
  entry,
  utcOffsetSeconds,
}: {
  entry: HourlyAirQualityEntry;
  utcOffsetSeconds: number;
}) {
  if (entry.usAqi === null) return null;
  const meta = US_AQI_META[usAqiCategoryFromValue(entry.usAqi)];

  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-2 text-center">
      <span className="whitespace-nowrap text-[11px] font-medium text-white/60 tabular-nums">
        {hourLabel(entry.epochSeconds, utcOffsetSeconds)}
      </span>
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full ${meta.bgClass}`}
      >
        <span className="text-[12px] font-semibold text-white tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
          {entry.usAqi}
        </span>
      </div>
    </div>
  );
}
