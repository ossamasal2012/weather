import { ArrowLeft, Compass, LocateFixed, Search } from 'lucide-react';
import { useMemo } from 'react';
import { AirQualitySummaryCard } from '../components/AirQualitySummaryCard';
import { AtmosphereInstruments } from '../components/AtmosphereInstruments';
import { CurrentWeatherHero } from '../components/CurrentWeatherHero';
import { DailyForecastList } from '../components/DailyForecastList';
import { GlassCard } from '../components/GlassCard';
import { HourlyForecastRow } from '../components/HourlyForecastRow';
import { NowcastPrecipChart } from '../components/NowcastPrecipChart';
import { SunMoonCard } from '../components/SunMoonCard';
import { STRINGS, type StringKey } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import { preferences } from '../services/preferences';
import { getCurrentAirQuality } from '../types/airQuality';
import { getLocationDisplayName, type GeoLocation } from '../types/location';
import { closestHourlyTo } from '../types/weather';
import { parseEpochSeconds } from '../utils/formatters';
import { convertTemperature, temperatureSuffix } from '../utils/unitConverters';
import { QUICK_CITIES, locationsMatch } from '../utils/weatherMetrics';

interface HomeScreenProps {
  onSearchClick: () => void;
  onAirQualityClick: () => void;
  onAdvancedDetailsClick: () => void;
}

export function HomeScreen({
  onSearchClick,
  onAirQualityClick,
  onAdvancedDetailsClick,
}: HomeScreenProps) {
  const { uiState, refresh, selectLocation, useCurrentLocation } = useWeather();
  const {
    weather,
    location,
    airQuality,
    isLoading,
    temperatureUnit,
    windUnit,
    precipitationUnit,
  } = uiState;

  const recentCities = useMemo(() => {
    return preferences.getRecentSearches().filter((city) => !locationsMatch(city, location));
  }, [location]);

  if (!weather && isLoading) {
    return <HomeSkeleton />;
  }

  if (!weather) {
    return (
      <EmptyStateMessage
        permanentlyDenied={uiState.locationPermissionPermanentlyUnavailable}
        errorKey={uiState.errorKey}
        onSearchClick={onSearchClick}
        onRetryLocation={() => {
          void useCurrentLocation();
        }}
        onSelectCity={selectLocation}
      />
    );
  }

  const today = weather.daily[0] ?? null;
  const nowEpoch = parseEpochSeconds(weather.current.time, weather.utcOffsetSeconds);
  const unitSuffix = temperatureSuffix(temperatureUnit);
  const currentAirQuality = getCurrentAirQuality(airQuality);
  const locationDisplayName = location
    ? getLocationDisplayName(location) || STRINGS.current_location_label
    : STRINGS.current_location_label;

  const temperature = convertTemperature(weather.current.temperature, temperatureUnit);
  const apparent = convertTemperature(weather.current.apparentTemperature, temperatureUnit);
  const todayMax = today ? convertTemperature(today.temperatureMax, temperatureUnit) : null;
  const todayMin = today ? convertTemperature(today.temperatureMin, temperatureUnit) : null;

  const upcomingMinutely = weather.minutely15.filter((step) => step.epochSeconds >= nowEpoch - 900);
  const upcomingHours = weather.hourly
    .filter((entry) => entry.epochSeconds >= nowEpoch - 1800)
    .slice(0, 24);
  const currentHourEntry = closestHourlyTo(weather.hourly, nowEpoch);

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-4 sm:px-6 lg:px-8">
      <CurrentWeatherHero
        locationDisplayName={locationDisplayName}
        isCurrentLocation={Boolean(location?.isCurrentLocation)}
        elevationMeters={weather.elevationMeters}
        temperature={temperature}
        apparentTemperature={apparent}
        weatherCode={weather.current.weatherCode}
        isDay={weather.current.isDay}
        todayMax={todayMax}
        todayMin={todayMin}
        unitSuffix={unitSuffix}
        utcOffsetSeconds={weather.utcOffsetSeconds}
        isRefreshing={isLoading}
        onRefresh={refresh}
        onUseCurrentLocation={() => {
          void useCurrentLocation();
        }}
        recentCities={recentCities}
        onSelectCity={selectLocation}
      />

      <div className="mt-6 flex flex-col gap-5 sm:mt-8">
        <NowcastPrecipChart
          steps={upcomingMinutely}
          utcOffsetSeconds={weather.utcOffsetSeconds}
          precipUnit={precipitationUnit}
        />

        <HourlyForecastRow
          hours={upcomingHours}
          utcOffsetSeconds={weather.utcOffsetSeconds}
          nowEpoch={nowEpoch}
          tempUnit={temperatureUnit}
          windUnit={windUnit}
          unitSuffix={unitSuffix}
        />

        {/* Balanced asymmetric forecast & atmospheric observatory grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <DailyForecastList
              days={weather.daily}
              utcOffsetSeconds={weather.utcOffsetSeconds}
              currentTempC={weather.current.temperature}
              tempUnit={temperatureUnit}
              windUnit={windUnit}
              precipUnit={precipitationUnit}
              unitSuffix={unitSuffix}
            />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7">
            {today && (
              <SunMoonCard
                sunriseIso={today.sunrise}
                sunsetIso={today.sunset}
                nowEpochSeconds={nowEpoch}
                sunriseEpochSeconds={parseEpochSeconds(today.sunrise, weather.utcOffsetSeconds)}
                sunsetEpochSeconds={parseEpochSeconds(today.sunset, weather.utcOffsetSeconds)}
                daylightDurationSeconds={today.daylightDuration}
                moonPhaseFraction={today.moonPhase}
              />
            )}

            <AirQualitySummaryCard entry={currentAirQuality} onClick={onAirQualityClick} />

            <AtmosphereInstruments
              windSpeedKmh={weather.current.windSpeed}
              windGustsKmh={weather.current.windGusts}
              windDirectionDeg={weather.current.windDirection}
              windUnit={windUnit}
              uvIndex={currentHourEntry?.uvIndex ?? 0}
              uvIndexMax={today?.uvIndexMax ?? currentHourEntry?.uvIndex ?? 0}
              pressureMsl={weather.current.pressureMsl}
              hourly={weather.hourly}
              nowEpoch={nowEpoch}
              humidity={weather.current.relativeHumidity}
              dewPointC={currentHourEntry?.dewPoint ?? 0}
              tempUnit={temperatureUnit}
              unitSuffix={unitSuffix}
              visibilityMeters={currentHourEntry?.visibility ?? null}
              cloudCover={weather.current.cloudCover}
              cloudLow={currentHourEntry?.cloudCoverLow ?? 0}
              cloudMid={currentHourEntry?.cloudCoverMid ?? 0}
              cloudHigh={currentHourEntry?.cloudCoverHigh ?? 0}
            />

            <GlassCard onClick={onAdvancedDetailsClick} ariaLabel={STRINGS.view_all_details}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F6C453]/14 text-[#F6C453]">
                    <Compass className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-semibold text-white">
                      {STRINGS.view_all_details}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-white/65">
                      الرياح على 180 م · حرارة ورطوبة التربة · الإشعاع الشمسي · مؤشرات العواصف
                    </p>
                  </div>
                </div>
                <ArrowLeft className="h-5 w-5 shrink-0 text-white/75" strokeWidth={2} aria-hidden="true" />
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      <footer className="mt-10 w-full text-center text-[12px] font-medium text-white/55">
        {STRINGS.copyright}
      </footer>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div
      role="status"
      aria-label={STRINGS.locating}
      className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-4 pt-10 sm:px-6 lg:px-8 lg:pt-16"
    >
      <div className="animate-skeleton h-4 w-48 rounded-full bg-white/18" />
      <div className="animate-skeleton mt-3 h-11 w-64 rounded-2xl bg-white/20" />
      <div className="mt-8 flex items-end gap-6">
        <div className="animate-skeleton h-28 w-40 rounded-3xl bg-white/20 sm:h-36 sm:w-52" />
        <div className="flex flex-col gap-3 pb-2">
          <div className="animate-skeleton h-7 w-40 rounded-xl bg-white/18" />
          <div className="animate-skeleton h-4 w-56 rounded-full bg-white/14" />
        </div>
      </div>
      <div className="animate-skeleton glass-panel mt-12 h-64 w-full" />
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="animate-skeleton glass-panel h-80 lg:col-span-5" />
        <div className="animate-skeleton glass-panel h-80 lg:col-span-7" />
      </div>
      <span className="sr-only">{STRINGS.locating}</span>
    </div>
  );
}

interface EmptyStateMessageProps {
  permanentlyDenied: boolean;
  errorKey: StringKey | null;
  onSearchClick: () => void;
  onRetryLocation: () => void;
  onSelectCity: (city: GeoLocation) => void;
}

function EmptyStateMessage({
  permanentlyDenied,
  errorKey,
  onSearchClick,
  onRetryLocation,
  onSelectCity,
}: EmptyStateMessageProps) {
  let message: string = STRINGS.location_permission_message;
  if (permanentlyDenied) {
    message = STRINGS.location_permission_denied;
  } else if (errorKey) {
    message = STRINGS[errorKey];
  }

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-lg">
        <GlassCard strong className="p-7 text-center sm:p-9">
          <h1 className="text-[32px] leading-tight font-bold tracking-[-0.015em] text-white sm:text-[38px]">
            {STRINGS.app_name}
          </h1>
          <p className="mt-3 text-[15px] leading-[1.7] text-white/82">{message}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onSearchClick}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#F6C453] px-6 text-[14px] font-bold text-[#111622] transition-colors hover:bg-[#FFD26E]"
            >
              <Search className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              <span>{STRINGS.search_title}</span>
            </button>
            {!permanentlyDenied && (
              <button
                type="button"
                onClick={onRetryLocation}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/28 bg-white/[0.08] px-5 text-[14px] font-semibold text-white transition-colors hover:border-white/45 hover:bg-white/[0.16]"
              >
                <LocateFixed className="h-4 w-4 text-[#F6C453]" strokeWidth={2} aria-hidden="true" />
                <span>{STRINGS.use_my_location}</span>
              </button>
            )}
          </div>

          <div className="mt-7 border-t border-white/[0.12] pt-5">
            <p className="text-[12px] font-semibold text-white/60">أو اختر مدينة مباشرة</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {QUICK_CITIES.slice(0, 6).map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city)}
                  className="min-h-[38px] rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 text-[13px] font-medium text-white/90 transition-colors hover:border-[#F6C453]/55 hover:bg-white/[0.14] hover:text-white"
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      <footer className="mt-10 w-full text-center text-[12px] font-medium text-white/55">
        {STRINGS.copyright}
      </footer>
    </div>
  );
}
