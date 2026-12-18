import { STRINGS } from '../config/strings';
import type { GeoLocation } from '../types/location';
import type { HourlyEntry } from '../types/weather';

const WIND_CARDINALS_8 = [
  'شمالية',
  'شمالية شرقية',
  'شرقية',
  'جنوبية شرقية',
  'جنوبية',
  'جنوبية غربية',
  'غربية',
  'شمالية غربية',
] as const;

const WIND_CARDINALS_SHORT = ['ش', 'ش.ق', 'ق', 'ج.ق', 'ج', 'ج.غ', 'غ', 'ش.غ'] as const;

export function windDirectionLabel(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return WIND_CARDINALS_8[idx];
}

export function windDirectionShort(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return WIND_CARDINALS_SHORT[idx];
}

export interface UvLevelInfo {
  label: string;
  advice: string;
  color: string;
  textClass: string;
}

export function getUvLevelInfo(uv: number): UvLevelInfo {
  if (uv < 3) {
    return {
      label: 'منخفض',
      advice: 'آمن للأنشطة الخارجية المعتادة',
      color: '#4ADE80',
      textClass: 'text-[#4ADE80]',
    };
  }
  if (uv < 6) {
    return {
      label: 'معتدل',
      advice: 'يُنصح بالظل وقت الذروة',
      color: '#F6C453',
      textClass: 'text-[#F6C453]',
    };
  }
  if (uv < 8) {
    return {
      label: 'مرتفع',
      advice: 'استخدم واقياً ونظارة شمسية',
      color: '#FB923C',
      textClass: 'text-[#FB923C]',
    };
  }
  if (uv < 11) {
    return {
      label: 'مرتفع جداً',
      advice: 'قلّل التعرض المباشر للشمس',
      color: '#F87171',
      textClass: 'text-[#F87171]',
    };
  }
  return {
    label: 'شديد',
    advice: 'تجنّب الشمس المباشرة قدر الإمكان',
    color: '#C084FC',
    textClass: 'text-[#C084FC]',
  };
}

export type PressureTrend = 'rising' | 'falling' | 'steady';

export function getPressureTrend(
  currentPressureMsl: number,
  hourly: HourlyEntry[],
  nowEpoch: number
): { trend: PressureTrend; label: string; delta: number } {
  const targetEpoch = nowEpoch + 3 * 3600;
  let future: HourlyEntry | null = null;
  let bestDiff = Infinity;
  for (const entry of hourly) {
    const diff = Math.abs(entry.epochSeconds - targetEpoch);
    if (diff < bestDiff) {
      bestDiff = diff;
      future = entry;
    }
  }
  if (!future || bestDiff > 4 * 3600) {
    return { trend: 'steady', label: 'مستقر', delta: 0 };
  }
  const delta = future.pressureMsl - currentPressureMsl;
  if (delta >= 0.8) {
    return { trend: 'rising', label: 'يميل للارتفاع', delta };
  }
  if (delta <= -0.8) {
    return { trend: 'falling', label: 'يميل للانخفاض', delta };
  }
  return { trend: 'steady', label: 'مستقر', delta };
}

export function getHumidityComfort(humidity: number): string {
  if (humidity < 25) return 'جاف جداً';
  if (humidity < 40) return 'جاف ومعتدل';
  if (humidity <= 60) return 'مريح';
  if (humidity <= 75) return 'رطب قليلاً';
  return 'رطب مرتفع';
}

export function getVisibilityDescriptor(visibilityKm: number): string {
  if (visibilityKm >= 20) return 'رؤية صافية ممتازة';
  if (visibilityKm >= 10) return 'رؤية واضحة';
  if (visibilityKm >= 5) return 'رؤية جيدة نسبياً';
  if (visibilityKm >= 2) return 'ضبابية خفيفة';
  return 'رؤية محدودة';
}

export function getCapeDescriptor(cape: number): { label: string; textClass: string } {
  if (cape < 300) return { label: 'مستقر', textClass: 'text-[#4ADE80]' };
  if (cape < 1000) return { label: 'اضطراب ضعيف', textClass: 'text-[#F6C453]' };
  if (cape < 2500) return { label: 'اضطراب متوسط', textClass: 'text-[#FB923C]' };
  return { label: 'نشاط رعدي قوي', textClass: 'text-[#F87171]' };
}

export function getLiftedIndexDescriptor(li: number): { label: string; textClass: string } {
  if (li > 2) return { label: 'جو مستقر جداً', textClass: 'text-[#4ADE80]' };
  if (li >= 0) return { label: 'مستقر', textClass: 'text-white/80' };
  if (li >= -3) return { label: 'احتمال عدم استقرار', textClass: 'text-[#F6C453]' };
  if (li >= -6) return { label: 'غير مستقر', textClass: 'text-[#FB923C]' };
  return { label: 'شديد عدم الاستقرار', textClass: 'text-[#F87171]' };
}

export function getMoonPhaseLabel(fraction: number): string {
  const f = ((fraction % 1) + 1) % 1;
  if (f < 0.0625 || f >= 0.9375) return STRINGS.moon_new;
  if (f < 0.1875) return STRINGS.moon_waxing_crescent;
  if (f < 0.3125) return STRINGS.moon_first_quarter;
  if (f < 0.4375) return STRINGS.moon_waxing_gibbous;
  if (f < 0.5625) return STRINGS.moon_full;
  if (f < 0.6875) return STRINGS.moon_waning_gibbous;
  if (f < 0.8125) return STRINGS.moon_last_quarter;
  return STRINGS.moon_waning_crescent;
}

export function formatDurationArabic(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  if (hours === 0) return `${minutes} د`;
  if (minutes === 0) return `${hours} س`;
  return `${hours} س ${minutes} د`;
}

export function usAqiHexColor(aqi: number): string {
  if (aqi <= 50) return '#4ADE80';
  if (aqi <= 100) return '#F6C453';
  if (aqi <= 150) return '#FB923C';
  if (aqi <= 200) return '#F87171';
  if (aqi <= 300) return '#C084FC';
  return '#FB7185';
}

export function euAqiHexColor(aqi: number): string {
  if (aqi <= 19) return '#4ADE80';
  if (aqi <= 39) return '#A3E635';
  if (aqi <= 59) return '#F6C453';
  if (aqi <= 79) return '#FB923C';
  if (aqi <= 99) return '#F87171';
  return '#C084FC';
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Builds a smooth cubic-Bezier SVG path passing through every supplied point
 * using a clamped Catmull-Rom spline with zero horizontal overshoot.
 */
export function buildSmoothSplinePath(points: Point2D[], tension = 0.2): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
  }

  const parts: string[] = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    parts.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
    );
  }
  return parts.join(' ');
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): Point2D {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const start = polarToCartesian(cx, cy, radius, startAngleDeg);
  const end = polarToCartesian(cx, cy, radius, endAngleDeg);
  const sweep = endAngleDeg - startAngleDeg;
  const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 ${largeArc} ${sweepFlag} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function locationsMatch(a: GeoLocation | null, b: GeoLocation | null): boolean {
  if (!a || !b) return false;
  return (
    Math.abs(a.latitude - b.latitude) < 0.015 &&
    Math.abs(a.longitude - b.longitude) < 0.015
  );
}

/**
 * Verified city coordinates used as instant one-tap shortcuts on the empty
 * landing view and search screen. Selecting any city triggers live Open-Meteo
 * weather and air-quality requests with no hardcoded forecasts.
 */
export const QUICK_CITIES: GeoLocation[] = [
  {
    id: 98182,
    name: 'بغداد',
    admin1: 'بغداد',
    admin2: null,
    country: 'العراق',
    countryCode: 'IQ',
    latitude: 33.3152,
    longitude: 44.3661,
    timezone: 'Asia/Baghdad',
  },
  {
    id: 108410,
    name: 'الرياض',
    admin1: 'الرياض',
    admin2: null,
    country: 'السعودية',
    countryCode: 'SA',
    latitude: 24.7136,
    longitude: 46.6753,
    timezone: 'Asia/Riyadh',
  },
  {
    id: 360630,
    name: 'القاهرة',
    admin1: 'القاهرة',
    admin2: null,
    country: 'مصر',
    countryCode: 'EG',
    latitude: 30.0444,
    longitude: 31.2357,
    timezone: 'Africa/Cairo',
  },
  {
    id: 292223,
    name: 'دبي',
    admin1: 'دبي',
    admin2: null,
    country: 'الإمارات',
    countryCode: 'AE',
    latitude: 25.2048,
    longitude: 55.2708,
    timezone: 'Asia/Dubai',
  },
  {
    id: 250441,
    name: 'عمّان',
    admin1: 'عمّان',
    admin2: null,
    country: 'الأردن',
    countryCode: 'JO',
    latitude: 31.9454,
    longitude: 35.9284,
    timezone: 'Asia/Amman',
  },
  {
    id: 276781,
    name: 'بيروت',
    admin1: 'بيروت',
    admin2: null,
    country: 'لبنان',
    countryCode: 'LB',
    latitude: 33.8938,
    longitude: 35.5018,
    timezone: 'Asia/Beirut',
  },
  {
    id: 290030,
    name: 'الدوحة',
    admin1: 'الدوحة',
    admin2: null,
    country: 'قطر',
    countryCode: 'QA',
    latitude: 25.2854,
    longitude: 51.531,
    timezone: 'Asia/Qatar',
  },
  {
    id: 2643743,
    name: 'لندن',
    admin1: 'لندن الكبرى',
    admin2: null,
    country: 'المملكة المتحدة',
    countryCode: 'GB',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
];
