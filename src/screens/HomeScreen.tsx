import {
  ArrowLeft,
  Droplet,
  Droplets,
  Eye,
  Gauge,
  RefreshCw,
  Settings,
  Thermometer,
  Wind,
} from 'lucide-react';
import { AirQualitySummaryCard } from '../components/AirQualitySummaryCard';
import { CurrentWeatherHero } from '../components/CurrentWeatherHero';
import { DailyForecastList } from '../components/DailyForecastList';
import { DetailStatCard } from '../components/DetailStatCard';
import { GlassCard } from '../components/GlassCard';
import { HourlyForecastRow } from '../components/HourlyForecastRow';
import { NowcastPrecipChart } from '../components/NowcastPrecipChart';
import { SunMoonCard } from '../components/SunMoonCard';
import { MyLocationIconButton, SearchIconButton } from '../components/TopLocationBar';
import { WeatherBackground } from '../components/background/WeatherBackground';
import { STRINGS, type StringKey } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import { getCurrentAirQuality } from '../types/airQuality';
import { getLocationDisplayName } from '../types/location';
import { TimeOfDay, WeatherCondition, closestHourlyTo } from '../types/weather';
import { parseEpochSeconds, signedTemp } from '../utils/formatters';
import {
  convertTemperature,
  convertWindSpeed,
  temperatureSuffix,
  windUnitLabel,
} from '../utils/unitConverters';
import {
  conditionForWeatherCode,
  getTimeOfDay,
  getTimeOfDayFromIsDay,
} from '../utils/weatherCode';

interface HomeScreenProps {
  onSearchClick: () => void;
  onAirQualityClick: () => void;
  onAdvancedDetailsClick: () => void;
  onSettingsClick: () => void;
}

export function HomeScreen({
  onSearchClick,
  onAirQualityClick,
  onAdvancedDetailsClick,
  onSettingsClick,
}: HomeScreenProps) {
  const { uiState, refresh, useCurrentLocation } = useWeather();
  const { weather, location, airQuality, isLoading, temperatureUnit, windUnit } = uiState;

  const today = weather?.daily[0] ?? null;
  const nowEpoch = weather
    ? parseEpochSeconds(weather.current.time, weather.utcOffsetSeconds)
    : 0;

  let condition: WeatherCondition | null = WeatherCondition.CLEAR;
  let timeOfDay: TimeOfDay | null = TimeOfDay.DAY;

  if (weather) {
    condition = conditionForWeatherCode(weather.current.weatherCode);
    if (today) {
      const sunriseEpoch = parseEpochSeconds(today.sunrise, weather.utcOffsetSeconds);
      const sunsetEpoch = parseEpochSeconds(today.sunset, weather.utcOffsetSeconds);
      if (nowEpoch > 0 && sunriseEpoch > 0 && sunsetEpoch > 0) {
        timeOfDay = getTimeOfDay(nowEpoch, sunriseEpoch, sunsetEpoch);
      } else {
        timeOfDay = getTimeOfDayFromIsDay(weather.current.isDay);
      }
    } else {
      timeOfDay = getTimeOfDayFromIsDay(weather.current.isDay);
    }
  } else if (isLoading) {
    condition = null;
    timeOfDay = null;
  }

  const unitSuffix = temperatureSuffix(temperatureUnit);
  const currentAirQuality = getCurrentAirQuality(airQuality);
  const locationDisplayName = location
    ? getLocationDisplayName(location) || STRINGS.current_location_label
    : STRINGS.current_location_label;

  return (
    <div className="relative min-h-dvh w-full">
      <WeatherBackground condition={condition} timeOfDay={timeOfDay} />

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pt-3 pb-12 sm:px-6">
        <header className="flex w-full items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={!location || isLoading}
            aria-label={STRINGS.cd_refresh}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors duration-150 hover:bg-white/[0.14] hover:text-white active:bg-white/[0.22] disabled:opacity-45"
          >
            <RefreshCw
              className={`h-[20px] w-[20px] ${isLoading ? 'animate-spin' : ''}`}
              strokeWidth={2}
            />
          </button>

          <div className="flex-1" />

          <button
            type="button"
            onClick={onSettingsClick}
            aria-label={STRINGS.cd_settings}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors duration-150 hover:bg-white/[0.14] hover:text-white active:bg-white/[0.22]"
          >
            <Settings className="h-[20px] w-[20px]" strokeWidth={2} />
          </button>

          <SearchIconButton onClick={onSearchClick} />
          <MyLocationIconButton
            onClick={() => {
              void useCurrentLocation();
            }}
          />
        </header>

        {weather ? (
          <WeatherContent
            locationDisplayName={locationDisplayName}
            nowEpoch={nowEpoch}
            unitSuffix={unitSuffix}
            usAqi={currentAirQuality?.usAqi ?? null}
            onAirQualityClick={onAirQualityClick}
            onAdvancedDetailsClick={onAdvancedDetailsClick}
            temperatureUnit={temperatureUnit}
            windUnit={windUnit}
          />
        ) : isLoading ? (
          <div className="flex flex-1 items-center justify-center py-24">
            <div className="flex flex-col items-center gap-4 text-center">
              <div
                role="status"
                aria-label={STRINGS.locating}
                className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/25 border-t-[#FFC857]"
              />
              <p className="text-[14px] text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                {STRINGS.locating}
              </p>
            </div>
          </div>
        ) : (
          <EmptyStateMessage
            permanentlyDenied={uiState.locationPermissionPermanentlyUnavailable}
            errorKey={uiState.errorKey}
            onSearchClick={onSearchClick}
            onRetryLocation={() => {
              void useCurrentLocation();
            }}
          />
        )}
      </main>
    </div>
  );
}

interface WeatherContentProps {
  locationDisplayName: string;
  nowEpoch: number;
  unitSuffix: string;
  usAqi: number | null;
  onAirQualityClick: () => void;
  onAdvancedDetailsClick: () => void;
  temperatureUnit: ReturnType<typeof useWeather>['uiState']['temperatureUnit'];
  windUnit: ReturnType<typeof useWeather>['uiState']['windUnit'];
}

function WeatherContent({
  locationDisplayName,
  nowEpoch,
  unitSuffix,
  usAqi,
  onAirQualityClick,
  onAdvancedDetailsClick,
  temperatureUnit,
  windUnit,
}: WeatherContentProps) {
  const { uiState } = useWeather();
  const weather = uiState.weather;
  if (!weather) return null;

  const today = weather.daily[0] ?? null;
  const temperature = convertTemperature(weather.current.temperature, temperatureUnit);
  const apparent = convertTemperature(weather.current.apparentTemperature, temperatureUnit);
  const todayMax = today ? convertTemperature(today.temperatureMax, temperatureUnit) : null;
  const todayMin = today ? convertTemperature(today.temperatureMin, temperatureUnit) : null;

  const upcomingMinutely = weather.minutely15.filter((step) => step.epochSeconds >= nowEpoch - 900);
  const upcomingHours = weather.hourly
    .filter((entry) => entry.epochSeconds > nowEpoch)
    .slice(0, 24);
  const currentHourEntry = closestHourlyTo(weather.hourly, nowEpoch);

  const windValue = Math.round(convertWindSpeed(weather.current.windSpeed, windUnit));
  const windGustsValue = Math.round(convertWindSpeed(weather.current.windGusts, windUnit));
  const windLabel = windUnitLabel(windUnit);
  const visibilityKm = Math.round((currentHourEntry?.visibility ?? 10_000) / 1_000);
  const uvIndex = Math.round(currentHourEntry?.uvIndex ?? 0);
  const dewPoint = signedTemp(
    convertTemperature(currentHourEntry?.dewPoint ?? 0, temperatureUnit),
    unitSuffix
  );

  return (
    <div className="mt-6 flex flex-1 flex-col">
      <CurrentWeatherHero
        locationDisplayName={locationDisplayName}
        temperature={temperature}
        apparentTemperature={apparent}
        weatherCode={weather.current.weatherCode}
        todayMax={todayMax}
        todayMin={todayMin}
        unitSuffix={unitSuffix}
        utcOffsetSeconds={weather.utcOffsetSeconds}
      />

      <div className="mt-8 flex flex-col gap-4">
        <NowcastPrecipChart
          steps={upcomingMinutely}
          utcOffsetSeconds={weather.utcOffsetSeconds}
        />

        <HourlyForecastRow
          hours={upcomingHours}
          utcOffsetSeconds={weather.utcOffsetSeconds}
          tempUnit={temperatureUnit}
          unitSuffix={unitSuffix}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <DailyForecastList
              days={weather.daily}
              utcOffsetSeconds={weather.utcOffsetSeconds}
              tempUnit={temperatureUnit}
              unitSuffix={unitSuffix}
            />
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            {today && (
              <SunMoonCard
                sunriseIso={today.sunrise}
                sunsetIso={today.sunset}
                nowEpochSeconds={nowEpoch}
                sunriseEpochSeconds={parseEpochSeconds(today.sunrise, weather.utcOffsetSeconds)}
                sunsetEpochSeconds={parseEpochSeconds(today.sunset, weather.utcOffsetSeconds)}
                moonPhaseFraction={today.moonPhase}
              />
            )}

            <AirQualitySummaryCard usAqi={usAqi} onClick={onAirQualityClick} />

            <div className="grid grid-cols-2 gap-3">
              <DetailStatCard
                icon={<Droplet className="h-[18px] w-[18px]" strokeWidth={2} />}
                label={STRINGS.humidity}
                value={`${weather.current.relativeHumidity}%`}
              />
              <DetailStatCard
                icon={<Wind className="h-[18px] w-[18px]" strokeWidth={2} />}
                label={STRINGS.wind}
                value={`${windValue} ${windLabel}`}
                secondaryLine={`${STRINGS.wind_gusts}: ${windGustsValue} ${windLabel}`}
              />
              <DetailStatCard
                icon={<Thermometer className="h-[18px] w-[18px]" strokeWidth={2} />}
                label={STRINGS.uv_index}
                value={`${uvIndex}`}
              />
              <DetailStatCard
                icon={<Gauge className="h-[18px] w-[18px]" strokeWidth={2} />}
                label={STRINGS.pressure}
                value={`${Math.round(weather.current.pressureMsl)} hPa`}
              />
              <DetailStatCard
                icon={<Eye className="h-[18px] w-[18px]" strokeWidth={2} />}
                label={STRINGS.visibility}
                value={`${visibilityKm} كم`}
              />
              <DetailStatCard
                icon={<Droplets className="h-[18px] w-[18px]" strokeWidth={2} />}
                label={STRINGS.dew_point}
                value={dewPoint}
              />
            </div>

            <GlassCard onClick={onAdvancedDetailsClick} ariaLabel={STRINGS.view_all_details}>
              <div className="flex w-full items-center justify-between gap-3">
                <span className="text-[16px] font-semibold leading-[22px] text-white">
                  {STRINGS.view_all_details}
                </span>
                <ArrowLeft className="h-5 w-5 shrink-0 text-white/78" aria-hidden="true" />
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      <footer className="mt-8 w-full text-center text-[11px] font-medium text-white/60">
        {STRINGS.copyright}
      </footer>
    </div>
  );
}

interface EmptyStateMessageProps {
  permanentlyDenied: boolean;
  errorKey: StringKey | null;
  onSearchClick: () => void;
  onRetryLocation: () => void;
}

function EmptyStateMessage({
  permanentlyDenied,
  errorKey,
  onSearchClick,
  onRetryLocation,
}: EmptyStateMessageProps) {
  let message: string = STRINGS.location_permission_message;
  if (permanentlyDenied) {
    message = STRINGS.location_permission_denied;
  } else if (errorKey) {
    message = STRINGS[errorKey];
  }

  return (
    <div className="flex flex-1 items-center justify-center py-20">
      <div className="w-full max-w-md">
        <GlassCard strong className="p-6">
          <div className="flex w-full flex-col items-center text-center">
            <h1 className="text-[22px] font-bold text-white">{STRINGS.app_name}</h1>
            <p className="mt-2 text-[16px] leading-[24px] text-white/95">{message}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onSearchClick}
                className="rounded-full bg-[#FFC857] px-5 py-2.5 text-[14px] font-semibold text-[#1B1035] transition-colors duration-150 hover:bg-[#FFB300]"
              >
                {STRINGS.search_title}
              </button>
              {!permanentlyDenied && (
                <button
                  type="button"
                  onClick={onRetryLocation}
                  className="rounded-full border border-white/45 bg-white/[0.08] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-white/[0.18]"
                >
                  {STRINGS.use_my_location}
                </button>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
