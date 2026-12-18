import type { GeoLocation } from '../types/location';
import {
  PrecipitationUnit,
  PrivacyPolicyLanguage,
  TemperatureUnit,
  WindUnit,
} from '../types/weather';

const KEYS = {
  TEMP_UNIT: 'weather_prefs.temp_unit',
  WIND_UNIT: 'weather_prefs.wind_unit',
  PRECIP_UNIT: 'weather_prefs.precip_unit',
  LAST_LOCATION_JSON: 'weather_prefs.last_location_json',
  RECENT_SEARCHES_JSON: 'weather_prefs.recent_searches_json',
  PRIVACY_POLICY_LANGUAGE: 'weather_prefs.privacy_policy_language',
} as const;

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or restricted-iframe errors.
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

export const preferences = {
  getTemperatureUnit(): TemperatureUnit {
    return safeGet(KEYS.TEMP_UNIT) === TemperatureUnit.FAHRENHEIT
      ? TemperatureUnit.FAHRENHEIT
      : TemperatureUnit.CELSIUS;
  },

  setTemperatureUnit(unit: TemperatureUnit): void {
    safeSet(KEYS.TEMP_UNIT, unit);
  },

  getWindUnit(): WindUnit {
    const raw = safeGet(KEYS.WIND_UNIT);
    if (raw && Object.values(WindUnit).includes(raw as WindUnit)) {
      return raw as WindUnit;
    }
    return WindUnit.KMH;
  },

  setWindUnit(unit: WindUnit): void {
    safeSet(KEYS.WIND_UNIT, unit);
  },

  getPrecipitationUnit(): PrecipitationUnit {
    const raw = safeGet(KEYS.PRECIP_UNIT);
    if (raw && Object.values(PrecipitationUnit).includes(raw as PrecipitationUnit)) {
      return raw as PrecipitationUnit;
    }
    return PrecipitationUnit.MM;
  },

  setPrecipitationUnit(unit: PrecipitationUnit): void {
    safeSet(KEYS.PRECIP_UNIT, unit);
  },

  getPrivacyPolicyLanguage(): PrivacyPolicyLanguage {
    const raw = safeGet(KEYS.PRIVACY_POLICY_LANGUAGE);
    return raw === PrivacyPolicyLanguage.ENGLISH
      ? PrivacyPolicyLanguage.ENGLISH
      : PrivacyPolicyLanguage.ARABIC;
  },

  setPrivacyPolicyLanguage(language: PrivacyPolicyLanguage): void {
    safeSet(KEYS.PRIVACY_POLICY_LANGUAGE, language);
  },

  saveLastLocation(location: GeoLocation): void {
    safeSet(KEYS.LAST_LOCATION_JSON, JSON.stringify(location));
  },

  getLastLocation(): GeoLocation | null {
    const raw = safeGet(KEYS.LAST_LOCATION_JSON);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as GeoLocation;
    } catch {
      return null;
    }
  },

  getRecentSearches(): GeoLocation[] {
    const raw = safeGet(KEYS.RECENT_SEARCHES_JSON);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as GeoLocation[]) : [];
    } catch {
      return [];
    }
  },

  addRecentSearch(location: GeoLocation): GeoLocation[] {
    const current = this.getRecentSearches().filter(
      (item) =>
        !(
          item.name === location.name &&
          item.admin1 === location.admin1 &&
          item.country === location.country
        )
    );
    const updated = [location, ...current].slice(0, 8);
    safeSet(KEYS.RECENT_SEARCHES_JSON, JSON.stringify(updated));
    return updated;
  },

  clearRecentSearches(): void {
    safeRemove(KEYS.RECENT_SEARCHES_JSON);
  },
};
