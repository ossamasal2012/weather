import { useCallback, useEffect, useState } from 'react';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { AirQualityScreen } from './screens/AirQualityScreen';
import { AdvancedDetailsScreen } from './screens/AdvancedDetailsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PrivacyPolicyScreen } from './screens/PrivacyPolicyScreen';
import { SearchScreen } from './screens/SearchScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import type { GeoLocation } from './types/location';

type AppRoute =
  | 'home'
  | 'search'
  | 'air_quality'
  | 'advanced_details'
  | 'settings'
  | 'privacy_policy';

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

function WeatherAppShell() {
  const { selectLocation, useCurrentLocation } = useWeather();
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

  if (route === 'home') {
    return (
      <HomeScreen
        onSearchClick={() => navigate('search')}
        onAirQualityClick={() => navigate('air_quality')}
        onAdvancedDetailsClick={() => navigate('advanced_details')}
        onSettingsClick={() => navigate('settings')}
      />
    );
  }

  return (
    <div key={route} className="animate-screen-enter">
      {route === 'search' && (
        <SearchScreen
          onLocationSelected={handleLocationSelected}
          onUseCurrentLocation={handleUseCurrentLocation}
          onBack={() => navigate('home')}
        />
      )}
      {route === 'air_quality' && <AirQualityScreen onBack={() => navigate('home')} />}
      {route === 'advanced_details' && <AdvancedDetailsScreen onBack={() => navigate('home')} />}
      {route === 'settings' && (
        <SettingsScreen
          onBack={() => navigate('home')}
          onPrivacyPolicyClick={() => navigate('privacy_policy')}
        />
      )}
      {route === 'privacy_policy' && <PrivacyPolicyScreen onBack={() => navigate('settings')} />}
    </div>
  );
}

export function App() {
  return (
    <WeatherProvider>
      <WeatherAppShell />
    </WeatherProvider>
  );
}

export default App;
