import { ArrowRight, Search, ShieldCheck, Wind } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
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
import { dayName, hourLabel, nowEpochSeconds } from '../utils/formatters';
import {
  describeArc,
  euAqiHexColor,
  polarToCartesian,
  usAqiHexColor,
} from '../utils/weatherMetrics';

interface AirQualityScreenProps {
  onBack: () => void;
  onSearchClick: () => void;
}

interface PollutantSpec {
  key: string;
  label: string;
  formula: string;
  value: number | null;
  unit: string;
  referenceMax: number;
  decimals?: number;
}

export function AirQualityScreen({ onBack, onSearchClick }: AirQualityScreenProps) {
  const { uiState } = useWeather();
  const { airQuality, location, isLoading } = uiState;
  const current = getCurrentAirQuality(airQuality);
  const locationLabel = location ? getLocationDisplayName(location) : '';

  const usAqi = current?.usAqi ?? null;
  const usMeta = usAqi !== null ? US_AQI_META[usAqiCategoryFromValue(usAqi)] : null;
  const dominantPollutant = current ? getDominantUsPollutant(current) : null;

  const euAqi = current?.europeanAqi ?? null;
  const euMeta = euAqi !== null ? EU_AQI_META[europeanAqiCategoryFromValue(euAqi)] : null;

  const upcomingAqi = useMemo(() => {
    if (!airQuality) return [];
    const nowEpoch = nowEpochSeconds();
    return airQuality.hourly
      .filter((entry) => entry.epochSeconds >= nowEpoch && entry.usAqi !== null)
      .filter((_entry, index) => index % 6 === 0)
      .slice(0, 28);
  }, [airQuality]);

  const [selectedForecastIdx, setSelectedForecastIdx] = useState(0);

  const pollutants: PollutantSpec[] = current
    ? [
        { key: 'pm25', label: STRINGS.pollutant_pm25, formula: 'PM2.5', value: current.pm2_5, unit: 'µg/m³', referenceMax: 75 },
        { key: 'pm10', label: STRINGS.pollutant_pm10, formula: 'PM10', value: current.pm10, unit: 'µg/m³', referenceMax: 150 },
        { key: 'o3', label: STRINGS.pollutant_o3, formula: 'O₃', value: current.ozone, unit: 'µg/m³', referenceMax: 180 },
        { key: 'no2', label: STRINGS.pollutant_no2, formula: 'NO₂', value: current.nitrogenDioxide, unit: 'µg/m³', referenceMax: 100 },
        { key: 'so2', label: STRINGS.pollutant_so2, formula: 'SO₂', value: current.sulphurDioxide, unit: 'µg/m³', referenceMax: 80 },
        { key: 'co', label: STRINGS.pollutant_co, formula: 'CO', value: current.carbonMonoxide, unit: 'µg/m³', referenceMax: 1000, decimals: 0 },
        { key: 'dust', label: STRINGS.pollutant_dust, formula: 'DUST', value: current.dust, unit: 'µg/m³', referenceMax: 150 },
        { key: 'co2', label: STRINGS.pollutant_co2, formula: 'CO₂', value: current.carbonDioxide, unit: 'ppm', referenceMax: 600, decimals: 0 },
        { key: 'ch4', label: STRINGS.pollutant_methane, formula: 'CH₄', value: current.methane, unit: 'µg/m³', referenceMax: 2000, decimals: 0 },
        { key: 'aod', label: STRINGS.pollutant_aod, formula: 'AOD', value: current.aerosolOpticalDepth, unit: '', referenceMax: 1.5, decimals: 2 },
      ].filter((item) => item.value !== null)
    : [];

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col px-4 pt-3 sm:px-6 sm:pt-8 lg:px-8">
      <header className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-2">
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
              {STRINGS.air_quality}
            </h1>
            {locationLabel && (
              <p className="mt-1 truncate text-[14px] text-white/70">{locationLabel}</p>
            )}
          </div>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-5">
        {!location && !isLoading ? (
          <GlassCard strong className="py-12 text-center">
            <p className="text-[15px] text-white/80">
              اختر مدينة أولاً لعرض مؤشر جودة الهواء وتركيزات الملوثات.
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
        ) : !current || !airQuality ? (
          <GlassCard strong className="py-12 text-center">
            <p className="text-[14px] text-white/78">
              {isLoading ? STRINGS.loading : 'تعذّر تحميل بيانات جودة الهواء لهذا الموقع حالياً.'}
            </p>
          </GlassCard>
        ) : (
          <>
            {/* Top row: US AQI Radial Gauge + European AQI & Health Guidance */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {usAqi !== null && usMeta && (
                <GlassCard strong className="flex flex-col items-center justify-between text-center lg:col-span-5">
                  <div className="flex w-full items-center justify-between text-[13px] font-semibold text-white/70">
                    <span>{STRINGS.aqi_us_index}</span>
                    {dominantPollutant && (
                      <span className="text-[12px] text-white/60">
                        الرئيسي:{' '}
                        <strong dir="ltr" className="inline-block text-white">
                          {dominantPollutant.name}
                        </strong>
                      </span>
                    )}
                  </div>

                  <div className="my-4">
                    <UsAqiRadialGauge value={usAqi} label={STRINGS[usMeta.labelKey]} />
                  </div>

                  <p className="w-full border-t border-white/[0.10] pt-3.5 text-[13px] leading-[1.65] text-white/80">
                    {STRINGS[usMeta.adviceKey]}
                  </p>
                </GlassCard>
              )}

              <div className="flex flex-col gap-5 lg:col-span-7">
                {euAqi !== null && euMeta && (
                  <GlassCard className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[13px] font-semibold text-white/70">{STRINGS.aqi_eu_index}</p>
                      <p className="mt-1 text-[22px] font-bold text-white">
                        {STRINGS[euMeta.labelKey]}
                      </p>
                      <p className="mt-0.5 text-[12px] text-white/60">
                        مقياس الوكالة الأوروبية للبيئة (0 – 100+)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
                        <circle
                          cx="36"
                          cy="36"
                          r="29"
                          fill="rgba(255,255,255,0.05)"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="6"
                        />
                        <path
                          d={describeArc(
                            36,
                            36,
                            29,
                            -140,
                            -140 + Math.min(1, Math.max(0.04, euAqi / 100)) * 280
                          )}
                          fill="none"
                          stroke={euAqiHexColor(euAqi)}
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        <text
                          x="36"
                          y="42"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="20"
                          fontWeight="700"
                          fontFamily="Cairo, sans-serif"
                        >
                          {euAqi}
                        </text>
                      </svg>
                    </div>
                  </GlassCard>
                )}

                {/* Interactive 7-day AQI trend bar chart */}
                {upcomingAqi.length > 0 && (
                  <GlassCard as="section" ariaLabel={STRINGS.aqi_forecast_7d} className="flex-1">
                    <AqiForecastChart
                      entries={upcomingAqi}
                      utcOffsetSeconds={airQuality.utcOffsetSeconds}
                      selectedIdx={selectedForecastIdx}
                      onSelect={setSelectedForecastIdx}
                    />
                  </GlassCard>
                )}

                {usMeta && (
                  <div className="flex items-start gap-2.5 px-1 text-[12px] leading-[1.6] text-white/60">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" strokeWidth={2} aria-hidden="true" />
                    <span>
                      يُحدَّث مؤشر جودة الهواء اعتماداً على قياسات ونماذج Open-Meteo للساعات الحالية
                      والمقبلة، ويعكس الملوث الأعلى تأثيراً على التنفس.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Pollutants breakdown grid */}
            {pollutants.length > 0 && (
              <GlassCard as="section" ariaLabel="تركيزات الملوثات">
                <div className="flex items-center justify-between gap-2 pb-4">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-white">
                    <Wind className="h-4 w-4 text-[#5CC8FF]" strokeWidth={2} aria-hidden="true" />
                    <h2>تركيزات الملوثات والعوالق</h2>
                  </div>
                  <span className="text-[12px] text-white/55">القراءة الحالية</span>
                </div>

                <div className="grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
                  {pollutants.map((item) => {
                    const val = item.value ?? 0;
                    const decimals = item.decimals ?? 1;
                    const formatted = val.toFixed(decimals).replace(/\.0$/, '');
                    const pct = Math.min(100, Math.max(2, (val / item.referenceMax) * 100));
                    const isDominant = dominantPollutant?.name === item.formula;

                    return (
                      <div
                        key={item.key}
                        className="flex flex-col gap-2 py-3.5 sm:border-t sm:border-white/[0.08]"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="truncate text-[14px] font-medium text-white/85">
                            {item.label}
                          </span>
                          <span
                            dir="ltr"
                            className={`shrink-0 text-[14px] font-semibold tabular-nums ${
                              isDominant ? 'text-[#F6C453]' : 'text-white'
                            }`}
                          >
                            {formatted} {item.unit}
                          </span>
                        </div>
                        <div dir="ltr" className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.10]">
                          <svg
                            viewBox="0 0 100 4"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="block h-full w-full"
                          >
                            <rect
                              x="0"
                              y="0"
                              width={pct}
                              height="4"
                              fill={isDominant ? '#F6C453' : '#5CC8FF'}
                              fillOpacity={isDominant ? 0.95 : 0.78}
                            />
                          </svg>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            )}
          </>
        )}
      </div>

      <footer className="mt-10 w-full text-center text-[12px] font-medium text-white/55">
        {STRINGS.copyright}
      </footer>
    </div>
  );
}

function UsAqiRadialGauge({ value, label }: { value: number; label: string }) {
  const uid = useId();
  const clamped = Math.max(0, Math.min(300, value));
  const angle = -130 + (clamped / 300) * 260;
  const arcPath = describeArc(110, 100, 78, -130, 130);
  const pointer = polarToCartesian(110, 100, 78, angle);
  const color = usAqiHexColor(value);
  const gradId = `us-aqi-radial-${uid}`;

  return (
    <svg width="220" height="162" viewBox="0 0 220 162" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="60%" x2="100%" y2="60%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="24%" stopColor="#F6C453" />
          <stop offset="48%" stopColor="#FB923C" />
          <stop offset="70%" stopColor="#F87171" />
          <stop offset="88%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>
      <path
        d={arcPath}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d={arcPath}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx={pointer.x} cy={pointer.y} r="8" fill="#FFFFFF" stroke={color} strokeWidth="3.2" />
      <text
        x="110"
        y="98"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="46"
        fontWeight="700"
        fontFamily="Cairo, sans-serif"
      >
        {value}
      </text>
      <text
        x="110"
        y="126"
        textAnchor="middle"
        fill={color}
        fontSize="14"
        fontWeight="700"
        fontFamily="Cairo, sans-serif"
      >
        {label}
      </text>
      <text x="34" y="154" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="Cairo, sans-serif">
        0
      </text>
      <text x="186" y="154" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="Cairo, sans-serif">
        300+
      </text>
    </svg>
  );
}

function compactArabicDay(fullDay: string): string {
  return fullDay.startsWith('ال') ? fullDay.slice(2) : fullDay;
}

function AqiForecastChart({
  entries,
  utcOffsetSeconds,
  selectedIdx,
  onSelect,
}: {
  entries: HourlyAirQualityEntry[];
  utcOffsetSeconds: number;
  selectedIdx: number;
  onSelect: (idx: number) => void;
}) {
  const safeIdx = Math.min(selectedIdx, entries.length - 1);
  const active = entries[safeIdx];
  const activeVal = active?.usAqi ?? 0;
  const activeMeta = US_AQI_META[usAqiCategoryFromValue(activeVal)];
  const maxVal = Math.max(120, ...entries.map((e) => e.usAqi ?? 0));

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-white/70">{STRINGS.aqi_forecast_7d}</h2>
        {active && (
          <p className="text-[13px] text-white/85 tabular-nums">
            <span className="font-semibold text-white">
              {dayName(active.epochSeconds, utcOffsetSeconds)}
            </span>{' '}
            <span>{hourLabel(active.epochSeconds, utcOffsetSeconds)}</span>
            <span aria-hidden="true" className="mx-1.5 text-white/35">·</span>
            <strong dir="ltr" className={`inline-block font-bold ${activeMeta.textClass}`}>
              {activeVal}
            </strong>{' '}
            <span className="text-white/70">{STRINGS[activeMeta.labelKey]}</span>
          </p>
        )}
      </div>

      <div className="no-scrollbar mt-4 flex items-end gap-1 overflow-x-auto pb-1">
        {entries.map((entry, idx) => {
          if (entry.usAqi === null) return null;
          const isSelected = idx === safeIdx;
          const color = usAqiHexColor(entry.usAqi);
          const barH = Math.max(10, Math.round((entry.usAqi / maxVal) * 76));
          const barY = 82 - barH;
          const showDay = idx === 0 || idx % 4 === 0;

          return (
            <button
              key={entry.time}
              type="button"
              onClick={() => onSelect(idx)}
              onMouseEnter={() => onSelect(idx)}
              className={`flex w-10 shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 transition-colors ${
                isSelected ? 'bg-white/[0.13]' : 'hover:bg-white/[0.06]'
              }`}
            >
              <svg width="16" height="84" viewBox="0 0 16 84" aria-hidden="true">
                <rect x="3" y="4" width="10" height="78" rx="5" fill="rgba(255,255,255,0.08)" />
                <rect
                  x="3"
                  y={barY}
                  width="10"
                  height={barH}
                  rx="5"
                  fill={color}
                  fillOpacity={isSelected ? 1 : 0.72}
                />
              </svg>
              <span className="h-3.5 text-[10px] font-medium whitespace-nowrap text-white/60">
                {showDay ? compactArabicDay(dayName(entry.epochSeconds, utcOffsetSeconds)) : ''}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
