export interface GeoLocation {
  id: number;
  name: string;
  admin1: string | null;
  admin2: string | null;
  country: string | null;
  countryCode: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
  population?: number | null;
  isCurrentLocation?: boolean;
}

/**
 * Formats the location display name using the original app's hierarchy:
 * - country only known           -> "العراق"
 * - city IS the governorate seat -> "بغداد - العراق"
 * - city within a governorate    -> "سدة الهندية - بابل - العراق"
 */
export function getLocationDisplayName(location: GeoLocation): string {
  const parts: string[] = [];
  const nameTrimmed = location.name.trim();
  const admin1Trimmed = location.admin1?.trim() ?? '';
  const countryTrimmed = location.country?.trim() ?? '';

  const cityDiffersFromAdmin1 =
    nameTrimmed.length > 0 && nameTrimmed.toLowerCase() !== admin1Trimmed.toLowerCase();

  if (cityDiffersFromAdmin1) {
    parts.push(nameTrimmed);
  }

  if (admin1Trimmed.length > 0) {
    parts.push(admin1Trimmed);
  } else if (!cityDiffersFromAdmin1 && nameTrimmed.length > 0) {
    parts.push(nameTrimmed);
  }

  if (countryTrimmed.length > 0) {
    parts.push(countryTrimmed);
  }

  if (parts.length === 0) return nameTrimmed;
  return Array.from(new Set(parts)).join(' - ');
}
