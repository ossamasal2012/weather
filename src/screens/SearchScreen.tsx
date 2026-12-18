import { ArrowRight, History, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { STRINGS, formatString } from '../config/strings';
import { searchLocations } from '../services/geocodingApi';
import { preferences } from '../services/preferences';
import { getLocationDisplayName, type GeoLocation } from '../types/location';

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
      return undefined;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setHasSearched(false);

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
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleClearRecent = () => {
    preferences.clearRecentSearches();
    setRecentSearches([]);
  };

  return (
    <div className="min-h-dvh w-full bg-[#0A3B93]">
      <div className="mx-auto flex w-full max-w-3xl flex-col px-4 pt-3 pb-12 sm:px-6">
        <header className="flex w-full items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            aria-label={STRINGS.cd_back}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors duration-150 hover:bg-white/[0.14]"
          >
            <ArrowRight className="h-5 w-5" strokeWidth={2} />
          </button>
          <h1 className="text-[22px] font-semibold leading-[29px] text-white">
            {STRINGS.search_title}
          </h1>
        </header>

        <div className="relative mt-3 flex w-full items-center">
          <Search
            className="pointer-events-none absolute start-4 h-5 w-5 text-white/75"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={STRINGS.search_hint}
            aria-label={STRINGS.search_title}
            autoComplete="off"
            enterKeyHint="search"
            className="w-full rounded-[20px] border border-white/[0.34] bg-white/[0.13] py-3.5 ps-12 pe-12 text-[16px] text-white placeholder:text-white/55 focus:border-[#FFC857] focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={STRINGS.cd_close}
              className="absolute end-2 flex h-9 w-9 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/[0.14] hover:text-white"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-1">
          <div className="mb-2">
            <GlassCard onClick={onUseCurrentLocation} ariaLabel={STRINGS.use_my_location}>
              <div className="flex items-center gap-3">
                <LocateFixed className="h-5 w-5 shrink-0 text-[#FFC857]" strokeWidth={2} />
                <span className="text-[16px] font-semibold text-white">
                  {STRINGS.use_my_location}
                </span>
              </div>
            </GlassCard>
          </div>

          {isSearching ? (
            <div className="flex w-full justify-center py-6">
              <div
                role="status"
                aria-label={STRINGS.searching}
                className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/25 border-t-[#FFC857]"
              />
            </div>
          ) : query.trim().length >= 2 && hasSearched && results.length === 0 ? (
            <p className="p-4 text-[14px] text-white/78">
              {formatString(STRINGS.search_no_results, query.trim())}
            </p>
          ) : results.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {results.map((result) => (
                <li key={`${result.id}-${result.latitude}-${result.longitude}`}>
                  <LocationRow
                    location={result}
                    variant="result"
                    onClick={() => onLocationSelected(result)}
                  />
                </li>
              ))}
            </ul>
          ) : recentSearches.length > 0 ? (
            <>
              <div className="flex w-full items-center justify-between px-1 py-1">
                <h2 className="text-[13px] font-medium text-white/55">
                  {STRINGS.recent_searches}
                </h2>
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="rounded-lg px-2 py-1 text-[13px] font-medium text-[#FFC857] transition-colors hover:bg-white/[0.10]"
                >
                  {STRINGS.clear_recent}
                </button>
              </div>
              <ul className="flex flex-col gap-1">
                {recentSearches.map((item) => (
                  <li key={`recent-${item.name}-${item.latitude}-${item.longitude}`}>
                    <LocationRow
                      location={item}
                      variant="recent"
                      onClick={() => onLocationSelected(item)}
                    />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="p-4 text-[14px] text-white/55">{STRINGS.search_empty_state}</p>
          )}
        </div>
      </div>
    </div>
  );
}

interface LocationRowProps {
  location: GeoLocation;
  variant: 'result' | 'recent';
  onClick: () => void;
}

function LocationRow({ location, variant, onClick }: LocationRowProps) {
  const Icon = variant === 'recent' ? History : MapPin;
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-start transition-colors duration-150 hover:bg-white/[0.12] active:bg-white/[0.18]"
    >
      <Icon className="h-5 w-5 shrink-0 text-white/55" strokeWidth={2} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] font-medium text-white">{location.name}</p>
        <p className="truncate text-[12px] text-white/55">{getLocationDisplayName(location)}</p>
      </div>
    </button>
  );
}
