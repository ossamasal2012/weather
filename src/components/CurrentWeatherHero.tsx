import { LocateFixed, MapPin, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STRINGS } from '../config/strings';
import type { GeoLocation } from '../types/location';
import { liveClock, liveDate, nowEpochSeconds, signedTemp } from '../utils/formatters';
import { conditionForWeatherCode, stringKeyForWeatherCode } from '../utils/weatherCode';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  locationDisplayName: string;
  isCurrentLocation: boolean;
  elevationMeters: number;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  isDay: boolean;
  todayMax: number | null;
  todayMin: number | null;
  unitSuffix: string;
  utcOffsetSeconds: number;
  isRefreshing: boolean;
  onRefresh: () => void;
  onUseCurrentLocation: () => void;
  recentCities: GeoLocation[];
  onSelectCity: (city: GeoLocation) => void;
}

export function CurrentWeatherHero({
  locationDisplayName,
  isCurrentLocation,
  elevationMeters,
  temperature,
  apparentTemperature,
  weatherCode,
  isDay,
  todayMax,
  todayMin,
  unitSuffix,
  utcOffsetSeconds,
  isRefreshing,
  onRefresh,
  onUseCurrentLocation,
  recentCities,
  onSelectCity,
}: CurrentWeatherHeroProps) {
  const [nowEpoch, setNowEpoch] = useState<number>(() => nowEpochSeconds());

  useEffect(() => {
    setNowEpoch(nowEpochSeconds());
    const interval = window.setInterval(() => {
      setNowEpoch(nowEpochSeconds());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [utcOffsetSeconds]);

  const roundedTemp = Math.round(temperature) === 0 ? 0 : Math.round(temperature);
  const condition = conditionForWeatherCode(weatherCode);
  const conditionText = STRINGS[stringKeyForWeatherCode(weatherCode)];
  const dateText = liveDate(nowEpoch, utcOffsetSeconds);
  const clockText = liveClock(nowEpoch, utcOffsetSeconds);
  const roundedElevation = Math.round(elevationMeters);

  return (
    <section
      aria-label={STRINGS.app_name}
      className="animate-hero-reveal flex w-full flex-col justify-end pt-4 pb-2 sm:pt-10 sm:pb-4 lg:pt-14"
    >
      {/* Location row & quiet utility actions */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-white/85 drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)]">
            {isCurrentLocation && (
              <span className="inline-flex items-center gap-1 text-[#FFD26E]">
                <MapPin className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>{STRINGS.current_location_label}</span>
              </span>
            )}
            {isCurrentLocation && <span aria-hidden="true" className="text-white/45">·</span>}
            <span>{dateText}</span>
            <span aria-hidden="true" className="text-white/45">·</span>
            <span className="tabular-nums">{clockText}</span>
            {roundedElevation > 0 && (
              <>
                <span aria-hidden="true" className="text-white/45">·</span>
                <span className="tabular-nums">{roundedElevation} م</span>
              </>
            )}
          </p>

          <h1 className="mt-1.5 text-[28px] leading-[1.14] font-bold tracking-[-0.015em] text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.48)] sm:text-[38px] lg:text-[46px]">
            {locationDisplayName}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onUseCurrentLocation}
            aria-label={STRINGS.cd_my_location}
            className="flex h-11 items-center gap-2 rounded-full border border-white/[0.20] bg-[#090F1A]/38 px-3.5 text-[13px] font-semibold text-white/90 backdrop-blur-xl transition-colors duration-150 hover:border-white/[0.35] hover:bg-[#090F1A]/58 hover:text-white active:bg-white/[0.20] sm:h-10 sm:px-4"
          >
            <LocateFixed className="h-4 w-4 shrink-0 text-[#F6C453]" strokeWidth={2} aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">{STRINGS.use_my_location}</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label={STRINGS.cd_refresh}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.20] bg-[#090F1A]/38 text-white/90 backdrop-blur-xl transition-colors duration-150 hover:border-white/[0.35] hover:bg-[#090F1A]/58 hover:text-white active:bg-white/[0.20] disabled:opacity-50 sm:h-10 sm:w-10"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Monumental optical temperature readout + atmospheric condition summary */}
      <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4 sm:mt-8">
        <div
          dir="ltr"
          className="flex items-start leading-none text-white drop-shadow-[0_8px_32px_rgba(3,8,20,0.48)] select-none"
        >
          <span className="text-[88px] leading-[0.84] font-extralight tracking-[-0.045em] tabular-nums sm:text-[118px] lg:text-[140px]">
            {roundedTemp}
          </span>
          <span className="mt-1 text-[42px] leading-none font-extralight text-white/90 sm:mt-2 sm:text-[54px] lg:text-[62px]">
            {unitSuffix}
          </span>
        </div>

        <div className="flex flex-col pb-1.5 sm:pb-2.5">
          <div className="flex items-center gap-2.5">
            <WeatherIcon condition={condition} isDay={isDay} size={46} />
            <p className="text-[22px] leading-tight font-semibold text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] sm:text-[26px]">
              {conditionText}
            </p>
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] font-medium text-white/90 tabular-nums drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)] sm:text-[15px]">
            <span>
              {STRINGS.feels_like}{' '}
              <strong className="font-semibold text-white">
                {signedTemp(apparentTemperature, unitSuffix)}
              </strong>
            </span>
            {todayMax !== null && todayMin !== null && (
              <>
                <span aria-hidden="true" className="text-white/45">·</span>
                <span>
                  العظمى{' '}
                  <strong className="font-semibold text-white">
                    {signedTemp(todayMax, unitSuffix)}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-white/45">/</span>
                <span>
                  الصغرى{' '}
                  <strong className="font-semibold text-white/90">
                    {signedTemp(todayMin, unitSuffix)}
                  </strong>
                </span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Subtle one-tap recent cities bar (unboxed typographic links, zero pill clutter) */}
      {recentCities.length > 0 && (
        <div
          aria-label={STRINGS.recent_searches}
          className="no-scrollbar mt-6 flex items-center gap-1 overflow-x-auto text-[13px] font-medium drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]"
        >
          <span className="me-1.5 shrink-0 text-white/60">مدن أخرى:</span>
          {recentCities.slice(0, 5).map((city, idx) => (
            <span
              key={`${city.id}-${city.latitude}-${city.longitude}`}
              className="flex shrink-0 items-center"
            >
              {idx > 0 && (
                <span aria-hidden="true" className="px-1.5 text-white/35">
                  ·
                </span>
              )}
              <button
                type="button"
                onClick={() => onSelectCity(city)}
                className="min-h-[36px] shrink-0 rounded-md px-1.5 text-white/80 transition-colors hover:text-[#FFD26E] hover:underline hover:underline-offset-4 whitespace-nowrap"
              >
                {city.name}
              </button>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
