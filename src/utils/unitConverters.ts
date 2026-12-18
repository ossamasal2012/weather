import { PrecipitationUnit, TemperatureUnit, WindUnit } from '../types/weather';

export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  return unit === TemperatureUnit.FAHRENHEIT ? (celsius * 9) / 5 + 32 : celsius;
}

export function temperatureSuffix(_unit: TemperatureUnit): string {
  return '°';
}

export function convertWindSpeed(kmh: number, unit: WindUnit): number {
  switch (unit) {
    case WindUnit.KMH:
      return kmh;
    case WindUnit.MS:
      return kmh / 3.6;
    case WindUnit.MPH:
      return kmh * 0.621371;
    case WindUnit.KNOTS:
      return kmh * 0.539957;
  }
}

export function windUnitLabel(unit: WindUnit): string {
  switch (unit) {
    case WindUnit.KMH:
      return 'كم/س';
    case WindUnit.MS:
      return 'م/ث';
    case WindUnit.MPH:
      return 'ميل/س';
    case WindUnit.KNOTS:
      return 'عقدة';
  }
}

export function convertPrecipitation(mm: number, unit: PrecipitationUnit): number {
  return unit === PrecipitationUnit.INCH ? mm / 25.4 : mm;
}

export function precipitationUnitLabel(unit: PrecipitationUnit): string {
  return unit === PrecipitationUnit.INCH ? 'إنش' : 'ملم';
}
