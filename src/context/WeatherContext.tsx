import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { StringKey } from '../config/strings';
import { fetchAirQuality } from '../services/airQualityApi';
import {
  getCurrentFix,
  getLocationPermissionState,
  LocationError,
  reverseGeocode,
} from '../services/locationService';
import { preferences } from '../services/preferences';
import { fetchWeather } from '../services/weatherApi';
import type { AirQualityBundle } from '../types/airQuality';
import type { GeoLocation } from '../types/location';
import {
  PrecipitationUnit,
  PrivacyPolicyLanguage,
  TemperatureUnit,
  WindUnit,
  type WeatherBundle,
} from '../types/weather';
import { nowEpochSeconds } from '../utils/formatters';

const CURRENT_LOCATION_CACHE_TTL_SECONDS = 5 * 60;

interface CurrentLocationCache {
  location: GeoLocation;
  weather: WeatherBundle;
  airQuality: AirQualityBundle | null;
  cachedAtEpochSeconds: number;
}

export interface HomeUiState {
  location: GeoLocation | null;
  weather: WeatherBundle | null;
  airQuality: AirQualityBundle | null;
  isLoading: boolean;
  errorKey: StringKey | null;
  temperatureUnit: TemperatureUnit;
  windUnit: WindUnit;
  precipitationUnit: PrecipitationUnit;
  locationPermissionPermanentlyUnavailable: boolean;
  privacyPolicyLanguage: PrivacyPolicyLanguage;
}

interface WeatherContextValue {
  uiState: HomeUiState;
  selectLocation: (location: GeoLocation) => void;
  useCurrentLocation: () => Promise<void>;
  refresh: () => void;
  setTemperatureUnit: (unit: TemperatureUnit) => void;
  setWindUnit: (unit: WindUnit) => void;
  setPrecipitationUnit: (unit: PrecipitationUnit) => void;
  setPrivacyPolicyLanguage: (language: PrivacyPolicyLanguage) => void;
}

const WeatherContext = createContext<WeatherContextValue | null>(null);

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [uiState, setUiState] = useState<HomeUiState>(() => ({
    location: null,
    weather: null,
    airQuality: null,
    isLoading: true,
    errorKey: null,
    temperatureUnit: preferences.getTemperatureUnit(),
    windUnit: preferences.getWindUnit(),
    precipitationUnit: preferences.getPrecipitationUnit(),
    locationPermissionPermanentlyUnavailable: false,
    privacyPolicyLanguage: preferences.getPrivacyPolicyLanguage(),
  }));

  const currentLocationCacheRef = useRef<CurrentLocationCache | null>(null);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const uiStateRef = useRef(uiState);
  uiStateRef.current = uiState;

  const loadWeatherFor = useCallback(async (location: GeoLocation) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = ++requestIdRef.current;

    setUiState((prev) => ({ ...prev, isLoading: true, errorKey: null }));

    const weatherPromise = fetchWeather(location.latitude, location.longitude, controller.signal)
      .then((data) => ({ ok: true as const, data }))
      .catch(() => ({ ok: false as const }));

    const airPromise = fetchAirQuality(location.latitude, location.longitude, controller.signal)
      .then((data) => ({ ok: true as const, data }))
      .catch(() => ({ ok: false as const }));

    const weatherResult = await weatherPromise;
    if (reqId !== requestIdRef.current || controller.signal.aborted) return;

    if (weatherResult.ok) {
      setUiState((prev) => ({
        ...prev,
        weather: weatherResult.data,
        isLoading: false,
        errorKey: null,
      }));
    } else {
      setUiState((prev) => ({
        ...prev,
        isLoading: false,
        errorKey: prev.weather === null ? 'error_network' : null,
      }));
    }

    const airResult = await airPromise;
    if (reqId !== requestIdRef.current || controller.signal.aborted) return;

    if (airResult.ok) {
      setUiState((prev) => ({ ...prev, airQuality: airResult.data }));
    }

    if (location.isCurrentLocation && weatherResult.ok) {
      currentLocationCacheRef.current = {
        location,
        weather: weatherResult.data,
        airQuality: airResult.ok ? airResult.data : currentLocationCacheRef.current?.airQuality ?? null,
        cachedAtEpochSeconds: nowEpochSeconds(),
      };
    }
  }, []);

  const selectLocation = useCallback(
    (location: GeoLocation) => {
      setUiState((prev) => ({ ...prev, location }));
      preferences.saveLastLocation(location);
      if (!location.isCurrentLocation) {
        preferences.addRecentSearch(location);
      }
      void loadWeatherFor(location);
    },
    [loadWeatherFor]
  );

  const useCurrentLocation = useCallback(async () => {
    const cache = currentLocationCacheRef.current;
    const cacheIsFresh =
      cache !== null && nowEpochSeconds() - cache.cachedAtEpochSeconds < CURRENT_LOCATION_CACHE_TTL_SECONDS;

    if (cache && cacheIsFresh) {
      setUiState((prev) => ({
        ...prev,
        location: cache.location,
        weather: cache.weather,
        airQuality: cache.airQuality,
        isLoading: false,
        errorKey: null,
        locationPermissionPermanentlyUnavailable: false,
      }));
      preferences.saveLastLocation(cache.location);
      return;
    }

    const hadData = uiStateRef.current.weather !== null;
    if (!hadData) {
      setUiState((prev) => ({ ...prev, isLoading: true, errorKey: null }));
    }

    try {
      const { latitude, longitude } = await getCurrentFix();
      const geo = await reverseGeocode(latitude, longitude);
      setUiState((prev) => ({ ...prev, locationPermissionPermanentlyUnavailable: false }));
      selectLocation(geo);
    } catch (err) {
      const denied = err instanceof LocationError && err.denied;
      if (denied) {
        setUiState((prev) => ({
          ...prev,
          isLoading: false,
          locationPermissionPermanentlyUnavailable: true,
        }));
      } else if (!hadData) {
        setUiState((prev) => ({
          ...prev,
          isLoading: false,
          errorKey: 'error_location_not_found',
        }));
      }
    }
  }, [selectLocation]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const cached = preferences.getLastLocation();
      if (cached) {
        setUiState((prev) => ({ ...prev, location: cached }));
        void loadWeatherFor(cached);
      }

      const permission = await getLocationPermissionState();
      if (cancelled) return;

      if (permission === 'granted') {
        await useCurrentLocation();
      } else if (permission === 'denied' || permission === 'unsupported') {
        if (!cached) {
          setUiState((prev) => ({
            ...prev,
            isLoading: false,
            locationPermissionPermanentlyUnavailable: permission === 'denied',
          }));
        }
      } else if (!cached) {
        setUiState((prev) => ({ ...prev, isLoading: false }));
      }
    }

    void init();

    return () => {
      cancelled = true;
      abortControllerRef.current?.abort();
    };
  }, [loadWeatherFor, useCurrentLocation]);

  const refresh = useCallback(() => {
    const loc = uiStateRef.current.location;
    if (loc) {
      void loadWeatherFor(loc);
    }
  }, [loadWeatherFor]);

  const setTemperatureUnit = useCallback((unit: TemperatureUnit) => {
    preferences.setTemperatureUnit(unit);
    setUiState((prev) => ({ ...prev, temperatureUnit: unit }));
  }, []);

  const setWindUnit = useCallback((unit: WindUnit) => {
    preferences.setWindUnit(unit);
    setUiState((prev) => ({ ...prev, windUnit: unit }));
  }, []);

  const setPrecipitationUnit = useCallback((unit: PrecipitationUnit) => {
    preferences.setPrecipitationUnit(unit);
    setUiState((prev) => ({ ...prev, precipitationUnit: unit }));
  }, []);

  const setPrivacyPolicyLanguage = useCallback((language: PrivacyPolicyLanguage) => {
    preferences.setPrivacyPolicyLanguage(language);
    setUiState((prev) => ({ ...prev, privacyPolicyLanguage: language }));
  }, []);

  const value = useMemo<WeatherContextValue>(
    () => ({
      uiState,
      selectLocation,
      useCurrentLocation,
      refresh,
      setTemperatureUnit,
      setWindUnit,
      setPrecipitationUnit,
      setPrivacyPolicyLanguage,
    }),
    [
      uiState,
      selectLocation,
      useCurrentLocation,
      refresh,
      setTemperatureUnit,
      setWindUnit,
      setPrecipitationUnit,
      setPrivacyPolicyLanguage,
    ]
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeather(): WeatherContextValue {
  const ctx = useContext(WeatherContext);
  if (!ctx) {
    throw new Error('useWeather must be used inside WeatherProvider');
  }
  return ctx;
}
