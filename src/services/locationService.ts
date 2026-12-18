import { API_CONFIG } from '../config/constants';
import type { GeoLocation } from '../types/location';
import { fetchJsonWithTimeout } from './http';

export type LocationPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

interface BigDataCloudReverseResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
  localityInfo?: {
    administrative?: Array<{ name?: string; order?: number }>;
  };
}

const CACHED_FIX_MAX_AGE_MS = 5 * 60 * 1000;
let cachedFix: { latitude: number; longitude: number; timestamp: number } | null = null;

export async function getLocationPermissionState(): Promise<LocationPermissionState> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return 'unsupported';
  }
  if (!navigator.permissions?.query) {
    return 'prompt';
  }
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state;
  } catch {
    return 'prompt';
  }
}

export class LocationError extends Error {
  readonly denied: boolean;
  constructor(message: string, denied: boolean) {
    super(message);
    this.name = 'LocationError';
    this.denied = denied;
  }
}

export function getCurrentFix(): Promise<{ latitude: number; longitude: number }> {
  if (cachedFix && Date.now() - cachedFix.timestamp < CACHED_FIX_MAX_AGE_MS) {
    return Promise.resolve({ latitude: cachedFix.latitude, longitude: cachedFix.longitude });
  }

  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      reject(new LocationError('Geolocation unavailable', true));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        cachedFix = { ...coords, timestamp: Date.now() };
        resolve(coords);
      },
      (err) => {
        reject(new LocationError(err.message || 'Location lookup failed', err.code === err.PERMISSION_DENIED));
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 60_000,
      }
    );
  });
}

/**
 * Moves trailing Arabic administrative-unit words (e.g. "بابل محافظة") to the
 * front ("محافظة بابل"), mirroring LocationHelper.kt.
 */
function normalizeArabicAdminName(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  const unitWords = ['محافظة', 'منطقة', 'إقليم', 'ولاية', 'مقاطعة', 'إمارة'];
  for (const word of unitWords) {
    if (trimmed.endsWith(` ${word}`)) {
      const name = trimmed.slice(0, trimmed.length - word.length - 1).trim();
      if (name.length > 0) return `${word} ${name}`;
    }
  }
  return trimmed;
}

/**
 * Resolves coordinates to an Arabic place name using a free client-side
 * reverse geocoding endpoint (replacing Android's on-device Geocoder).
 * Always degrades gracefully to an unnamed current-location object so weather
 * loading is never blocked.
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<GeoLocation> {
  const fallback: GeoLocation = {
    id: -1,
    name: '',
    admin1: null,
    admin2: null,
    country: null,
    countryCode: null,
    latitude,
    longitude,
    timezone: null,
    isCurrentLocation: true,
  };

  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'ar',
    });
    const data = await fetchJsonWithTimeout<BigDataCloudReverseResponse>(
      `${API_CONFIG.REVERSE_GEOCODING_BASE_URL}?${params.toString()}`
    );

    const rawName = data.city || data.locality || data.principalSubdivision || data.countryName || '';
    const admin1 = normalizeArabicAdminName(data.principalSubdivision);
    const admin2 = normalizeArabicAdminName(
      data.locality && data.locality !== data.city ? data.locality : null
    );

    return {
      id: -1,
      name: normalizeArabicAdminName(rawName) ?? '',
      admin1,
      admin2,
      country: data.countryName?.trim() || null,
      countryCode: data.countryCode?.trim() || null,
      latitude,
      longitude,
      timezone: null,
      isCurrentLocation: true,
    };
  } catch {
    return fallback;
  }
}
