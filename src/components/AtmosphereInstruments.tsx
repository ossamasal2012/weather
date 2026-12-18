import { Cloud, Droplet, Eye, Gauge, Sun, TrendingDown, TrendingUp, Minus, Wind } from 'lucide-react';
import { useId } from 'react';
import { STRINGS } from '../config/strings';
import type { HourlyEntry, TemperatureUnit, WindUnit } from '../types/weather';
import { signedTemp } from '../utils/formatters';
import { convertTemperature, convertWindSpeed, windUnitLabel } from '../utils/unitConverters';
import {
  describeArc,
  getHumidityComfort,
  getPressureTrend,
  getUvLevelInfo,
  getVisibilityDescriptor,
  polarToCartesian,
  windDirectionLabel,
} from '../utils/weatherMetrics';
import { GlassCard } from './GlassCard';

interface AtmosphereInstrumentsProps {
  windSpeedKmh: number;
  windGustsKmh: number;
  windDirectionDeg: number;
  windUnit: WindUnit;
  uvIndex: number;
  uvIndexMax: number;
  pressureMsl: number;
  hourly: HourlyEntry[];
  nowEpoch: number;
  humidity: number;
  dewPointC: number;
  tempUnit: TemperatureUnit;
  unitSuffix: string;
  visibilityMeters: number | null;
  cloudCover: number;
  cloudLow: number;
  cloudMid: number;
  cloudHigh: number;
}

export function AtmosphereInstruments({
  windSpeedKmh,
  windGustsKmh,
  windDirectionDeg,
  windUnit,
  uvIndex,
  uvIndexMax,
  pressureMsl,
  hourly,
  nowEpoch,
  humidity,
  dewPointC,
  tempUnit,
  unitSuffix,
  visibilityMeters,
  cloudCover,
  cloudLow,
  cloudMid,
  cloudHigh,
}: AtmosphereInstrumentsProps) {
  const windValue = Math.round(convertWindSpeed(windSpeedKmh, windUnit));
  const gustsValue = Math.round(convertWindSpeed(windGustsKmh, windUnit));
  const wLabel = windUnitLabel(windUnit);
  const visibilityKm = Math.round((visibilityMeters ?? 10_000) / 1000);
  const dewPointDisplay = signedTemp(convertTemperature(dewPointC, tempUnit), unitSuffix);
  const pressureTrend = getPressureTrend(pressureMsl, hourly, nowEpoch);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <WindCompassCard
        speed={windValue}
        gusts={gustsValue}
        unitLabel={wLabel}
        directionDeg={windDirectionDeg}
      />

      <UvGaugeCard uvIndex={uvIndex} uvIndexMax={uvIndexMax} />

      <PressureGaugeCard
        pressureMsl={pressureMsl}
        trend={pressureTrend.trend}
        trendLabel={pressureTrend.label}
      />

      <HumidityCard humidity={humidity} dewPointDisplay={dewPointDisplay} />

      <div className="sm:col-span-2">
        <VisibilityCloudCard
          visibilityKm={visibilityKm}
          cloudCover={cloudCover}
          cloudLow={cloudLow}
          cloudMid={cloudMid}
          cloudHigh={cloudHigh}
        />
      </div>
    </div>
  );
}

function WindCompassCard({
  speed,
  gusts,
  unitLabel,
  directionDeg,
}: {
  speed: number;
  gusts: number;
  unitLabel: string;
  directionDeg: number;
}) {
  const normalizedDeg = Math.round(((directionDeg % 360) + 360) % 360);
  const directionText = windDirectionLabel(normalizedDeg);
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <GlassCard as="section" ariaLabel={STRINGS.wind} className="flex flex-col justify-between">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
        <Wind className="h-4 w-4 text-[#7CE8B8]" strokeWidth={2} aria-hidden="true" />
        <h2>{STRINGS.wind}</h2>
      </div>

      <div className="my-3 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[30px] leading-none font-bold text-white tabular-nums">{speed}</p>
          <p className="mt-1 text-[13px] font-medium text-white/65">{unitLabel}</p>
          <p className="mt-3 text-[13px] font-semibold text-white">{directionText}</p>
          <p className="text-[11px] font-medium text-white/55 tabular-nums">
            <span dir="ltr" className="inline-block">{normalizedDeg}°</span>
          </p>
        </div>

        <svg
          width="104"
          height="104"
          viewBox="0 0 104 104"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle
            cx="52"
            cy="52"
            r="46"
            fill="rgba(255,255,255,0.04)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.2"
          />
          {ticks.map((deg) => {
            const isMajor = deg % 90 === 0;
            const isMid = deg % 30 === 0;
            const outer = polarToCartesian(52, 52, 44, deg);
            const inner = polarToCartesian(52, 52, isMajor ? 36 : isMid ? 39 : 41, deg);
            return (
              <line
                key={deg}
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke={isMajor ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.2)'}
                strokeWidth={isMajor ? 1.8 : 1}
              />
            );
          })}

          {/* Arabic cardinal markers */}
          <text x="52" y="24" textAnchor="middle" fill="#F6C453" fontSize="9.5" fontWeight="700" fontFamily="Cairo, sans-serif">ش</text>
          <text x="82" y="55" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="9" fontWeight="600" fontFamily="Cairo, sans-serif">ق</text>
          <text x="52" y="88" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="9" fontWeight="600" fontFamily="Cairo, sans-serif">ج</text>
          <text x="22" y="55" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="9" fontWeight="600" fontFamily="Cairo, sans-serif">غ</text>

          {/* Rotated directional arrow needle */}
          <g transform={`rotate(${normalizedDeg} 52 52)`}>
            <line
              x1="52"
              y1="72"
              x2="52"
              y2="31"
              stroke="#7CE8B8"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <polygon points="52,25 47.5,35 56.5,35" fill="#7CE8B8" />
            <circle cx="52" cy="72" r="2.6" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" />
          </g>
          <circle cx="52" cy="52" r="3.4" fill="#FFFFFF" />
        </svg>
      </div>

      <p className="border-t border-white/[0.09] pt-2.5 text-[12px] text-white/68 tabular-nums">
        {STRINGS.wind_gusts}:{' '}
        <strong className="font-semibold text-white">
          {gusts} {unitLabel}
        </strong>
      </p>
    </GlassCard>
  );
}

function UvGaugeCard({ uvIndex, uvIndexMax }: { uvIndex: number; uvIndexMax: number }) {
  const uid = useId();
  const rounded = Math.round(uvIndex * 10) / 10;
  const info = getUvLevelInfo(rounded);
  const clamped = Math.max(0, Math.min(12, rounded));
  const angle = -125 + (clamped / 12) * 250;
  const pointer = polarToCartesian(66, 62, 46, angle);
  const arcPath = describeArc(66, 62, 46, -125, 125);
  const gradId = `uv-arc-${uid}`;

  return (
    <GlassCard as="section" ariaLabel={STRINGS.uv_index} className="flex flex-col justify-between">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
        <Sun className="h-4 w-4 text-[#FB923C]" strokeWidth={2} aria-hidden="true" />
        <h2>{STRINGS.uv_index}</h2>
      </div>

      <div className="my-2 flex flex-col items-center">
        <svg width="132" height="92" viewBox="0 0 132 92" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="30%" stopColor="#F6C453" />
              <stop offset="56%" stopColor="#FB923C" />
              <stop offset="80%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>
          <path
            d={arcPath}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d={arcPath}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle
            cx={pointer.x}
            cy={pointer.y}
            r="6"
            fill="#FFFFFF"
            stroke={info.color}
            strokeWidth="2.8"
          />
          <text
            x="66"
            y="60"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="26"
            fontWeight="700"
            fontFamily="Cairo, sans-serif"
          >
            {Math.round(rounded)}
          </text>
          <text
            x="66"
            y="78"
            textAnchor="middle"
            fill={info.color}
            fontSize="12"
            fontWeight="700"
            fontFamily="Cairo, sans-serif"
          >
            {info.label}
          </text>
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/[0.09] pt-2.5 text-[12px]">
        <span className="truncate text-white/68">{info.advice}</span>
        <span className="shrink-0 font-semibold text-white/85 tabular-nums">
          الذروة {Math.round(uvIndexMax)}
        </span>
      </div>
    </GlassCard>
  );
}

function PressureGaugeCard({
  pressureMsl,
  trend,
  trendLabel,
}: {
  pressureMsl: number;
  trend: 'rising' | 'falling' | 'steady';
  trendLabel: string;
}) {
  const rounded = Math.round(pressureMsl);
  const clamped = Math.max(970, Math.min(1045, pressureMsl));
  const frac = (clamped - 970) / 75;
  const angle = -125 + frac * 250;
  const trackArc = describeArc(66, 62, 46, -125, 125);
  const activeArc = describeArc(66, 62, 46, -125, Math.max(-122, angle));
  const pointer = polarToCartesian(66, 62, 46, angle);
  const TrendIcon = trend === 'rising' ? TrendingUp : trend === 'falling' ? TrendingDown : Minus;

  return (
    <GlassCard as="section" ariaLabel={STRINGS.pressure} className="flex flex-col justify-between">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
        <Gauge className="h-4 w-4 text-[#5CC8FF]" strokeWidth={2} aria-hidden="true" />
        <h2>{STRINGS.pressure}</h2>
      </div>

      <div className="my-2 flex flex-col items-center">
        <svg width="132" height="92" viewBox="0 0 132 92" aria-hidden="true">
          <path
            d={trackArc}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray="2 5"
          />
          <path
            d={activeArc}
            fill="none"
            stroke="#5CC8FF"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <circle
            cx={pointer.x}
            cy={pointer.y}
            r="5.5"
            fill="#FFFFFF"
            stroke="#5CC8FF"
            strokeWidth="2.4"
          />
          <text
            x="66"
            y="60"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="23"
            fontWeight="700"
            fontFamily="Cairo, sans-serif"
          >
            {rounded}
          </text>
          <text
            x="66"
            y="76"
            textAnchor="middle"
            fill="rgba(255,255,255,0.62)"
            fontSize="11"
            fontWeight="600"
            fontFamily="Cairo, sans-serif"
          >
            hPa
          </text>
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/[0.09] pt-2.5 text-[12px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white/85">
          <TrendIcon className="h-3.5 w-3.5 text-[#5CC8FF]" strokeWidth={2.2} aria-hidden="true" />
          {trendLabel}
        </span>
        <span className="text-white/55 tabular-nums">مستوى سطح البحر</span>
      </div>
    </GlassCard>
  );
}

function HumidityCard({
  humidity,
  dewPointDisplay,
}: {
  humidity: number;
  dewPointDisplay: string;
}) {
  const uid = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(humidity)));
  const fillW = Math.round((clamped / 100) * 200);
  const comfort = getHumidityComfort(clamped);
  const gradId = `hum-grad-${uid}`;

  return (
    <GlassCard as="section" ariaLabel={STRINGS.humidity} className="flex flex-col justify-between">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
        <Droplet className="h-4 w-4 text-[#5CC8FF]" strokeWidth={2} aria-hidden="true" />
        <h2>{STRINGS.humidity}</h2>
      </div>

      <div className="my-3">
        <div className="flex items-baseline justify-between gap-2">
          <p dir="ltr" className="text-[36px] leading-none font-bold text-white tabular-nums">
            {clamped}%
          </p>
          <span className="text-[13px] font-semibold text-[#7DD3FC]">{comfort}</span>
        </div>

        <div dir="ltr" className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.12]">
          <svg
            viewBox="0 0 200 8"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="block h-full w-full"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#93C5FD" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            {clamped > 0 && (
              <rect x="0" y="0" width={Math.max(6, fillW)} height="8" fill={`url(#${gradId})`} />
            )}
          </svg>
        </div>

        <div dir="ltr" className="mt-2 flex justify-between text-[11px] font-medium text-white/45 tabular-nums">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>

      <p className="border-t border-white/[0.09] pt-2.5 text-[12px] text-white/68 tabular-nums">
        {STRINGS.dew_point}: <strong className="font-semibold text-white">{dewPointDisplay}</strong>
      </p>
    </GlassCard>
  );
}

function VisibilityCloudCard({
  visibilityKm,
  cloudCover,
  cloudLow,
  cloudMid,
  cloudHigh,
}: {
  visibilityKm: number;
  cloudCover: number;
  cloudLow: number;
  cloudMid: number;
  cloudHigh: number;
}) {
  const layers = [
    { label: 'عالية', value: Math.round(cloudHigh) },
    { label: 'متوسطة', value: Math.round(cloudMid) },
    { label: 'منخفضة', value: Math.round(cloudLow) },
  ];

  return (
    <GlassCard as="section" ariaLabel={`${STRINGS.visibility} و${STRINGS.cloud_cover}`}>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
        {/* Visibility half */}
        <div className="flex flex-col justify-between">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
            <Eye className="h-4 w-4 text-white/80" strokeWidth={2} aria-hidden="true" />
            <h2>{STRINGS.visibility}</h2>
          </div>
          <div className="mt-3">
            <p className="text-[30px] leading-none font-bold text-white tabular-nums">
              {visibilityKm} <span className="text-[16px] font-medium text-white/65">كم</span>
            </p>
            <p className="mt-2 text-[13px] text-white/72">{getVisibilityDescriptor(visibilityKm)}</p>
          </div>
        </div>

        {/* Cloud cover + 3-layer deck */}
        <div className="border-t border-white/[0.09] pt-4 sm:border-s sm:border-t-0 sm:ps-6 sm:pt-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
              <Cloud className="h-4 w-4 text-white/80" strokeWidth={2} aria-hidden="true" />
              <h2>{STRINGS.cloud_cover}</h2>
            </div>
            <span dir="ltr" className="text-[15px] font-bold text-white tabular-nums">
              {Math.round(cloudCover)}%
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {layers.map((layer) => {
              const clamped = Math.max(0, Math.min(100, layer.value));
              return (
                <div key={layer.label} className="flex items-center gap-3 text-[12px]">
                  <span className="w-12 shrink-0 text-white/65">{layer.label}</span>
                  <div dir="ltr" className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.12]">
                    <svg
                      viewBox="0 0 100 6"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="block h-full w-full"
                    >
                      {clamped > 0 && (
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(3, clamped)}
                          height="6"
                          fill="#E2E8F0"
                          fillOpacity="0.88"
                        />
                      )}
                    </svg>
                  </div>
                  <span dir="ltr" className="w-8 shrink-0 text-right font-semibold text-white tabular-nums">
                    {clamped}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
