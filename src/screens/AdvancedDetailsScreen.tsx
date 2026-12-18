import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { GlassCard } from '../components/GlassCard';
import { STRINGS, formatString } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import { closestHourlyTo } from '../types/weather';
import { parseEpochSeconds, signedTemp } from '../utils/formatters';
import { convertTemperature, temperatureSuffix } from '../utils/unitConverters';

interface AdvancedDetailsScreenProps {
  onBack: () => void;
}

export function AdvancedDetailsScreen({ onBack }: AdvancedDetailsScreenProps) {
  const { uiState } = useWeather();
  const { weather, temperatureUnit } = uiState;
  const unitSuffix = temperatureSuffix(temperatureUnit);

  const now = weather
    ? closestHourlyTo(
        weather.hourly,
        parseEpochSeconds(weather.current.time, weather.utcOffsetSeconds)
      )
    : null;
  const today = weather?.daily[0] ?? null;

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
          <h1 className="text-[22px] font-semibold leading-[29px] text-white">
            {STRINGS.advanced_details_title}
          </h1>
        </header>

        <p className="mt-1 mb-4 text-[14px] text-white/60">
          {STRINGS.advanced_details_subtitle}
        </p>

        {!now || !weather ? (
          <GlassCard>
            <p className="w-full py-4 text-center text-[14px] text-white/78">{STRINGS.loading}</p>
          </GlassCard>
        ) : (
          <div className="flex flex-col gap-4">
            <SectionCard title={STRINGS.section_atmosphere}>
              <DetailLine
                label={STRINGS.dew_point}
                value={signedTemp(convertTemperature(now.dewPoint, temperatureUnit), unitSuffix)}
                ltrValue
              />
              <DetailLine
                label={STRINGS.vapour_pressure_deficit}
                value={
                  now.vapourPressureDeficit !== null
                    ? `${now.vapourPressureDeficit.toFixed(2)} kPa`
                    : '—'
                }
                ltrValue
              />
              <DetailLine
                label={STRINGS.wet_bulb_temp}
                value={
                  now.wetBulbTemperature !== null
                    ? signedTemp(
                        convertTemperature(now.wetBulbTemperature, temperatureUnit),
                        unitSuffix
                      )
                    : '—'
                }
                ltrValue
              />
              <DetailLine
                label={STRINGS.total_water_vapour}
                value={
                  now.totalColumnWaterVapour !== null
                    ? `${now.totalColumnWaterVapour.toFixed(1)} kg/m²`
                    : '—'
                }
                ltrValue
              />
              <DetailLine
                label={STRINGS.boundary_layer_height}
                value={
                  now.boundaryLayerHeight !== null ? `${Math.trunc(now.boundaryLayerHeight)} m` : '—'
                }
                ltrValue
              />
              <DetailLine
                label={STRINGS.freezing_level_height}
                value={
                  now.freezingLevelHeight !== null ? `${Math.trunc(now.freezingLevelHeight)} m` : '—'
                }
                ltrValue
              />
              <DetailLine
                label={`${STRINGS.cloud_cover} (منخفض/متوسط/عالٍ)`}
                value={`${now.cloudCoverLow}% / ${now.cloudCoverMid}% / ${now.cloudCoverHigh}%`}
                ltrValue
              />
            </SectionCard>

            <SectionCard title={STRINGS.section_storm_indices}>
              <DetailLine
                label={STRINGS.cape_index}
                value={now.cape !== null ? `${Math.trunc(now.cape)} J/kg` : '—'}
                ltrValue
              />
              <DetailLine
                label={STRINGS.lifted_index}
                value={now.liftedIndex !== null ? now.liftedIndex.toFixed(1) : '—'}
                ltrValue
              />
              <DetailLine
                label={STRINGS.convective_inhibition}
                value={
                  now.convectiveInhibition !== null
                    ? `${Math.trunc(now.convectiveInhibition)} J/kg`
                    : '—'
                }
                ltrValue
              />
            </SectionCard>

            <SectionCard title={STRINGS.section_wind_altitude}>
              <DetailLine label="10 م" value={`${Math.trunc(now.windSpeed10m)} كم/س`} />
              {now.windSpeed80m !== null && (
                <DetailLine label="80 م" value={`${Math.trunc(now.windSpeed80m)} كم/س`} />
              )}
              {now.windSpeed120m !== null && (
                <DetailLine label="120 م" value={`${Math.trunc(now.windSpeed120m)} كم/س`} />
              )}
              {now.windSpeed180m !== null && (
                <DetailLine label="180 م" value={`${Math.trunc(now.windSpeed180m)} كم/س`} />
              )}
            </SectionCard>

            <SectionCard title={STRINGS.section_soil}>
              <p className="pb-1 text-[13px] font-medium text-white/60">
                {STRINGS.soil_temperature}
              </p>
              {now.soilTemperature0cm !== null && (
                <DetailLine
                  label={STRINGS.surface}
                  value={signedTemp(
                    convertTemperature(now.soilTemperature0cm, temperatureUnit),
                    unitSuffix
                  )}
                  ltrValue
                />
              )}
              {now.soilTemperature6cm !== null && (
                <DetailLine
                  label={formatString(STRINGS.depth_cm, 6)}
                  value={signedTemp(
                    convertTemperature(now.soilTemperature6cm, temperatureUnit),
                    unitSuffix
                  )}
                  ltrValue
                />
              )}
              {now.soilTemperature18cm !== null && (
                <DetailLine
                  label={formatString(STRINGS.depth_cm, 18)}
                  value={signedTemp(
                    convertTemperature(now.soilTemperature18cm, temperatureUnit),
                    unitSuffix
                  )}
                  ltrValue
                />
              )}
              {now.soilTemperature54cm !== null && (
                <DetailLine
                  label={formatString(STRINGS.depth_cm, 54)}
                  value={signedTemp(
                    convertTemperature(now.soilTemperature54cm, temperatureUnit),
                    unitSuffix
                  )}
                  ltrValue
                />
              )}

              <p className="pt-3 pb-1 text-[13px] font-medium text-white/60">
                {STRINGS.soil_moisture}
              </p>
              {now.soilMoisture0to1cm !== null && (
                <DetailLine
                  label="0-1 سم"
                  value={`${now.soilMoisture0to1cm.toFixed(2)} m³/m³`}
                  ltrValue
                />
              )}
              {now.soilMoisture1to3cm !== null && (
                <DetailLine
                  label="1-3 سم"
                  value={`${now.soilMoisture1to3cm.toFixed(2)} m³/m³`}
                  ltrValue
                />
              )}
              {now.soilMoisture3to9cm !== null && (
                <DetailLine
                  label="3-9 سم"
                  value={`${now.soilMoisture3to9cm.toFixed(2)} m³/m³`}
                  ltrValue
                />
              )}
              {now.soilMoisture9to27cm !== null && (
                <DetailLine
                  label="9-27 سم"
                  value={`${now.soilMoisture9to27cm.toFixed(2)} m³/m³`}
                  ltrValue
                />
              )}
              {now.soilMoisture27to81cm !== null && (
                <DetailLine
                  label="27-81 سم"
                  value={`${now.soilMoisture27to81cm.toFixed(2)} m³/m³`}
                  ltrValue
                />
              )}
            </SectionCard>

            <SectionCard title={STRINGS.section_radiation}>
              {today?.shortwaveRadiationSum !== null && today?.shortwaveRadiationSum !== undefined && (
                <DetailLine
                  label={STRINGS.shortwave_radiation}
                  value={`${today.shortwaveRadiationSum.toFixed(1)} MJ/m²`}
                  ltrValue
                />
              )}
              {today?.sunshineDuration !== null && today?.sunshineDuration !== undefined && (
                <DetailLine
                  label={STRINGS.sunshine_duration}
                  value={`${Math.trunc(today.sunshineDuration / 3600)} ساعة`}
                />
              )}
              {today?.et0FaoEvapotranspiration !== null &&
                today?.et0FaoEvapotranspiration !== undefined && (
                  <DetailLine
                    label={STRINGS.evapotranspiration}
                    value={`${today.et0FaoEvapotranspiration.toFixed(2)} ملم`}
                  />
                )}
              {now.evapotranspiration !== null && (
                <DetailLine
                  label={STRINGS.evapotranspiration_actual}
                  value={`${now.evapotranspiration.toFixed(2)} ملم`}
                />
              )}
            </SectionCard>

            <footer className="mt-4 w-full text-center text-[11px] font-medium text-white/60">
              {STRINGS.copyright}
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <GlassCard>
      <h2 className="text-[16px] font-semibold text-white/78">{title}</h2>
      <div className="mt-2 divide-y divide-white/[0.20]">{children}</div>
    </GlassCard>
  );
}

function DetailLine({
  label,
  value,
  ltrValue = false,
}: {
  label: string;
  value: string;
  ltrValue?: boolean;
}) {
  return (
    <div className="flex w-full items-center justify-between gap-4 py-2 text-[14px]">
      <span className="text-white/78">{label}</span>
      <span dir={ltrValue ? 'ltr' : undefined} className="shrink-0 font-medium text-white tabular-nums">
        {value}
      </span>
    </div>
  );
}
