/**
 * Central configuration for Open-Meteo endpoints and app version metadata.
 * All Open-Meteo endpoints below are public, HTTPS, and require no API key.
 */
export const API_CONFIG = {
  FORECAST_BASE_URL: 'https://api.open-meteo.com/v1/forecast',
  AIR_QUALITY_BASE_URL: 'https://air-quality-api.open-meteo.com/v1/air-quality',
  GEOCODING_BASE_URL: 'https://geocoding-api.open-meteo.com/v1/search',
  REVERSE_GEOCODING_BASE_URL: 'https://api.bigdatacloud.net/data/reverse-geocode-client',
  FORECAST_DAYS: 16,
  MINUTELY_15_STEPS: 96,
  AIR_QUALITY_FORECAST_DAYS: 7,
  REQUEST_TIMEOUT_MS: 20_000,
} as const;

export const APP_VERSION_NAME = '1.1.5';
export const APP_VERSION_CODE = 7;

/**
 * TODO: The Android `github` flavor included an in-app APK self-updater via a
 * Cloudflare Worker proxy (`UpdateManager`, `UpdateDownloadManager`,
 * `DownloadCompleteReceiver`). APK downloading and installation do not apply
 * to a web application (mirroring the original `uptodown` flavor where
 * `SELF_UPDATE_ENABLED` is `false`), so self-updates are intentionally disabled.
 */
export const SELF_UPDATE_ENABLED = false;
