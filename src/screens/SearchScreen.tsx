import { ArrowRight, Compass, History, LocateFixed, MapPin, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { STRINGS, formatString } from '../config/strings';
import { searchLocations } from '../services/geocodingApi';
import { preferences } from '../services/preferences';
import { getLocationDisplayName, type GeoLocation } from '../types/location';
import { QUICK_CITIES } from '../utils/weatherMetrics';

interface SearchScreenProps {
  onLocationSelected: (location: GeoLocation) => void;
  onUseCurrentLocation: () => void;
  onBack: () => void;
}

export function SearchScreen({
  onLocationSelected,
  onUseCurrentLocation,
  onBack,
}: SearchScreenProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<GeoLocation[]>(() =>
    preferences.getRecentSearches()
  );

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      setHasSearched(false);
      setHighlightedIdx(-1);
      return undefined;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setHasSearched(false);
    setHighlightedIdx(-1);

    const timer = window.setTimeout(() => {
      void searchLocations(trimmed, 12, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) {
            setResults(items);
            setIsSearching(false);
            setHasSearched(true);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setResults([]);
            setIsSearching(false);
            setHasSearched(true);
          }
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const navigableList = useMemo(() => {
    if (results.length > 0) return results;
    if (query.trim().length < 2 && recentSearches.length > 0) return recentSearches;
    return [];
  }, [query, recentSearches, results]);

  const handleClearRecent = () => {
    preferences.clearRecentSearches();
    setRecentSearches([]);
    setHighlightedIdx(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (navigableList.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % navigableList.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIdx((prev) => (prev <= 0 ? navigableList.length - 1 : prev - 1));
    } else if (event.key === 'Enter' && highlightedIdx >= 0) {
      event.preventDefault();
      const chosen = navigableList[highlightedIdx];
      if (chosen) onLocationSelected(chosen);
    }
  };

  const trimmedQuery = query.trim();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-4 sm:px-6 sm:pt-10">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={STRINGS.cd_back}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.08] text-white transition-colors hover:bg-white/[0.16]"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2} />
        </button>
        <h1 className="text-[24px] leading-tight font-bold text-white sm:text-[28px]">
          {STRINGS.search_title}
        </h1>
      </header>

      <GlassCard strong noPadding className="mt-5 overflow-hidden">
        {/* Search input bar */}
        <div className="relative flex items-center border-b border-white/[0.12]">
          <Search
            className="pointer-events-none absolute start-5 h-5 w-5 text-white/65"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={STRINGS.search_hint}
            aria-label={STRINGS.search_title}
            autoComplete="off"
            enterKeyHint="search"
            className="h-14 w-full bg-transparent ps-13 pe-13 text-[16px] text-white placeholder:text-white/50 focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={STRINGS.cd_close}
              className="absolute end-2.5 flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          )}
        </div>

        {/* Use current location row */}
        <button
          type="button"
          onClick={onUseCurrentLocation}
          className="flex min-h-[56px] w-full items-center gap-3.5 border-b border-white/[0.10] px-5 py-3 text-start transition-colors hover:bg-white/[0.08]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6C453]/16 text-[#F6C453]">
            <LocateFixed className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold text-white">{STRINGS.use_my_location}</p>
            <p className="text-[12px] text-white/55">تحديد إحداثياتك تلقائياً عبر المتصفح</p>
          </div>
        </button>

        {/* Results / Recent / Empty */}
        <div className="p-2">
          {isSearching ? (
            <div className="flex items-center justify-center gap-3 py-10 text-[14px] text-white/75">
              <div
                role="status"
                aria-label={STRINGS.searching}
                className="h-5 w-5 animate-spin rounded-full border-2 border-white/25 border-t-[#F6C453]"
              />
              <span>{STRINGS.searching}</span>
            </div>
          ) : trimmedQuery.length >= 2 && hasSearched && results.length === 0 ? (
            <p className="px-4 py-10 text-center text-[14px] text-white/72">
              {formatString(STRINGS.search_no_results, trimmedQuery)}
            </p>
          ) : results.length > 0 ? (
            <ul role="listbox" aria-label={STRINGS.search_title} className="divide-y divide-white/[0.06]">
              {results.map((result, idx) => (
                <li key={`${result.id}-${result.latitude}-${result.longitude}`}>
                  <LocationRow
                    location={result}
                    variant="result"
                    highlighted={idx === highlightedIdx}
                    onClick={() => onLocationSelected(result)}
                  />
                </li>
              ))}
            </ul>
          ) : recentSearches.length > 0 ? (
            <div>
              <div className="flex items-center justify-between px-3 pt-2 pb-1.5">
                <h2 className="text-[12px] font-semibold text-white/55">
                  {STRINGS.recent_searches}
                </h2>
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-[12px] font-semibold text-[#F6C453] transition-colors hover:bg-white/[0.08]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>{STRINGS.clear_recent}</span>
                </button>
              </div>
              <ul role="listbox" aria-label={STRINGS.recent_searches} className="divide-y divide-white/[0.06]">
                {recentSearches.map((item, idx) => (
                  <li key={`recent-${item.name}-${item.latitude}-${item.longitude}`}>
                    <LocationRow
                      location={item}
                      variant="recent"
                      highlighted={idx === highlightedIdx}
                      onClick={() => onLocationSelected(item)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="px-3 py-5">
              <p className="mb-3 flex items-center gap-1.5 text-[12px] font-semibold text-white/55">
                <Compass className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                <span>مدن سريعة الوصول</span>
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {QUICK_CITIES.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => onLocationSelected(city)}
                    className="min-h-[44px] rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-2 text-start transition-colors hover:border-[#F6C453]/55 hover:bg-white/[0.12]"
                  >
                    <p className="truncate text-[14px] font-semibold text-white">{city.name}</p>
                    <p className="truncate text-[11px] text-white/55">{city.country}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

function LocationRow({
  location,
  variant,
  highlighted,
  onClick,
}: {
  location: GeoLocation;
  variant: 'result' | 'recent';
  highlighted: boolean;
  onClick: () => void;
}) {
  const Icon = variant === 'recent' ? History : MapPin;
  return (
    <button
      type="button"
      role="option"
      aria-selected={highlighted}
      onClick={onClick}
      className={`flex min-h-[56px] w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-start transition-colors ${
        highlighted ? 'bg-white/[0.14]' : 'hover:bg-white/[0.08] active:bg-white/[0.14]'
      }`}
    >
      <Icon
        className={`h-[18px] w-[18px] shrink-0 ${highlighted ? 'text-[#F6C453]' : 'text-white/55'}`}
        strokeWidth={2}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-white">{location.name}</p>
        <p className="truncate text-[12px] text-white/60">{getLocationDisplayName(location)}</p>
      </div>
      <span dir="ltr" className="hidden shrink-0 text-[11px] text-white/45 tabular-nums sm:inline">
        {location.latitude.toFixed(2)}, {location.longitude.toFixed(2)}
      </span>
    </button>
  );
}
