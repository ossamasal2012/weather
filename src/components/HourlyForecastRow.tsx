import { STRINGS } from '../config/strings';
import type { HourlyEntry, TemperatureUnit } from '../types/weather';
import { hourLabel, signedTemp } from '../utils/formatters';
import { convertTemperature } from '../utils/unitConverters';
import { conditionForWeatherCode } from '../utils/weatherCode';
import { GlassCard } from './GlassCard';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastRowProps {
  hours: HourlyEntry[];
  utcOffsetSeconds: number;
  tempUnit: TemperatureUnit;
  unitSuffix: string;
}

export function HourlyForecastRow({
  hours,
  utcOffsetSeconds,
  tempUnit,
  unitSuffix,
}: HourlyForecastRowProps) {
  return (
    <GlassCard>
      <h2 className="text-[16px] font-semibold leading-[22px] text-white/78">
        {STRINGS.hourly_forecast}
      </h2>

      <div className="no-scrollbar mt-3 flex gap-5 overflow-x-auto py-1">
        {hours.map((hour) => {
          const prob = hour.precipitationProbability ?? 0;
          return (
            <div
              key={hour.time}
              className="flex w-[52px] shrink-0 flex-col items-center text-center"
            >
              <span className="whitespace-nowrap text-[12px] font-medium leading-[16px] text-white/78 tabular-nums">
                {hourLabel(hour.epochSeconds, utcOffsetSeconds)}
              </span>
              <div className="my-2">
                <WeatherIcon
                  condition={conditionForWeatherCode(hour.weatherCode)}
                  isDay={hour.isDay}
                  size={30}
                />
              </div>
              <span
                dir="ltr"
                className="text-[14px] font-medium leading-[20px] text-white tabular-nums"
              >
                {signedTemp(convertTemperature(hour.temperature, tempUnit), unitSuffix)}
              </span>
              {prob >= 15 && (
                <span className="text-[11px] font-medium leading-[15px] text-[#FFC857] tabular-nums">
                  {prob}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
