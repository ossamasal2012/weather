export enum TemperatureUnit {
  CELSIUS = 'celsius',
  FAHRENHEIT = 'fahrenheit',
}

export enum WindUnit {
  KMH = 'KMH',
  MS = 'MS',
  MPH = 'MPH',
  KNOTS = 'KNOTS',
}

export enum PrecipitationUnit {
  MM = 'MM',
  INCH = 'INCH',
}

export enum PrivacyPolicyLanguage {
  ARABIC = 'ARABIC',
  ENGLISH = 'ENGLISH',
}

export enum WeatherCondition {
  CLEAR = 'CLEAR',
  MOSTLY_CLEAR = 'MOSTLY_CLEAR',
  PARTLY_CLOUDY = 'PARTLY_CLOUDY',
  OVERCAST = 'OVERCAST',
  FOG = 'FOG',
  DRIZZLE = 'DRIZZLE',
  RAIN = 'RAIN',
  FREEZING_RAIN = 'FREEZING_RAIN',
  SNOW = 'SNOW',
  RAIN_SHOWERS = 'RAIN_SHOWERS',
  SNOW_SHOWERS = 'SNOW_SHOWERS',
  THUNDERSTORM = 'THUNDERSTORM',
  THUNDERSTORM_HAIL = 'THUNDERSTORM_HAIL',
}

export enum TimeOfDay {
  DAWN = 'DAWN',
  DAY = 'DAY',
  DUSK = 'DUSK',
  NIGHT = 'NIGHT',
}

export interface CurrentConditions {
  time: string;
  temperature: number;
  apparentTemperature: number;
  isDay: boolean;
  relativeHumidity: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  pressureMsl: number;
  surfacePressure: number;
}

export interface HourlyEntry {
  time: string;
  epochSeconds: number;
  temperature: number;
  relativeHumidity: number;
  dewPoint: number;
  apparentTemperature: number;
  precipitationProbability: number | null;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  snowDepth: number;
  weatherCode: number;
  isDay: boolean;
  cloudCover: number;
  cloudCoverLow: number;
  cloudCoverMid: number;
  cloudCoverHigh: number;
  visibility: number | null;
  pressureMsl: number;
  surfacePressure: number;
  windSpeed10m: number;
  windSpeed80m: number | null;
  windSpeed120m: number | null;
  windSpeed180m: number | null;
  windDirection10m: number;
  windDirection80m: number | null;
  windDirection120m: number | null;
  windDirection180m: number | null;
  windGusts10m: number;
  temperature80m: number | null;
  temperature120m: number | null;
  temperature180m: number | null;
  uvIndex: number;
  uvIndexClearSky: number | null;
  sunshineDuration: number | null;
  vapourPressureDeficit: number | null;
  et0FaoEvapotranspiration: number | null;
  evapotranspiration: number | null;
  wetBulbTemperature: number | null;
  totalColumnWaterVapour: number | null;
  boundaryLayerHeight: number | null;
  freezingLevelHeight: number | null;
  convectiveInhibition: number | null;
  liftedIndex: number | null;
  cape: number | null;
  soilTemperature0cm: number | null;
  soilTemperature6cm: number | null;
  soilTemperature18cm: number | null;
  soilTemperature54cm: number | null;
  soilMoisture0to1cm: number | null;
  soilMoisture1to3cm: number | null;
  soilMoisture3to9cm: number | null;
  soilMoisture9to27cm: number | null;
  soilMoisture27to81cm: number | null;
}

export interface DailyEntry {
  date: string;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  apparentTemperatureMax: number;
  apparentTemperatureMin: number;
  uvIndexMax: number;
  uvIndexClearSkyMax: number | null;
  windSpeedMax: number;
  windGustsMax: number;
  windDirectionDominant: number;
  shortwaveRadiationSum: number | null;
  et0FaoEvapotranspiration: number | null;
  moonPhase: number | null;
  sunshineDuration: number | null;
  daylightDuration: number;
  sunrise: string;
  sunset: string;
  precipitationProbabilityMax: number | null;
  precipitationHours: number;
  precipitationSum: number;
  snowfallSum: number;
  showersSum: number;
  rainSum: number;
}

export interface MinutelyEntry {
  time: string;
  epochSeconds: number;
  temperature: number | null;
  precipitation: number;
  weatherCode: number | null;
  isDay: boolean;
}

export interface WeatherBundle {
  latitude: number;
  longitude: number;
  elevationMeters: number;
  timezone: string;
  utcOffsetSeconds: number;
  current: CurrentConditions;
  hourly: HourlyEntry[];
  daily: DailyEntry[];
  minutely15: MinutelyEntry[];
}

export function closestHourlyTo(hourly: HourlyEntry[], epochSeconds: number): HourlyEntry | null {
  if (hourly.length === 0) return null;
  let best = hourly[0];
  let bestDiff = Math.abs(best.epochSeconds - epochSeconds);
  for (let i = 1; i < hourly.length; i++) {
    const diff = Math.abs(hourly[i].epochSeconds - epochSeconds);
    if (diff < bestDiff) {
      best = hourly[i];
      bestDiff = diff;
    }
  }
  return best;
}
