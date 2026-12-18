import { API_CONFIG } from '../config/constants';
import type { GeocodingResponseDto } from '../types/dto';
import type { GeoLocation } from '../types/location';
import { fetchJsonWithTimeout } from './http';

export async function searchLocations(
  query: string,
  count = 12,
  signal?: AbortSignal
): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: String(count),
    language: 'ar',
    format: 'json',
  });

  const dto = await fetchJsonWithTimeout<GeocodingResponseDto>(
    `${API_CONFIG.GEOCODING_BASE_URL}?${params.toString()}`,
    signal
  );

  const results = dto.results ?? [];
  return results
    .map((item) => ({
      id: item.id ?? 0,
      name: item.name ?? '',
      admin1: item.admin1 ?? null,
      admin2: item.admin2 ?? null,
      country: item.country ?? null,
      countryCode: item.country_code ?? null,
      latitude: item.latitude ?? 0,
      longitude: item.longitude ?? 0,
      timezone: item.timezone ?? null,
      population: item.population ?? null,
      isCurrentLocation: false,
    }))
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
}
