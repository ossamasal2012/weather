import { useEffect, useState } from 'react';
import { STRINGS } from '../config/strings';
import { liveClock, liveDate, nowEpochSeconds, signedTemp } from '../utils/formatters';
import { stringKeyForWeatherCode } from '../utils/weatherCode';

interface CurrentWeatherHeroProps {
  locationDisplayName: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  todayMax: number | null;
  todayMin: number | null;
  unitSuffix: string;
  utcOffsetSeconds: number;
}

function LiveLocationClock({ utcOffsetSeconds }: { utcOffsetSeconds: number }) {
  const [nowEpoch, setNowEpoch] = useState<number>(() => nowEpochSeconds());

  useEffect(() => {
    setNowEpoch(nowEpochSeconds());
    const id = window.setInterval(() => {
      setNowEpoch(nowEpochSeconds());
    }, 30_000);
    return () => window.clearInterval(id);
  }, [utcOffsetSeconds]);

  return (
    <div className="flex items-center justify-center gap-1.5 text-sm">
      <span className="text-[16px] font-semibold text-white/85 tabular-nums">
        {liveClock(nowEpoch, utcOffsetSeconds)}
      </span>
      <span aria-hidden="true" className="text-white/60">
        •
      </span>
      <span className="text-[14px] text-white/75">{liveDate(nowEpoch, utcOffsetSeconds)}</span>
    </div>
  );
}

export function CurrentWeatherHero({
  locationDisplayName,
  temperature,
  apparentTemperature,
  weatherCode,
  todayMax,
  todayMin,
  unitSuffix,
  utcOffsetSeconds,
}: CurrentWeatherHeroProps) {
  const conditionText = STRINGS[stringKeyForWeatherCode(weatherCode)];

  return (
    <section className="flex w-full flex-col items-center text-center drop-shadow-[0_1px_10px_rgba(0,0,0,0.32)]">
      <h1 className="max-w-2xl line-clamp-2 text-balance text-[26px] font-bold leading-[34px] text-white">
        {locationDisplayName}
      </h1>

      <div className="mt-1">
        <LiveLocationClock utcOffsetSeconds={utcOffsetSeconds} />
      </div>

      <p
        dir="ltr"
        className="mt-2 select-none text-[104px] font-extralight leading-[104px] tracking-[-2px] text-white tabular-nums sm:text-[112px]"
      >
        {signedTemp(temperature, unitSuffix)}
      </p>

      <p className="text-[19px] font-semibold leading-[25px] text-white/90">{conditionText}</p>

      <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-[14px] text-white/85">
        <span>
          {STRINGS.feels_like}{' '}
          <span className="tabular-nums">{signedTemp(apparentTemperature, unitSuffix)}</span>
        </span>
        {todayMax !== null && todayMin !== null && (
          <>
            <span aria-hidden="true" className="text-white/60">
              •
            </span>
            <span dir="ltr" className="tabular-nums">
              {signedTemp(todayMax, unitSuffix)} / {signedTemp(todayMin, unitSuffix)}
            </span>
          </>
        )}
      </div>
    </section>
  );
}
