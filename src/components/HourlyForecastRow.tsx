import { ChevronLeft, ChevronRight, Clock, Droplets } from 'lucide-react';
import { useId, useMemo, useRef, useState } from 'react';
import { STRINGS } from '../config/strings';
import type { HourlyEntry, TemperatureUnit, WindUnit } from '../types/weather';
import { hourLabel, signedTemp } from '../utils/formatters';
import {
  convertTemperature,
  convertWindSpeed,
  windUnitLabel,
} from '../utils/unitConverters';
import { conditionForWeatherCode, stringKeyForWeatherCode } from '../utils/weatherCode';
import { buildSmoothSplinePath, type Point2D } from '../utils/weatherMetrics';
import { GlassCard } from './GlassCard';
import { WeatherIcon } from './WeatherIcon';

type ChartMode = 'temp' | 'precip' | 'wind' | 'uv';

interface HourlyForecastRowProps {
  hours: HourlyEntry[];
  utcOffsetSeconds: number;
  nowEpoch: number;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
  unitSuffix: string;
}

const COL_WIDTH = 72;
const SVG_HEIGHT = 112;
const PLOT_TOP = 28;
const PLOT_BOTTOM = 94;

const MODE_OPTIONS: Array<{ id: ChartMode; label: string; stroke: string; fillTop: string }> = [
  { id: 'temp', label: 'الحرارة', stroke: '#F6C453', fillTop: 'rgba(246,196,83,0.34)' },
  { id: 'precip', label: 'الهطول', stroke: '#5CC8FF', fillTop: 'rgba(92,200,255,0.36)' },
  { id: 'wind', label: 'الرياح', stroke: '#7CE8B8', fillTop: 'rgba(124,232,184,0.32)' },
  { id: 'uv', label: 'الأشعة', stroke: '#FB923C', fillTop: 'rgba(251,146,60,0.34)' },
];

export function HourlyForecastRow({
  hours,
  utcOffsetSeconds,
  nowEpoch,
  tempUnit,
  windUnit,
  unitSuffix,
}: HourlyForecastRowProps) {
  const uid = useId();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<ChartMode>('temp');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const windLabel = windUnitLabel(windUnit);
  const activeMode = MODE_OPTIONS.find((item) => item.id === mode) ?? MODE_OPTIONS[0];

  const series = useMemo(() => {
    return hours.map((entry) => {
      switch (mode) {
        case 'temp':
          return convertTemperature(entry.temperature, tempUnit);
        case 'precip':
          return entry.precipitationProbability ?? (entry.precipitation > 0 ? 50 : 0);
        case 'wind':
          return convertWindSpeed(entry.windSpeed10m, windUnit);
        case 'uv':
          return entry.uvIndex;
      }
    });
  }, [hours, mode, tempUnit, windUnit]);

  const totalWidth = Math.max(hours.length * COL_WIDTH, COL_WIDTH);

  const { points, linePath, areaPath } = useMemo(() => {
    if (series.length === 0) {
      return { points: [] as Point2D[], linePath: '', areaPath: '' };
    }

    let minVal = Math.min(...series);
    let maxVal = Math.max(...series);

    if (mode === 'precip') {
      minVal = 0;
      maxVal = Math.max(100, maxVal);
    } else if (mode === 'uv') {
      minVal = 0;
      maxVal = Math.max(11, Math.ceil(maxVal));
    } else if (mode === 'wind') {
      minVal = 0;
      maxVal = Math.max(15, maxVal);
    } else if (maxVal - minVal < 2) {
      minVal -= 1;
      maxVal += 1;
    }

    const span = Math.max(0.001, maxVal - minVal);
    const plotH = PLOT_BOTTOM - PLOT_TOP;

    // Align index 0 ("الآن") with the rightmost RTL column center
    const computed: Point2D[] = series.map((val, i) => {
      const x = totalWidth - (i * COL_WIDTH + COL_WIDTH / 2);
      const y = PLOT_BOTTOM - ((val - minVal) / span) * plotH;
      return { x, y };
    });

    const leftToRight = [...computed].reverse();
    const spline = buildSmoothSplinePath(leftToRight, 0.18);
    const first = leftToRight[0];
    const last = leftToRight[leftToRight.length - 1];
    const area =
      leftToRight.length > 1
        ? `${spline} L ${last.x.toFixed(2)} ${SVG_HEIGHT} L ${first.x.toFixed(2)} ${SVG_HEIGHT} Z`
        : '';

    return { points: computed, linePath: spline, areaPath: area };
  }, [series, mode, totalWidth]);

  if (hours.length === 0) return null;

  const safeIdx = Math.min(selectedIdx, hours.length - 1);
  const selectedHour = hours[safeIdx];
  const selectedPoint = points[safeIdx];
  const isFirstNow = (idx: number, entry: HourlyEntry) =>
    idx === 0 && Math.abs(entry.epochSeconds - nowEpoch) <= 2700;

  const formatNodeValue = (value: number): string => {
    switch (mode) {
      case 'temp':
        return signedTemp(value, unitSuffix);
      case 'precip':
        return `${Math.round(value)}%`;
      case 'wind':
        return `${Math.round(value)}`;
      case 'uv':
        return value.toFixed(value >= 10 ? 0 : 1).replace(/\.0$/, '');
    }
  };

  const scrollTrack = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const gradId = `hourly-area-${uid}`;
  const selectedConditionText = STRINGS[stringKeyForWeatherCode(selectedHour.weatherCode)];
  const selectedTempText = signedTemp(
    convertTemperature(selectedHour.temperature, tempUnit),
    unitSuffix
  );
  const selectedFeelsText = signedTemp(
    convertTemperature(selectedHour.apparentTemperature, tempUnit),
    unitSuffix
  );
  const selectedWindText = `${Math.round(convertWindSpeed(selectedHour.windSpeed10m, windUnit))} ${windLabel}`;
  const selectedTimeText = isFirstNow(safeIdx, selectedHour)
    ? STRINGS.now
    : hourLabel(selectedHour.epochSeconds, utcOffsetSeconds);

  return (
    <GlassCard as="section" ariaLabel={STRINGS.hourly_forecast} noPadding className="overflow-hidden">
      {/* Header row with title, mode selector, and desktop scroll chevrons */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-white/70">
            <Clock className="h-4 w-4 shrink-0 text-white/70" strokeWidth={2} aria-hidden="true" />
            <h2>{STRINGS.hourly_forecast}</h2>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-white/85 tabular-nums sm:text-[14px]">
            <strong className="font-semibold text-white">{selectedTimeText}</strong>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span>{selectedConditionText}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="font-semibold text-white">{selectedTempText}</span>
            <span aria-hidden="true" className="hidden text-white/35 sm:inline">·</span>
            <span className="hidden text-white/70 sm:inline">
              {STRINGS.feels_like} {selectedFeelsText}
            </span>
            <span aria-hidden="true" className="hidden text-white/35 md:inline">·</span>
            <span className="hidden text-white/70 md:inline">
              {STRINGS.wind} {selectedWindText}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="نوع القراءة الساعية"
            className="flex items-center rounded-xl border border-white/[0.12] bg-black/25 p-1"
          >
            {MODE_OPTIONS.map((option) => {
              const active = option.id === mode;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(option.id)}
                  className={`min-h-[34px] rounded-lg px-3 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 sm:text-[13px] ${
                    active
                      ? 'bg-[#F6C453] text-[#111622]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() => scrollTrack(COL_WIDTH * 4)}
              aria-label="الساعات السابقة"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.14] hover:text-white"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(-COL_WIDTH * 4)}
              aria-label="الساعات التالية"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.14] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized scrollable SVG spline + hourly column track */}
      <div
        ref={scrollRef}
        className="no-scrollbar mt-4 overflow-x-auto px-3 pb-4 sm:px-4 sm:pb-5"
      >
        <div className="relative w-max">
          <div dir="ltr">
          <svg
            width={totalWidth}
            height={SVG_HEIGHT}
            viewBox={`0 0 ${totalWidth} ${SVG_HEIGHT}`}
            aria-hidden="true"
            className="block select-none"
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activeMode.fillTop} />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
              </linearGradient>
            </defs>

            {/* Subtle horizontal reference hairlines */}
            <line
              x1="0"
              y1={PLOT_TOP}
              x2={totalWidth}
              y2={PLOT_TOP}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 5"
            />
            <line
              x1="0"
              y1={PLOT_BOTTOM}
              x2={totalWidth}
              y2={PLOT_BOTTOM}
              stroke="rgba(255,255,255,0.08)"
            />

            {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={activeMode.stroke}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Vertical guide hairline at selected hour */}
            {selectedPoint && (
              <line
                x1={selectedPoint.x}
                y1={selectedPoint.y}
                x2={selectedPoint.x}
                y2={SVG_HEIGHT}
                stroke="rgba(255,255,255,0.32)"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
            )}

            {/* Data point labels & nodes */}
            {points.map((pt, i) => {
              const isSelected = i === safeIdx;
              return (
                <g key={hours[i].time}>
                  <text
                    x={pt.x}
                    y={pt.y - 11}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.72)'}
                    fontSize={isSelected ? 13 : 11.5}
                    fontWeight={isSelected ? 700 : 500}
                    fontFamily="Cairo, sans-serif"
                  >
                    {formatNodeValue(series[i])}
                  </text>
                  {isSelected ? (
                    <>
                      <circle cx={pt.x} cy={pt.y} r={8.5} fill={activeMode.stroke} fillOpacity={0.28} />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={4.5}
                        fill="#FFFFFF"
                        stroke={activeMode.stroke}
                        strokeWidth={2.2}
                      />
                    </>
                  ) : (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={2.4}
                      fill={activeMode.stroke}
                      fillOpacity={0.78}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          </div>

          {/* Aligned RTL hourly selector columns */}
          <div className="mt-1 flex">
            {hours.map((entry, idx) => {
              const isSelected = idx === safeIdx;
              const label = isFirstNow(idx, entry)
                ? STRINGS.now
                : hourLabel(entry.epochSeconds, utcOffsetSeconds);
              const precipProb = entry.precipitationProbability ?? 0;

              return (
                <button
                  key={entry.time}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onFocus={() => setSelectedIdx(idx)}
                  className={`flex w-[72px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2.5 text-center transition-colors duration-150 ${
                    isSelected
                      ? 'bg-white/[0.13] text-white'
                      : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <WeatherIcon
                    condition={conditionForWeatherCode(entry.weatherCode)}
                    isDay={entry.isDay}
                    size={28}
                  />
                  <span className="flex h-4 items-center gap-0.5 text-[11px] font-semibold text-[#7DD3FC] tabular-nums">
                    {precipProb > 0 ? (
                      <>
                        <Droplets className="h-2.5 w-2.5" strokeWidth={2.4} aria-hidden="true" />
                        <span>{precipProb}%</span>
                      </>
                    ) : null}
                  </span>
                  <span
                    className={`text-[12px] whitespace-nowrap tabular-nums ${
                      isSelected ? 'font-bold text-white' : 'font-medium text-white/68'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {mode === 'wind' && (
        <div className="border-t border-white/[0.08] px-5 py-2 text-[11px] font-medium text-white/55 sm:px-6">
          القيم بوحدة {windLabel}
        </div>
      )}
    </GlassCard>
  );
}
