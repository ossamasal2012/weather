import { CalendarDays, ChevronDown, Droplets } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { STRINGS } from '../config/strings';
import type {
  DailyEntry,
  PrecipitationUnit,
  TemperatureUnit,
  WindUnit,
} from '../types/weather';
import {
  clockTime,
  dayName,
  parseEpochSeconds,
  shortDayMonth,
  signedTemp,
} from '../utils/formatters';
import {
  convertPrecipitation,
  convertTemperature,
  convertWindSpeed,
  precipitationUnitLabel,
  windUnitLabel,
} from '../utils/unitConverters';
import { conditionForWeatherCode, stringKeyForWeatherCode } from '../utils/weatherCode';
import { getMoonPhaseLabel } from '../utils/weatherMetrics';
import { GlassCard } from './GlassCard';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastListProps {
  days: DailyEntry[];
  utcOffsetSeconds: number;
  currentTempC: number;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
  precipUnit: PrecipitationUnit;
  unitSuffix: string;
}

export function DailyForecastList({
  days,
  utcOffsetSeconds,
  currentTempC,
  tempUnit,
  windUnit,
  precipUnit,
  unitSuffix,
}: DailyForecastListProps) {
  const uid = useId();
  const [showAll, setShowAll] = useState(false);
  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  const visibleDays = useMemo(
    () => (showAll ? days : days.slice(0, 7)),
    [days, showAll]
  );

  const { globalMin, globalMax } = useMemo(() => {
    if (visibleDays.length === 0) return { globalMin: 0, globalMax: 1 };
    let min = Infinity;
    let max = -Infinity;
    for (const d of visibleDays) {
      if (d.temperatureMin < min) min = d.temperatureMin;
      if (d.temperatureMax > max) max = d.temperatureMax;
    }
    if (max - min < 1) {
      min -= 0.5;
      max += 0.5;
    }
    return { globalMin: min, globalMax: max };
  }, [visibleDays]);

  if (days.length === 0) return null;

  const span = Math.max(0.001, globalMax - globalMin);
  const windLabel = windUnitLabel(windUnit);
  const precipLabel = precipitationUnitLabel(precipUnit);
  const hasExtended = days.length > 7;

  return (
    <GlassCard as="section" ariaLabel={STRINGS.daily_forecast} noPadding className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 sm:px-6 sm:pt-6">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
          <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <h2>{STRINGS.daily_forecast}</h2>
        </div>

        {hasExtended && (
          <div
            role="tablist"
            aria-label="مدة التوقعات"
            className="flex items-center rounded-xl border border-white/[0.12] bg-black/25 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!showAll}
              onClick={() => setShowAll(false)}
              className={`min-h-[30px] rounded-lg px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                !showAll ? 'bg-[#F6C453] text-[#111622]' : 'text-white/70 hover:text-white'
              }`}
            >
              7 أيام
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showAll}
              onClick={() => setShowAll(true)}
              className={`min-h-[30px] rounded-lg px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                showAll ? 'bg-[#F6C453] text-[#111622]' : 'text-white/70 hover:text-white'
              }`}
            >
              {days.length} يوماً
            </button>
          </div>
        )}
      </div>

      <ul className="divide-y divide-white/[0.09] px-3 pb-3 sm:px-4">
        {visibleDays.map((day, idx) => {
          const isExpanded = expandedDate === day.date;
          const epoch = parseEpochSeconds(`${day.date}T12:00:00`, utcOffsetSeconds);
          const title =
            idx === 0
              ? STRINGS.today
              : idx === 1
                ? STRINGS.tomorrow
                : dayName(epoch, utcOffsetSeconds);
          const dateShort = shortDayMonth(epoch, utcOffsetSeconds);

          const lowDisplay = signedTemp(convertTemperature(day.temperatureMin, tempUnit), unitSuffix);
          const highDisplay = signedTemp(convertTemperature(day.temperatureMax, tempUnit), unitSuffix);
          const feelsLow = signedTemp(
            convertTemperature(day.apparentTemperatureMin, tempUnit),
            unitSuffix
          );
          const feelsHigh = signedTemp(
            convertTemperature(day.apparentTemperatureMax, tempUnit),
            unitSuffix
          );

          const precipProb = day.precipitationProbabilityMax ?? 0;
          const startFrac = (day.temperatureMin - globalMin) / span;
          const endFrac = (day.temperatureMax - globalMin) / span;
          const barW = Math.max(8, (endFrac - startFrac) * 120);
          const barX = Math.min(120 - barW, Math.max(0, startFrac * 120));

          const clampedNow = Math.max(day.temperatureMin, Math.min(day.temperatureMax, currentTempC));
          const nowFrac = (clampedNow - globalMin) / span;
          const nowX = Math.min(116, Math.max(4, nowFrac * 120));

          const gradId = `thermal-bar-${uid}-${idx}`;

          return (
            <li key={day.date}>
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setExpandedDate(isExpanded ? null : day.date)}
                className="flex min-h-[54px] w-full items-center gap-2 rounded-xl px-2 py-2.5 text-start transition-colors hover:bg-white/[0.06] sm:gap-3 sm:px-2.5"
              >
                {/* Day & short date */}
                <div className="w-[74px] shrink-0 sm:w-[84px]">
                  <p className={`truncate text-[14px] ${idx === 0 ? 'font-bold text-white' : 'font-semibold text-white/90'}`}>
                    {title}
                  </p>
                  <p className="text-[11px] font-medium text-white/55 tabular-nums">{dateShort}</p>
                </div>

                {/* Condition icon + precip chance */}
                <div className="flex w-[42px] shrink-0 flex-col items-center justify-center">
                  <WeatherIcon
                    condition={conditionForWeatherCode(day.weatherCode)}
                    isDay
                    size={26}
                  />
                  {precipProb > 0 && (
                    <span className="mt-0.5 flex items-center gap-0.5 text-[10px] leading-none font-semibold text-[#7DD3FC] tabular-nums">
                      <Droplets className="h-2.5 w-2.5" strokeWidth={2.3} aria-hidden="true" />
                      {precipProb}%
                    </span>
                  )}
                </div>

                {/* Low temp + SVG thermal spectrum range bar + High temp */}
                <div dir="ltr" className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-2.5">
                  <span className="w-8 text-right text-[13px] font-medium text-white/65 tabular-nums">
                    {lowDisplay}
                  </span>

                  <svg
                    width="120"
                    height="12"
                    viewBox="0 0 120 12"
                    aria-hidden="true"
                    className="h-3 w-[72px] shrink-0 sm:w-[96px] xl:w-[112px]"
                  >
                    <defs>
                      <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="0">
                        <stop offset="0%" stopColor="#5CC8FF" />
                        <stop offset="38%" stopColor="#7CE8B8" />
                        <stop offset="72%" stopColor="#F6C453" />
                        <stop offset="100%" stopColor="#FF7B61" />
                      </linearGradient>
                    </defs>
                    <rect x="0" y="3.5" width="120" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
                    <rect x={barX} y="3.5" width={barW} height="5" rx="2.5" fill={`url(#${gradId})`} />
                    {idx === 0 && (
                      <circle
                        cx={nowX}
                        cy="6"
                        r="4"
                        fill="#FFFFFF"
                        stroke="#080D16"
                        strokeWidth="1.6"
                      />
                    )}
                  </svg>

                  <span className="w-8 text-left text-[13px] font-semibold text-white tabular-nums">
                    {highDisplay}
                  </span>
                </div>

                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-white/50 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-[#F6C453]' : ''
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

              {isExpanded && (
                <div className="mb-2 border-t border-white/[0.07] px-3 pt-3 pb-2 text-[12px] text-white/80">
                  <p className="mb-2.5 text-[13px] font-medium text-white">
                    {STRINGS[stringKeyForWeatherCode(day.weatherCode)]}
                  </p>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                    <div>
                      <dt className="text-[11px] text-white/55">{STRINGS.feels_like}</dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        {feelsHigh} / {feelsLow}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-white/55">{STRINGS.wind}</dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        {Math.round(convertWindSpeed(day.windSpeedMax, windUnit))} {windLabel}
                        {day.windGustsMax > day.windSpeedMax && (
                          <span className="font-normal text-white/60">
                            {' '}
                            (هبّات {Math.round(convertWindSpeed(day.windGustsMax, windUnit))})
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-white/55">{STRINGS.precip_amount}</dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        <span dir="ltr" className="inline-block">
                          {convertPrecipitation(day.precipitationSum, precipUnit).toFixed(
                            precipLabel === 'إنش' ? 2 : 1
                          )}{' '}
                          {precipLabel}
                        </span>
                        {day.precipitationHours > 0 && (
                          <span className="font-normal text-white/60">
                            {' '}
                            · {Math.round(day.precipitationHours)} س
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-white/55">{STRINGS.uv_index}</dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        {day.uvIndexMax.toFixed(1)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-white/55">
                        {STRINGS.sunrise} / {STRINGS.sunset}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        {clockTime(day.sunrise)} · {clockTime(day.sunset)}
                      </dd>
                    </div>
                    {day.moonPhase !== null && (
                      <div>
                        <dt className="text-[11px] text-white/55">{STRINGS.moon_phase}</dt>
                        <dd className="mt-0.5 font-semibold text-white">
                          {getMoonPhaseLabel(day.moonPhase)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </GlassCard>
  );
}
