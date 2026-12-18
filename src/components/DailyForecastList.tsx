import { STRINGS } from '../config/strings';
import type { DailyEntry, TemperatureUnit } from '../types/weather';
import { dayName, parseEpochSeconds, shortDayMonth, signedTemp } from '../utils/formatters';
import { convertTemperature } from '../utils/unitConverters';
import { conditionForWeatherCode } from '../utils/weatherCode';
import { GlassCard } from './GlassCard';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastListProps {
  days: DailyEntry[];
  utcOffsetSeconds: number;
  tempUnit: TemperatureUnit;
  unitSuffix: string;
}

export function DailyForecastList({
  days,
  utcOffsetSeconds,
  tempUnit,
  unitSuffix,
}: DailyForecastListProps) {
  return (
    <GlassCard>
      <h2 className="text-[16px] font-semibold leading-[22px] text-white/78">
        {STRINGS.daily_forecast}
      </h2>

      <div className="mt-3 flex flex-col gap-3">
        {days.map((day, index) => {
          const epoch = parseEpochSeconds(`${day.date}T12:00`, utcOffsetSeconds);
          const dayLabel = index === 0 ? STRINGS.today : dayName(epoch, utcOffsetSeconds);
          const dateLabel = shortDayMonth(epoch, utcOffsetSeconds);
          const minTemp = convertTemperature(day.temperatureMin, tempUnit);
          const maxTemp = convertTemperature(day.temperatureMax, tempUnit);
          const prob = day.precipitationProbabilityMax ?? 0;

          return (
            <div key={day.date} className="flex w-full items-center">
              <div className="flex w-[72px] shrink-0 flex-col">
                <span className="truncate text-[16px] leading-[22px] text-white">{dayLabel}</span>
                <span className="truncate text-[11px] font-medium leading-[15px] text-white/55 tabular-nums">
                  {dateLabel}
                </span>
              </div>

              <div className="w-[34px] shrink-0">
                {prob >= 15 && (
                  <span className="text-[11px] font-medium text-[#FFC857] tabular-nums">
                    {prob}%
                  </span>
                )}
              </div>

              <div className="flex w-[38px] shrink-0 items-center justify-center">
                <WeatherIcon condition={conditionForWeatherCode(day.weatherCode)} isDay size={26} />
              </div>

              <span
                dir="ltr"
                className="w-[36px] shrink-0 text-[14px] text-white/55 tabular-nums"
              >
                {signedTemp(minTemp, unitSuffix)}
              </span>

              {/* Forced LTR two-tone min->max range bar matching DailyForecastList.kt:
                  red stays physically on the left (next to maxTemp in RTL), blue on the right (next to minTemp). */}
              <div dir="ltr" className="mx-2 h-[5px] flex-1 overflow-hidden rounded-full bg-gradient-to-r from-[#FF5252] via-[#FF5252] via-48% to-[#448AFF] to-52%" />

              <span
                dir="ltr"
                className="w-[40px] shrink-0 text-end text-[16px] text-white tabular-nums"
              >
                {signedTemp(maxTemp, unitSuffix)}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
