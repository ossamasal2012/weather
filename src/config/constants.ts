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
 * In-app APK self-updates run natively inside the Android `github` build flavor
 * (`android/app/src/github/java/com/osama/weather/SelfUpdateManager.java`) and
 * are disabled on the web and in the `uptodown` flavor. Keep `APP_VERSION_NAME`
 * and `APP_VERSION_CODE` aligned with `android/app/build.gradle.kts`.
 */
export const SELF_UPDATE_ENABLED = false;
