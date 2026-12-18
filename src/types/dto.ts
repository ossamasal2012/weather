export interface CurrentDto {
  time?: string;
  temperature_2m?: number | null;
  relative_humidity_2m?: number | null;
  apparent_temperature?: number | null;
  is_day?: number | null;
  wind_speed_10m?: number | null;
  wind_direction_10m?: number | null;
  wind_gusts_10m?: number | null;
  snowfall?: number | null;
  showers?: number | null;
  rain?: number | null;
  precipitation?: number | null;
  weather_code?: number | null;
  cloud_cover?: number | null;
  pressure_msl?: number | null;
  surface_pressure?: number | null;
}

export interface HourlyDto {
  time?: string[];
  temperature_2m?: Array<number | null>;
  relative_humidity_2m?: Array<number | null>;
  dew_point_2m?: Array<number | null>;
  apparent_temperature?: Array<number | null>;
  precipitation_probability?: Array<number | null>;
  precipitation?: Array<number | null>;
  rain?: Array<number | null>;
  showers?: Array<number | null>;
  snowfall?: Array<number | null>;
  snow_depth?: Array<number | null>;
  vapour_pressure_deficit?: Array<number | null>;
  et0_fao_evapotranspiration?: Array<number | null>;
  evapotranspiration?: Array<number | null>;
  visibility?: Array<number | null>;
  cloud_cover_high?: Array<number | null>;
  cloud_cover_low?: Array<number | null>;
  cloud_cover_mid?: Array<number | null>;
  cloud_cover?: Array<number | null>;
  surface_pressure?: Array<number | null>;
  pressure_msl?: Array<number | null>;
  weather_code?: Array<number | null>;
  wind_speed_10m?: Array<number | null>;
  wind_speed_80m?: Array<number | null>;
  wind_speed_120m?: Array<number | null>;
  wind_speed_180m?: Array<number | null>;
  wind_direction_10m?: Array<number | null>;
  wind_direction_80m?: Array<number | null>;
  wind_direction_120m?: Array<number | null>;
  wind_direction_180m?: Array<number | null>;
  wind_gusts_10m?: Array<number | null>;
  temperature_80m?: Array<number | null>;
  temperature_120m?: Array<number | null>;
  temperature_180m?: Array<number | null>;
  soil_temperature_0cm?: Array<number | null>;
  soil_temperature_6cm?: Array<number | null>;
  soil_temperature_18cm?: Array<number | null>;
  soil_temperature_54cm?: Array<number | null>;
  soil_moisture_0_to_1cm?: Array<number | null>;
  soil_moisture_1_to_3cm?: Array<number | null>;
  soil_moisture_3_to_9cm?: Array<number | null>;
  soil_moisture_9_to_27cm?: Array<number | null>;
  soil_moisture_27_to_81cm?: Array<number | null>;
  uv_index?: Array<number | null>;
  is_day?: Array<number | null>;
  uv_index_clear_sky?: Array<number | null>;
  sunshine_duration?: Array<number | null>;
  wet_bulb_temperature_2m?: Array<number | null>;
  total_column_integrated_water_vapour?: Array<number | null>;
  boundary_layer_height?: Array<number | null>;
  freezing_level_height?: Array<number | null>;
  convective_inhibition?: Array<number | null>;
  lifted_index?: Array<number | null>;
  cape?: Array<number | null>;
}

export interface DailyDto {
  time?: string[];
  weather_code?: Array<number | null>;
  temperature_2m_max?: Array<number | null>;
  temperature_2m_min?: Array<number | null>;
  apparent_temperature_max?: Array<number | null>;
  apparent_temperature_min?: Array<number | null>;
  uv_index_max?: Array<number | null>;
  uv_index_clear_sky_max?: Array<number | null>;
  wind_speed_10m_max?: Array<number | null>;
  wind_gusts_10m_max?: Array<number | null>;
  wind_direction_10m_dominant?: Array<number | null>;
  shortwave_radiation_sum?: Array<number | null>;
  et0_fao_evapotranspiration?: Array<number | null>;
  moon_phase?: Array<number | null>;
  sunshine_duration?: Array<number | null>;
  daylight_duration?: Array<number | null>;
  sunset?: Array<string | null>;
  sunrise?: Array<string | null>;
  precipitation_probability_max?: Array<number | null>;
  precipitation_hours?: Array<number | null>;
  precipitation_sum?: Array<number | null>;
  snowfall_sum?: Array<number | null>;
  showers_sum?: Array<number | null>;
  rain_sum?: Array<number | null>;
}

export interface Minutely15Dto {
  time?: string[];
  temperature_2m?: Array<number | null>;
  precipitation?: Array<number | null>;
  weather_code?: Array<number | null>;
  is_day?: Array<number | null>;
}

export interface ForecastResponseDto {
  latitude?: number;
  longitude?: number;
  elevation?: number | null;
  timezone?: string | null;
  utc_offset_seconds?: number;
  current?: CurrentDto | null;
  hourly?: HourlyDto | null;
  daily?: DailyDto | null;
  minutely_15?: Minutely15Dto | null;
}

export interface AirQualityHourlyDto {
  time?: string[];
  pm10?: Array<number | null>;
  pm2_5?: Array<number | null>;
  carbon_monoxide?: Array<number | null>;
  carbon_dioxide?: Array<number | null>;
  nitrogen_dioxide?: Array<number | null>;
  sulphur_dioxide?: Array<number | null>;
  ozone?: Array<number | null>;
  aerosol_optical_depth?: Array<number | null>;
  dust?: Array<number | null>;
  uv_index?: Array<number | null>;
  uv_index_clear_sky?: Array<number | null>;
  methane?: Array<number | null>;
  european_aqi?: Array<number | null>;
  european_aqi_pm2_5?: Array<number | null>;
  european_aqi_pm10?: Array<number | null>;
  european_aqi_nitrogen_dioxide?: Array<number | null>;
  european_aqi_ozone?: Array<number | null>;
  european_aqi_sulphur_dioxide?: Array<number | null>;
  us_aqi?: Array<number | null>;
  us_aqi_pm2_5?: Array<number | null>;
  us_aqi_pm10?: Array<number | null>;
  us_aqi_nitrogen_dioxide?: Array<number | null>;
  us_aqi_ozone?: Array<number | null>;
  us_aqi_sulphur_dioxide?: Array<number | null>;
  us_aqi_carbon_monoxide?: Array<number | null>;
  formaldehyde?: Array<number | null>;
  glyoxal?: Array<number | null>;
  peroxyacyl_nitrates?: Array<number | null>;
  sea_salt_aerosol?: Array<number | null>;
  nitrogen_monoxide?: Array<number | null>;
}

export interface AirQualityResponseDto {
  latitude?: number;
  longitude?: number;
  timezone?: string | null;
  utc_offset_seconds?: number;
  hourly?: AirQualityHourlyDto | null;
}

export interface GeocodingResultDto {
  id?: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  elevation?: number | null;
  feature_code?: string | null;
  country_code?: string | null;
  timezone?: string | null;
  population?: number | null;
  country?: string | null;
  admin1?: string | null;
  admin2?: string | null;
}

export interface GeocodingResponseDto {
  results?: GeocodingResultDto[] | null;
}
