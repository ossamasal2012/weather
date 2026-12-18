import type { StringKey } from '../config/strings';
import { TimeOfDay, WeatherCondition } from '../types/weather';

export function conditionForWeatherCode(code: number): WeatherCondition {
  switch (code) {
    case 0:
      return WeatherCondition.CLEAR;
    case 1:
      return WeatherCondition.MOSTLY_CLEAR;
    case 2:
      return WeatherCondition.PARTLY_CLOUDY;
    case 3:
      return WeatherCondition.OVERCAST;
    case 45:
    case 48:
      return WeatherCondition.FOG;
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return WeatherCondition.DRIZZLE;
    case 61:
    case 63:
    case 65:
      return WeatherCondition.RAIN;
    case 66:
    case 67:
      return WeatherCondition.FREEZING_RAIN;
    case 71:
    case 73:
    case 75:
    case 77:
      return WeatherCondition.SNOW;
    case 80:
    case 81:
    case 82:
      return WeatherCondition.RAIN_SHOWERS;
    case 85:
    case 86:
      return WeatherCondition.SNOW_SHOWERS;
    case 95:
      return WeatherCondition.THUNDERSTORM;
    case 96:
    case 99:
      return WeatherCondition.THUNDERSTORM_HAIL;
    default:
      return WeatherCondition.PARTLY_CLOUDY;
  }
}

export function stringKeyForWeatherCode(code: number): StringKey {
  switch (code) {
    case 0:
      return 'wc_0';
    case 1:
      return 'wc_1';
    case 2:
      return 'wc_2';
    case 3:
      return 'wc_3';
    case 45:
      return 'wc_45';
    case 48:
      return 'wc_48';
    case 51:
      return 'wc_51';
    case 53:
      return 'wc_53';
    case 55:
      return 'wc_55';
    case 56:
      return 'wc_56';
    case 57:
      return 'wc_57';
    case 61:
      return 'wc_61';
    case 63:
      return 'wc_63';
    case 65:
      return 'wc_65';
    case 66:
      return 'wc_66';
    case 67:
      return 'wc_67';
    case 71:
      return 'wc_71';
    case 73:
      return 'wc_73';
    case 75:
      return 'wc_75';
    case 77:
      return 'wc_77';
    case 80:
      return 'wc_80';
    case 81:
      return 'wc_81';
    case 82:
      return 'wc_82';
    case 85:
      return 'wc_85';
    case 86:
      return 'wc_86';
    case 95:
      return 'wc_95';
    case 96:
      return 'wc_96';
    case 99:
      return 'wc_99';
    default:
      return 'wc_unknown';
  }
}

/**
 * Classifies "now" into dawn / day / dusk / night using a ±35-minute golden
 * window around sunrise and sunset.
 */
export function getTimeOfDay(
  nowEpochSeconds: number,
  sunriseEpochSeconds: number,
  sunsetEpochSeconds: number
): TimeOfDay {
  const goldenWindow = 35 * 60;
  if (
    nowEpochSeconds >= sunriseEpochSeconds - goldenWindow &&
    nowEpochSeconds <= sunriseEpochSeconds + goldenWindow
  ) {
    return TimeOfDay.DAWN;
  }
  if (
    nowEpochSeconds >= sunsetEpochSeconds - goldenWindow &&
    nowEpochSeconds <= sunsetEpochSeconds + goldenWindow
  ) {
    return TimeOfDay.DUSK;
  }
  if (nowEpochSeconds >= sunriseEpochSeconds && nowEpochSeconds <= sunsetEpochSeconds) {
    return TimeOfDay.DAY;
  }
  return TimeOfDay.NIGHT;
}

export function getTimeOfDayFromIsDay(isDay: boolean): TimeOfDay {
  return isDay ? TimeOfDay.DAY : TimeOfDay.NIGHT;
}
