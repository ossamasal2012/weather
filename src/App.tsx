import { useCallback, useEffect, useState } from 'react';
import { AppShell, type AppRoute } from './components/AppShell';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { AdvancedDetailsScreen } from './screens/AdvancedDetailsScreen';
import { AirQualityScreen } from './screens/AirQualityScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PrivacyPolicyScreen } from './screens/PrivacyPolicyScreen';
import { SearchScreen } from './screens/SearchScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import type { GeoLocation } from './types/location';
import { TimeOfDay, WeatherCondition } from './types/weather';
import { parseEpochSeconds } from './utils/formatters';
import {
  conditionForWeatherCode,
  getTimeOfDay,
  getTimeOfDayFromIsDay,
} from './utils/weatherCode';

const HASH_TO_ROUTE: Record<string, AppRoute> = {
  '': 'home',
  '#': 'home',
  '#home': 'home',
  '#/': 'home',
  '#search': 'search',
  '#/search': 'search',
  '#air-quality': 'air_quality',
  '#/air-quality': 'air_quality',
  '#advanced-details': 'advanced_details',
  '#/advanced-details': 'advanced_details',
  '#settings': 'settings',
  '#/settings': 'settings',
  '#privacy-policy': 'privacy_policy',
  '#/privacy-policy': 'privacy_policy',
};

const ROUTE_TO_HASH: Record<AppRoute, string> = {
  home: '#home',
  search: '#search',
  air_quality: '#air-quality',
  advanced_details: '#advanced-details',
  settings: '#settings',
  privacy_policy: '#privacy-policy',
};

function readRouteFromHash(): AppRoute {
  return HASH_TO_ROUTE[window.location.hash] ?? 'home';
}

function WeatherAppRouter() {
  const { uiState, selectLocation, useCurrentLocation } = useWeather();
  const [route, setRoute] = useState<AppRoute>(() => readRouteFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(readRouteFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = ROUTE_TO_HASH[next];
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (event.key === '/' && !isTyping && route !== 'search') {
        event.preventDefault();
        navigate('search');
      } else if (event.key === 'Escape') {
        if (route === 'privacy_policy') {
          navigate('settings');
        } else if (route !== 'home') {
          navigate('home');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, route]);

  const handleLocationSelected = useCallback(
    (location: GeoLocation) => {
      selectLocation(location);
      navigate('home');
    },
    [navigate, selectLocation]
  );

  const handleUseCurrentLocation = useCallback(() => {
    void useCurrentLocation();
    navigate('home');
  }, [navigate, useCurrentLocation]);

  // Resolve live atmospheric backdrop once at the root so route changes stay seamless
  // with zero daytime flash before the first weather payload arrives.
  const { weather, isLoading } = uiState;
  const today = weather?.daily[0] ?? null;
  const nowEpoch = weather
    ? parseEpochSeconds(weather.current.time, weather.utcOffsetSeconds)
    : 0;

  let condition: WeatherCondition | null = WeatherCondition.CLEAR;
  let timeOfDay: TimeOfDay | null = TimeOfDay.DAY;

  if (weather) {
    condition = conditionForWeatherCode(weather.current.weatherCode);
    if (today) {
      const sunriseEpoch = parseEpochSeconds(today.sunrise, weather.utcOffsetSeconds);
      const sunsetEpoch = parseEpochSeconds(today.sunset, weather.utcOffsetSeconds);
      if (nowEpoch > 0 && sunriseEpoch > 0 && sunsetEpoch > 0) {
        timeOfDay = getTimeOfDay(nowEpoch, sunriseEpoch, sunsetEpoch);
      } else {
        timeOfDay = getTimeOfDayFromIsDay(weather.current.isDay);
      }
    } else {
      timeOfDay = getTimeOfDayFromIsDay(weather.current.isDay);
    }
  } else if (isLoading) {
    condition = null;
    timeOfDay = null;
  }

  return (
    <AppShell
      route={route}
      onNavigate={navigate}
      condition={condition}
      timeOfDay={timeOfDay}
    >
      <div key={route} className="animate-screen-enter flex flex-1 flex-col">
        {route === 'home' && (
          <HomeScreen
            onSearchClick={() => navigate('search')}
            onAirQualityClick={() => navigate('air_quality')}
            onAdvancedDetailsClick={() => navigate('advanced_details')}
          />
        )}
        {route === 'search' && (
          <SearchScreen
            onLocationSelected={handleLocationSelected}
            onUseCurrentLocation={handleUseCurrentLocation}
            onBack={() => navigate('home')}
          />
        )}
        {route === 'air_quality' && (
          <AirQualityScreen
            onBack={() => navigate('home')}
            onSearchClick={() => navigate('search')}
          />
        )}
        {route === 'advanced_details' && (
          <AdvancedDetailsScreen
            onBack={() => navigate('home')}
            onSearchClick={() => navigate('search')}
          />
        )}
        {route === 'settings' && (
          <SettingsScreen
            onBack={() => navigate('home')}
            onPrivacyPolicyClick={() => navigate('privacy_policy')}
          />
        )}
        {route === 'privacy_policy' && (
          <PrivacyPolicyScreen onBack={() => navigate('settings')} />
        )}
      </div>
    </AppShell>
  );
}

export function App() {
  return (
    <WeatherProvider>
      <WeatherAppRouter />
    </WeatherProvider>
  );
}

export default App;
