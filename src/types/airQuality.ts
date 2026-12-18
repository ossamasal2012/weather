import type { StringKey } from '../config/strings';

export interface HourlyAirQualityEntry {
  time: string;
  epochSeconds: number;
  pm10: number | null;
  pm2_5: number | null;
  carbonMonoxide: number | null;
  carbonDioxide: number | null;
  nitrogenDioxide: number | null;
  sulphurDioxide: number | null;
  ozone: number | null;
  aerosolOpticalDepth: number | null;
  dust: number | null;
  uvIndex: number | null;
  uvIndexClearSky: number | null;
  methane: number | null;
  europeanAqi: number | null;
  europeanAqiPm2_5: number | null;
  europeanAqiPm10: number | null;
  europeanAqiNitrogenDioxide: number | null;
  europeanAqiOzone: number | null;
  europeanAqiSulphurDioxide: number | null;
  usAqi: number | null;
  usAqiPm2_5: number | null;
  usAqiPm10: number | null;
  usAqiNitrogenDioxide: number | null;
  usAqiOzone: number | null;
  usAqiSulphurDioxide: number | null;
  usAqiCarbonMonoxide: number | null;
  formaldehyde: number | null;
  glyoxal: number | null;
  peroxyacylNitrates: number | null;
  seaSaltAerosol: number | null;
  nitrogenMonoxide: number | null;
}

export interface AirQualityBundle {
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffsetSeconds: number;
  hourly: HourlyAirQualityEntry[];
}

export enum UsAqiCategory {
  GOOD = 'GOOD',
  MODERATE = 'MODERATE',
  UNHEALTHY_SENSITIVE = 'UNHEALTHY_SENSITIVE',
  UNHEALTHY = 'UNHEALTHY',
  VERY_UNHEALTHY = 'VERY_UNHEALTHY',
  HAZARDOUS = 'HAZARDOUS',
}

export enum EuropeanAqiCategory {
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  MODERATE = 'MODERATE',
  POOR = 'POOR',
  VERY_POOR = 'VERY_POOR',
  EXTREMELY_POOR = 'EXTREMELY_POOR',
}

export interface UsAqiMeta {
  labelKey: StringKey;
  adviceKey: StringKey;
  bgClass: string;
  textClass: string;
}

export interface EuropeanAqiMeta {
  labelKey: StringKey;
  bgClass: string;
}

export const US_AQI_META: Record<UsAqiCategory, UsAqiMeta> = {
  [UsAqiCategory.GOOD]: {
    labelKey: 'aqi_good',
    adviceKey: 'advice_good',
    bgClass: 'bg-[#4CAF50]',
    textClass: 'text-[#4CAF50]',
  },
  [UsAqiCategory.MODERATE]: {
    labelKey: 'aqi_moderate',
    adviceKey: 'advice_moderate',
    bgClass: 'bg-[#FFC107]',
    textClass: 'text-[#FFC107]',
  },
  [UsAqiCategory.UNHEALTHY_SENSITIVE]: {
    labelKey: 'aqi_usg',
    adviceKey: 'advice_usg',
    bgClass: 'bg-[#FF9800]',
    textClass: 'text-[#FF9800]',
  },
  [UsAqiCategory.UNHEALTHY]: {
    labelKey: 'aqi_unhealthy',
    adviceKey: 'advice_unhealthy',
    bgClass: 'bg-[#F4511E]',
    textClass: 'text-[#F4511E]',
  },
  [UsAqiCategory.VERY_UNHEALTHY]: {
    labelKey: 'aqi_very_unhealthy',
    adviceKey: 'advice_very_unhealthy',
    bgClass: 'bg-[#8E24AA]',
    textClass: 'text-[#8E24AA]',
  },
  [UsAqiCategory.HAZARDOUS]: {
    labelKey: 'aqi_hazardous',
    adviceKey: 'advice_hazardous',
    bgClass: 'bg-[#7E0023]',
    textClass: 'text-[#FF6B8A]',
  },
};

export const EU_AQI_META: Record<EuropeanAqiCategory, EuropeanAqiMeta> = {
  [EuropeanAqiCategory.GOOD]: { labelKey: 'eaqi_good', bgClass: 'bg-[#50C878]' },
  [EuropeanAqiCategory.FAIR]: { labelKey: 'eaqi_fair', bgClass: 'bg-[#A8D95B]' },
  [EuropeanAqiCategory.MODERATE]: { labelKey: 'eaqi_moderate', bgClass: 'bg-[#FFC107]' },
  [EuropeanAqiCategory.POOR]: { labelKey: 'eaqi_poor', bgClass: 'bg-[#FF7043]' },
  [EuropeanAqiCategory.VERY_POOR]: { labelKey: 'eaqi_very_poor', bgClass: 'bg-[#B71C1C]' },
  [EuropeanAqiCategory.EXTREMELY_POOR]: { labelKey: 'eaqi_extremely_poor', bgClass: 'bg-[#6A1B4D]' },
};

export function usAqiCategoryFromValue(aqi: number): UsAqiCategory {
  if (aqi <= 50) return UsAqiCategory.GOOD;
  if (aqi <= 100) return UsAqiCategory.MODERATE;
  if (aqi <= 150) return UsAqiCategory.UNHEALTHY_SENSITIVE;
  if (aqi <= 200) return UsAqiCategory.UNHEALTHY;
  if (aqi <= 300) return UsAqiCategory.VERY_UNHEALTHY;
  return UsAqiCategory.HAZARDOUS;
}

export function europeanAqiCategoryFromValue(aqi: number): EuropeanAqiCategory {
  if (aqi <= 19) return EuropeanAqiCategory.GOOD;
  if (aqi <= 39) return EuropeanAqiCategory.FAIR;
  if (aqi <= 59) return EuropeanAqiCategory.MODERATE;
  if (aqi <= 79) return EuropeanAqiCategory.POOR;
  if (aqi <= 99) return EuropeanAqiCategory.VERY_POOR;
  return EuropeanAqiCategory.EXTREMELY_POOR;
}

export function getCurrentAirQuality(bundle: AirQualityBundle | null): HourlyAirQualityEntry | null {
  if (!bundle || bundle.hourly.length === 0) return null;
  const nowEpoch = Math.floor(Date.now() / 1000);
  let best = bundle.hourly[0];
  let bestDiff = Math.abs(best.epochSeconds - nowEpoch);
  for (let i = 1; i < bundle.hourly.length; i++) {
    const diff = Math.abs(bundle.hourly[i].epochSeconds - nowEpoch);
    if (diff < bestDiff) {
      best = bundle.hourly[i];
      bestDiff = diff;
    }
  }
  return best;
}

export function getDominantUsPollutant(entry: HourlyAirQualityEntry): { name: string; value: number } | null {
  const candidates: Array<{ name: string; value: number | null }> = [
    { name: 'PM2.5', value: entry.usAqiPm2_5 },
    { name: 'PM10', value: entry.usAqiPm10 },
    { name: 'O₃', value: entry.usAqiOzone },
    { name: 'NO₂', value: entry.usAqiNitrogenDioxide },
    { name: 'SO₂', value: entry.usAqiSulphurDioxide },
    { name: 'CO', value: entry.usAqiCarbonMonoxide },
  ];

  let best: { name: string; value: number } | null = null;
  for (const c of candidates) {
    if (c.value !== null && (best === null || c.value > best.value)) {
      best = { name: c.name, value: c.value };
    }
  }
  return best;
}
