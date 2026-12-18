import { CloudSun, Compass, Search, Settings, Wind } from 'lucide-react';
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { STRINGS } from '../config/strings';
import type { TimeOfDay, WeatherCondition } from '../types/weather';
import { WeatherBackground } from './background/WeatherBackground';

export type AppRoute =
  | 'home'
  | 'search'
  | 'air_quality'
  | 'advanced_details'
  | 'settings'
  | 'privacy_policy';

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  condition: WeatherCondition | null;
  timeOfDay: TimeOfDay | null;
  children: ReactNode;
}

interface NavItem {
  id: Exclude<AppRoute, 'search' | 'privacy_policy'>;
  label: string;
  mobileLabel: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: STRINGS.nav_weather, mobileLabel: STRINGS.nav_weather, icon: CloudSun },
  {
    id: 'air_quality',
    label: STRINGS.nav_air_quality,
    mobileLabel: STRINGS.nav_air_quality,
    icon: Wind,
  },
  {
    id: 'advanced_details',
    label: STRINGS.nav_details,
    mobileLabel: 'التفاصيل',
    icon: Compass,
  },
  { id: 'settings', label: STRINGS.nav_settings, mobileLabel: STRINGS.nav_settings, icon: Settings },
];

function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <circle cx="19.5" cy="11.5" r="5.5" fill="#F6C453" />
      <path
        d="M11 23.5h11.2a4.3 4.3 0 0 0 .4-8.58 5.8 5.8 0 0 0-11.08-1.46A4.9 4.9 0 0 0 11 23.5Z"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
    </svg>
  );
}

export function AppShell({
  route,
  onNavigate,
  condition,
  timeOfDay,
  children,
}: AppShellProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSubScreen = route !== 'home';
  const showMobileDock = route !== 'search' && route !== 'privacy_policy';
  const activeTab: AppRoute = route === 'privacy_policy' ? 'settings' : route;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip pt-[env(safe-area-inset-top,0px)]">
      <WeatherBackground condition={condition} timeOfDay={timeOfDay} dimmed={isSubScreen} />

      {/* Desktop persistent 3-zone top bar */}
      <header
        className={`sticky top-0 z-30 hidden w-full transition-colors duration-200 md:block ${
          scrolled || isSubScreen
            ? 'glass-bar border-b border-white/[0.10]'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto grid h-16 w-full max-w-[1240px] grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 lg:px-8">
          {/* Zone 1: Brand wordmark */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 whitespace-nowrap text-white transition-opacity hover:opacity-90"
            >
              <BrandMark />
              <span className="text-[19px] font-bold tracking-[-0.01em] whitespace-nowrap">
                {STRINGS.app_name}
              </span>
            </button>
          </div>

          {/* Zone 2: Primary single-line text navigation */}
          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-10 shrink-0 items-center px-3.5 text-[14px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                    isActive ? 'text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 bottom-0 h-[2px] rounded-full bg-[#F6C453] transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (search) */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => onNavigate('search')}
              aria-label={STRINGS.search_title}
              className={`flex h-10 shrink-0 items-center gap-2.5 rounded-xl border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                route === 'search'
                  ? 'border-[#F6C453]/70 bg-[#F6C453]/18 text-[#FFD26E]'
                  : 'border-white/[0.18] bg-white/[0.08] text-white/90 hover:border-white/[0.32] hover:bg-white/[0.15] hover:text-white'
              }`}
            >
              <Search className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="whitespace-nowrap">ابحث عن مدينة</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile non-sticky slim header so aggregate fixed chrome stays strictly inside the bottom dock */}
      {showMobileDock && (
        <header className="relative z-20 flex h-14 w-full items-center justify-between px-4 md:hidden">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex h-11 shrink-0 items-center gap-2 whitespace-nowrap text-white"
          >
            <BrandMark />
            <span className="text-[18px] font-bold tracking-[-0.01em] whitespace-nowrap">
              {STRINGS.app_name}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('search')}
            aria-label={STRINGS.cd_search}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.18] bg-[#090F1A]/45 text-white backdrop-blur-xl transition-colors active:bg-white/[0.18]"
          >
            <Search className="h-[19px] w-[19px]" strokeWidth={2} />
          </button>
        </header>
      )}

      {/* Main screen viewport */}
      <main
        className={`relative z-10 flex w-full flex-1 flex-col ${
          showMobileDock ? 'pb-safe-dock md:pb-12' : 'pb-12'
        }`}
      >
        {children}
      </main>

      {/* Mobile slim bottom frosted tab dock (56px height = ~6.6% of mobile viewport) */}
      {showMobileDock && (
        <nav
          aria-label="التنقل الرئيسي"
          className="glass-dock dock-safe-area fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.12] md:hidden"
        >
          <div className="grid h-14 w-full grid-cols-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-full flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
                    isActive ? 'text-[#F6C453]' : 'text-white/65 active:text-white'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 h-[2px] w-9 rounded-full bg-[#F6C453]"
                    />
                  )}
                  <Icon className="h-[20px] w-[20px] shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
                  <span className="truncate text-[11px] leading-tight font-semibold whitespace-nowrap">
                    {item.mobileLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
