import { API_CONFIG } from '../config/constants';
import type { AirQualityBundle, HourlyAirQualityEntry } from '../types/airQuality';
import type { AirQualityHourlyDto, AirQualityResponseDto } from '../types/dto';
import { parseEpochSeconds } from '../utils/formatters';
import { fetchJsonWithTimeout } from './http';

const HOURLY_PARAMS = [
  'pm10',
  'pm2_5',
  'carbon_monoxide',
  'carbon_dioxide',
  'nitrogen_dioxide',
  'sulphur_dioxide',
  'ozone',
  'aerosol_optical_depth',
  'dust',
  'uv_index',
  'uv_index_clear_sky',
  'methane',
  'european_aqi',
  'european_aqi_pm2_5',
  'european_aqi_pm10',
  'european_aqi_nitrogen_dioxide',
  'european_aqi_ozone',
  'european_aqi_sulphur_dioxide',
  'us_aqi',
  'us_aqi_pm2_5',
  'us_aqi_pm10',
  'us_aqi_nitrogen_dioxide',
  'us_aqi_ozone',
  'us_aqi_sulphur_dioxide',
  'us_aqi_carbon_monoxide',
  'formaldehyde',
  'glyoxal',
  'peroxyacyl_nitrates',
  'sea_salt_aerosol',
  'nitrogen_monoxide',
];

function at(arr: Array<number | null> | undefined, index: number): number | null {
  if (!arr || index < 0 || index >= arr.length) return null;
  const val = arr[index];
  return val === undefined ? null : val;
}

function mapHourly(
  dto: AirQualityHourlyDto | null | undefined,
  offset: number
): HourlyAirQualityEntry[] {
  const times = dto?.time ?? [];
  return times.map((iso, i) => ({
    time: iso,
    epochSeconds: parseEpochSeconds(iso, offset),
    pm10: at(dto?.pm10, i),
    pm2_5: at(dto?.pm2_5, i),
    carbonMonoxide: at(dto?.carbon_monoxide, i),
    carbonDioxide: at(dto?.carbon_dioxide, i),
    nitrogenDioxide: at(dto?.nitrogen_dioxide, i),
    sulphurDioxide: at(dto?.sulphur_dioxide, i),
    ozone: at(dto?.ozone, i),
    aerosolOpticalDepth: at(dto?.aerosol_optical_depth, i),
    dust: at(dto?.dust, i),
    uvIndex: at(dto?.uv_index, i),
    uvIndexClearSky: at(dto?.uv_index_clear_sky, i),
    methane: at(dto?.methane, i),
    europeanAqi: at(dto?.european_aqi, i),
    europeanAqiPm2_5: at(dto?.european_aqi_pm2_5, i),
    europeanAqiPm10: at(dto?.european_aqi_pm10, i),
    europeanAqiNitrogenDioxide: at(dto?.european_aqi_nitrogen_dioxide, i),
    europeanAqiOzone: at(dto?.european_aqi_ozone, i),
    europeanAqiSulphurDioxide: at(dto?.european_aqi_sulphur_dioxide, i),
    usAqi: at(dto?.us_aqi, i),
    usAqiPm2_5: at(dto?.us_aqi_pm2_5, i),
    usAqiPm10: at(dto?.us_aqi_pm10, i),
    usAqiNitrogenDioxide: at(dto?.us_aqi_nitrogen_dioxide, i),
    usAqiOzone: at(dto?.us_aqi_ozone, i),
    usAqiSulphurDioxide: at(dto?.us_aqi_sulphur_dioxide, i),
    usAqiCarbonMonoxide: at(dto?.us_aqi_carbon_monoxide, i),
    formaldehyde: at(dto?.formaldehyde, i),
    glyoxal: at(dto?.glyoxal, i),
    peroxyacylNitrates: at(dto?.peroxyacyl_nitrates, i),
    seaSaltAerosol: at(dto?.sea_salt_aerosol, i),
    nitrogenMonoxide: at(dto?.nitrogen_monoxide, i),
  }));
}

export async function fetchAirQuality(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<AirQualityBundle> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: HOURLY_PARAMS.join(','),
    timezone: 'auto',
    forecast_days: String(API_CONFIG.AIR_QUALITY_FORECAST_DAYS),
  });

  const dto = await fetchJsonWithTimeout<AirQualityResponseDto>(
    `${API_CONFIG.AIR_QUALITY_BASE_URL}?${params.toString()}`,
    signal
  );

  const offset = dto.utc_offset_seconds ?? 0;
  return {
    latitude: dto.latitude ?? latitude,
    longitude: dto.longitude ?? longitude,
    timezone: dto.timezone ?? '',
    utcOffsetSeconds: offset,
    hourly: mapHourly(dto.hourly, offset),
  };
}
