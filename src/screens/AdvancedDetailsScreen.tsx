import { ArrowRight, Cloud, Layers, Search, Sprout, Sun, Thermometer, Wind, Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { GlassCard } from '../components/GlassCard';
import { STRINGS, formatString } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import { getLocationDisplayName } from '../types/location';
import { closestHourlyTo } from '../types/weather';
import { parseEpochSeconds, signedTemp } from '../utils/formatters';
import {
  convertPrecipitation,
  convertTemperature,
  convertWindSpeed,
  precipitationUnitLabel,
  temperatureSuffix,
  windUnitLabel,
} from '../utils/unitConverters';
import {
  formatDurationArabic,
  getCapeDescriptor,
  getLiftedIndexDescriptor,
  windDirectionShort,
} from '../utils/weatherMetrics';

interface AdvancedDetailsScreenProps {
  onBack: () => void;
  onSearchClick: () => void;
}

export function AdvancedDetailsScreen({ onBack, onSearchClick }: AdvancedDetailsScreenProps) {
  const { uiState } = useWeather();
  const { weather, location, isLoading, temperatureUnit, windUnit, precipitationUnit } = uiState;
  const unitSuffix = temperatureSuffix(temperatureUnit);
  const wLabel = windUnitLabel(windUnit);
  const pLabel = precipitationUnitLabel(precipitationUnit);
  const locationLabel = location ? getLocationDisplayName(location) : '';

  const now = weather
    ? closestHourlyTo(
        weather.hourly,
        parseEpochSeconds(weather.current.time, weather.utcOffsetSeconds)
      )
    : null;
  const today = weather?.daily[0] ?? null;

  const windLevels = now
    ? [
        { alt: '180 م', speed: now.windSpeed180m, dir: now.windDirection180m, temp: now.temperature180m },
        { alt: '120 م', speed: now.windSpeed120m, dir: now.windDirection120m, temp: now.temperature120m },
        { alt: '80 م', speed: now.windSpeed80m, dir: now.windDirection80m, temp: now.temperature80m },
        { alt: '10 م', speed: now.windSpeed10m, dir: now.windDirection10m, temp: now.temperature },
      ].filter((lvl): lvl is { alt: string; speed: number; dir: number | null; temp: number | null } => lvl.speed !== null)
    : [];

  const maxWindKmh = Math.max(25, ...windLevels.map((l) => l.speed));

  const soilTemps = now
    ? [
        { label: STRINGS.surface, value: now.soilTemperature0cm },
        { label: formatString(STRINGS.depth_cm, 6), value: now.soilTemperature6cm },
        { label: formatString(STRINGS.depth_cm, 18), value: now.soilTemperature18cm },
        { label: formatString(STRINGS.depth_cm, 54), value: now.soilTemperature54cm },
      ].filter((s): s is { label: string; value: number } => s.value !== null)
    : [];

  const soilMoisture = now
    ? [
        { label: '0–1 سم', value: now.soilMoisture0to1cm },
        { label: '1–3 سم', value: now.soilMoisture1to3cm },
        { label: '3–9 سم', value: now.soilMoisture3to9cm },
        { label: '9–27 سم', value: now.soilMoisture9to27cm },
        { label: '27–81 سم', value: now.soilMoisture27to81cm },
      ].filter((s): s is { label: string; value: number } => s.value !== null)
    : [];

  const cloudLayers = now
    ? [
        { label: 'السحب العالية', value: now.cloudCoverHigh },
        { label: 'السحب المتوسطة', value: now.cloudCoverMid },
        { label: 'السحب المنخفضة', value: now.cloudCoverLow },
      ]
    : [];

  const capeInfo = now?.cape !== null && now?.cape !== undefined ? getCapeDescriptor(now.cape) : null;
  const liInfo =
    now?.liftedIndex !== null && now?.liftedIndex !== undefined
      ? getLiftedIndexDescriptor(now.liftedIndex)
      : null;

  const sunshineRatio =
    today && today.daylightDuration > 0 && today.sunshineDuration !== null
      ? Math.min(100, Math.max(0, Math.round((today.sunshineDuration / today.daylightDuration) * 100)))
      : null;

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col px-4 pt-3 sm:px-6 sm:pt-8 lg:px-8">
      <header className="flex items-start gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={STRINGS.cd_back}
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.06] text-white transition-colors hover:bg-white/[0.14] md:hidden"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="text-[26px] leading-tight font-bold text-white sm:text-[34px]">
            {STRINGS.advanced_details_title}
          </h1>
          <p className="mt-1 text-[14px] text-white/70">
            {locationLabel ? `${locationLabel} · ` : ''}
            {STRINGS.advanced_details_subtitle}
          </p>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-5">
        {!location && !isLoading ? (
          <GlassCard strong className="py-12 text-center">
            <p className="text-[15px] text-white/80">
              اختر مدينة أولاً لعرض القياسات الجوية والزراعية المتقدمة.
            </p>
            <button
              type="button"
              onClick={onSearchClick}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F6C453] px-5 text-[14px] font-bold text-[#111622] transition-colors hover:bg-[#FFD26E]"
            >
              <Search className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              <span>{STRINGS.search_title}</span>
            </button>
          </GlassCard>
        ) : !now || !weather ? (
          <GlassCard strong className="py-12 text-center">
            <p className="text-[14px] text-white/78">{STRINGS.loading}</p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Wind & temperature altitude profile */}
            <SectionPanel
              icon={<Wind className="h-4 w-4 text-[#7CE8B8]" strokeWidth={2} />}
              title={STRINGS.section_wind_altitude}
              className="lg:col-span-7"
            >
              <div className="mt-4 flex flex-col gap-3.5">
                {windLevels.map((lvl) => {
                  const pct = Math.min(100, Math.max(4, (lvl.speed / maxWindKmh) * 100));
                  const converted = Math.round(convertWindSpeed(lvl.speed, windUnit));
                  const deg = lvl.dir !== null ? Math.round(((lvl.dir % 360) + 360) % 360) : null;

                  return (
                    <div key={lvl.alt} className="grid grid-cols-[54px_1fr_auto] items-center gap-3 text-[13px]">
                      <span className="font-semibold text-white/85 tabular-nums">{lvl.alt}</span>

                      <div dir="ltr" className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.10]">
                        <svg
                          viewBox="0 0 100 6"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="block h-full w-full"
                        >
                          <rect x="0" y="0" width={pct} height="6" fill="#7CE8B8" fillOpacity="0.88" />
                        </svg>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                        <span className="font-semibold text-white">
                          {converted} {wLabel}
                        </span>
                        {deg !== null && (
                          <span className="inline-flex items-center gap-1 text-[12px] text-white/65">
                            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                              <g transform={`rotate(${deg} 8 8)`}>
                                <path d="M8 2 L11 11 L8 9 L5 11 Z" fill="#F6C453" />
                              </g>
                            </svg>
                            <span className="w-7 text-center">{windDirectionShort(deg)}</span>
                          </span>
                        )}
                        {lvl.temp !== null && (
                          <span className="hidden w-10 text-end text-[12px] text-white/65 sm:inline">
                            {signedTemp(convertTemperature(lvl.temp, temperatureUnit), unitSuffix)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionPanel>

            {/* Cloud deck stratification */}
            <SectionPanel
              icon={<Cloud className="h-4 w-4 text-white/80" strokeWidth={2} />}
              title="توزيع طبقات السحب"
              className="lg:col-span-5"
            >
              <div className="mt-4 flex flex-col gap-4">
                {cloudLayers.map((layer) => {
                  const pct = Math.max(0, Math.min(100, Math.round(layer.value)));
                  return (
                    <div key={layer.label} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-white/80">{layer.label}</span>
                        <span dir="ltr" className="font-semibold text-white tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div dir="ltr" className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.10]">
                        <svg
                          viewBox="0 0 100 6"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="block h-full w-full"
                        >
                          {pct > 0 && (
                            <rect
                              x="0"
                              y="0"
                              width={Math.max(3, pct)}
                              height="6"
                              fill="#E2E8F0"
                              fillOpacity="0.88"
                            />
                          )}
                        </svg>
                      </div>
                    </div>
                  );
                })}
                <p className="border-t border-white/[0.08] pt-3 text-[12px] text-white/60 tabular-nums">
                  إجمالي الغطاء السحابي: <strong className="text-white">{Math.round(now.cloudCover)}%</strong>
                </p>
              </div>
            </SectionPanel>

            {/* Atmosphere */}
            <SectionPanel
              icon={<Layers className="h-4 w-4 text-[#5CC8FF]" strokeWidth={2} />}
              title={STRINGS.section_atmosphere}
              className="lg:col-span-6"
            >
              <div className="mt-3 divide-y divide-white/[0.08]">
                <MetricRow
                  label={STRINGS.dew_point}
                  value={signedTemp(convertTemperature(now.dewPoint, temperatureUnit), unitSuffix)}
                />
                <MetricRow
                  label={STRINGS.wet_bulb_temp}
                  value={
                    now.wetBulbTemperature !== null
                      ? signedTemp(
                          convertTemperature(now.wetBulbTemperature, temperatureUnit),
                          unitSuffix
                        )
                      : '—'
                  }
                />
                <MetricRow
                  label={STRINGS.vapour_pressure_deficit}
                  value={
                    now.vapourPressureDeficit !== null
                      ? `${now.vapourPressureDeficit.toFixed(2)} kPa`
                      : '—'
                  }
                  ltr
                />
                <MetricRow
                  label={STRINGS.total_water_vapour}
                  value={
                    now.totalColumnWaterVapour !== null
                      ? `${now.totalColumnWaterVapour.toFixed(1)} kg/m²`
                      : '—'
                  }
                  ltr
                />
                <MetricRow
                  label={STRINGS.boundary_layer_height}
                  value={
                    now.boundaryLayerHeight !== null ? `${Math.trunc(now.boundaryLayerHeight)} م` : '—'
                  }
                />
                <MetricRow
                  label={STRINGS.freezing_level_height}
                  value={
                    now.freezingLevelHeight !== null ? `${Math.trunc(now.freezingLevelHeight)} م` : '—'
                  }
                />
                <MetricRow
                  label="الضغط السطحي"
                  value={`${Math.round(now.surfacePressure)} hPa`}
                  ltr
                />
              </div>
            </SectionPanel>

            {/* Storm indices & radiation */}
            <div className="flex flex-col gap-5 lg:col-span-6">
              <SectionPanel
                icon={<Zap className="h-4 w-4 text-[#F6C453]" strokeWidth={2} />}
                title={STRINGS.section_storm_indices}
              >
                <div className="mt-3 divide-y divide-white/[0.08]">
                  <MetricRow
                    label={STRINGS.cape_index}
                    value={now.cape !== null ? `${Math.trunc(now.cape)} J/kg` : '—'}
                    note={capeInfo?.label}
                    noteClass={capeInfo?.textClass}
                    ltr
                  />
                  <MetricRow
                    label={STRINGS.lifted_index}
                    value={now.liftedIndex !== null ? now.liftedIndex.toFixed(1) : '—'}
                    note={liInfo?.label}
                    noteClass={liInfo?.textClass}
                    ltr
                  />
                  <MetricRow
                    label={STRINGS.convective_inhibition}
                    value={
                      now.convectiveInhibition !== null
                        ? `${Math.trunc(now.convectiveInhibition)} J/kg`
                        : '—'
                    }
                    ltr
                  />
                </div>
              </SectionPanel>

              <SectionPanel
                icon={<Sun className="h-4 w-4 text-[#FB923C]" strokeWidth={2} />}
                title={STRINGS.section_radiation}
              >
                {sunshineRatio !== null && today && today.sunshineDuration !== null && (
                  <div className="mt-3 border-b border-white/[0.08] pb-3.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-white/75">نسبة سطوع الشمس من النهار</span>
                      <span dir="ltr" className="font-bold text-[#F6C453] tabular-nums">
                        {sunshineRatio}%
                      </span>
                    </div>
                    <div dir="ltr" className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.10]">
                      <svg
                        viewBox="0 0 100 6"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="block h-full w-full"
                      >
                        <rect x="0" y="0" width={sunshineRatio} height="6" fill="#F6C453" />
                      </svg>
                    </div>
                    <p className="mt-1.5 text-[12px] text-white/55 tabular-nums">
                      {formatDurationArabic(today.sunshineDuration)} من أصل{' '}
                      {formatDurationArabic(today.daylightDuration)}
                    </p>
                  </div>
                )}

                <div className="divide-y divide-white/[0.08]">
                  {today?.shortwaveRadiationSum !== null &&
                    today?.shortwaveRadiationSum !== undefined && (
                      <MetricRow
                        label={STRINGS.shortwave_radiation}
                        value={`${today.shortwaveRadiationSum.toFixed(1)} MJ/m²`}
                        ltr
                      />
                    )}
                  {today?.et0FaoEvapotranspiration !== null &&
                    today?.et0FaoEvapotranspiration !== undefined && (
                      <MetricRow
                        label={STRINGS.evapotranspiration}
                        value={`${convertPrecipitation(today.et0FaoEvapotranspiration, precipitationUnit).toFixed(2)} ${pLabel}`}
                        ltr
                      />
                    )}
                  {now.evapotranspiration !== null && (
                    <MetricRow
                      label={STRINGS.evapotranspiration_actual}
                      value={`${convertPrecipitation(now.evapotranspiration, precipitationUnit).toFixed(2)} ${pLabel}`}
                      ltr
                    />
                  )}
                </div>
              </SectionPanel>
            </div>

            {/* Soil depth stratification */}
            {(soilTemps.length > 0 || soilMoisture.length > 0) && (
              <SectionPanel
                icon={<Sprout className="h-4 w-4 text-[#4ADE80]" strokeWidth={2} />}
                title={STRINGS.section_soil}
                className="lg:col-span-12"
              >
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
                  {soilTemps.length > 0 && (
                    <div>
                      <p className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-white/75">
                        <Thermometer className="h-3.5 w-3.5 text-[#FB923C]" strokeWidth={2} aria-hidden="true" />
                        {STRINGS.soil_temperature}
                      </p>
                      <div className="flex flex-col gap-3">
                        {soilTemps.map((row) => {
                          const normalized = Math.min(100, Math.max(6, ((row.value + 5) / 55) * 100));
                          return (
                            <div key={row.label} className="grid grid-cols-[96px_1fr_56px] items-center gap-3 text-[13px]">
                              <span className="text-white/75">{row.label}</span>
                              <div dir="ltr" className="h-2 overflow-hidden rounded-full bg-white/[0.10]">
                                <svg
                                  viewBox="0 0 100 6"
                                  preserveAspectRatio="none"
                                  aria-hidden="true"
                                  className="block h-full w-full"
                                >
                                  <rect x="0" y="0" width={normalized} height="6" fill="#FB923C" fillOpacity="0.88" />
                                </svg>
                              </div>
                              <span className="text-end font-semibold text-white tabular-nums">
                                {signedTemp(convertTemperature(row.value, temperatureUnit), unitSuffix)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {soilMoisture.length > 0 && (
                    <div>
                      <p className="mb-3 text-[13px] font-semibold text-white/75">
                        {STRINGS.soil_moisture}
                      </p>
                      <div className="flex flex-col gap-3">
                        {soilMoisture.map((row) => {
                          const normalized = Math.min(100, Math.max(4, (row.value / 0.55) * 100));
                          return (
                            <div key={row.label} className="grid grid-cols-[80px_1fr_84px] items-center gap-3 text-[13px]">
                              <span className="text-white/75">{row.label}</span>
                              <div dir="ltr" className="h-2 overflow-hidden rounded-full bg-white/[0.10]">
                                <svg
                                  viewBox="0 0 100 6"
                                  preserveAspectRatio="none"
                                  aria-hidden="true"
                                  className="block h-full w-full"
                                >
                                  <rect x="0" y="0" width={normalized} height="6" fill="#38BDF8" fillOpacity="0.86" />
                                </svg>
                              </div>
                              <span dir="ltr" className="text-right font-semibold text-white tabular-nums">
                                {row.value.toFixed(2)} m³/m³
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </SectionPanel>
            )}
          </div>
        )}
      </div>

      <footer className="mt-10 w-full text-center text-[12px] font-medium text-white/55">
        {STRINGS.copyright}
      </footer>
    </div>
  );
}

function SectionPanel({
  icon,
  title,
  children,
  className = '',
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <GlassCard as="section" ariaLabel={title} className={className}>
      <div className="flex items-center gap-2 text-[14px] font-semibold text-white">
        <span aria-hidden="true">{icon}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </GlassCard>
  );
}

function MetricRow({
  label,
  value,
  note,
  noteClass = 'text-white/60',
  ltr = false,
}: {
  label: string;
  value: string;
  note?: string;
  noteClass?: string;
  ltr?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
      <span className="text-white/75">{label}</span>
      <div className="flex shrink-0 items-baseline gap-2 text-end">
        {note && <span className={`text-[12px] font-medium ${noteClass}`}>{note}</span>}
        <span dir={ltr ? 'ltr' : undefined} className="font-semibold text-white tabular-nums">
          {value}
        </span>
      </div>
    </div>
  );
}
