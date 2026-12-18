import { useEffect, useRef, useState } from 'react';
import {
  getCachedBackgroundUrl,
  loadBackgroundUrl,
  resolveBackgroundEntry,
} from '../../data/weatherBackgrounds';
import type { TimeOfDay, WeatherCondition } from '../../types/weather';

interface BackgroundLayer {
  key: string;
  url: string;
  alt: string;
  objectPositionClass: string;
  scrimClass: string;
}

interface WeatherBackgroundProps {
  condition: WeatherCondition | null;
  timeOfDay: TimeOfDay | null;
  dimmed?: boolean;
}

const CROSSFADE_MS = 700;
const DEFAULT_SCRIM_CLASS = 'bg-gradient-to-b from-black/22 via-black/14 to-black/58';

/**
 * Displays the single active photographic WebP background matching the current
 * `(condition, timeOfDay)` pair across the entire app shell. Loads only the
 * required asset on demand via a bounded LRU cache, performs a smooth opacity
 * crossfade on transitions, releases the previous DOM layer once the fade
 * completes, and adds a calm frosted dim veil on focused sub-screens.
 */
export function WeatherBackground({
  condition,
  timeOfDay,
  dimmed = false,
}: WeatherBackgroundProps) {
  const resolved =
    condition !== null && timeOfDay !== null
      ? resolveBackgroundEntry(condition, timeOfDay)
      : null;
  const asset = resolved?.asset ?? null;
  const targetKey = asset && asset.status === 'created' ? asset.key : null;

  const [activeLayer, setActiveLayer] = useState<BackgroundLayer | null>(() => {
    if (!asset || !targetKey) return null;
    const cachedUrl = getCachedBackgroundUrl(targetKey);
    if (!cachedUrl) return null;
    return {
      key: asset.key,
      url: cachedUrl,
      alt: resolved?.requested.arabicLabel ?? asset.arabicLabel,
      objectPositionClass: asset.objectPositionClass,
      scrimClass: asset.scrimClass,
    };
  });
  const [previousLayer, setPreviousLayer] = useState<BackgroundLayer | null>(null);
  const [activeVisible, setActiveVisible] = useState<boolean>(() => activeLayer !== null);
  const activeLayerRef = useRef<BackgroundLayer | null>(activeLayer);

  useEffect(() => {
    let cancelled = false;
    let rafOuterId: number | null = null;
    let rafInnerId: number | null = null;
    let cleanupTimer: number | null = null;

    if (!asset || !targetKey) {
      return undefined;
    }

    if (activeLayerRef.current?.key === targetKey) {
      return undefined;
    }

    const applyLayer = (url: string) => {
      if (cancelled) return;
      const current = activeLayerRef.current;
      const nextLayer: BackgroundLayer = {
        key: asset.key,
        url,
        alt: resolved?.requested.arabicLabel ?? asset.arabicLabel,
        objectPositionClass: asset.objectPositionClass,
        scrimClass: asset.scrimClass,
      };

      if (current && current.key !== asset.key) {
        setPreviousLayer(current);
      }
      activeLayerRef.current = nextLayer;
      setActiveLayer(nextLayer);
      setActiveVisible(false);

      rafOuterId = window.requestAnimationFrame(() => {
        rafInnerId = window.requestAnimationFrame(() => {
          if (!cancelled) {
            setActiveVisible(true);
          }
        });
      });

      cleanupTimer = window.setTimeout(() => {
        if (!cancelled) {
          setPreviousLayer(null);
        }
      }, CROSSFADE_MS + 60);
    };

    const cachedUrl = getCachedBackgroundUrl(targetKey);
    if (cachedUrl) {
      applyLayer(cachedUrl);
    } else {
      void loadBackgroundUrl(targetKey).then((url) => {
        if (cancelled) return;
        if (!url) {
          activeLayerRef.current = null;
          setPreviousLayer(null);
          setActiveLayer(null);
          setActiveVisible(false);
          return;
        }
        applyLayer(url);
      });
    }

    return () => {
      cancelled = true;
      if (rafOuterId !== null) window.cancelAnimationFrame(rafOuterId);
      if (rafInnerId !== null) window.cancelAnimationFrame(rafInnerId);
      if (cleanupTimer !== null) window.clearTimeout(cleanupTimer);
    };
  }, [asset, resolved?.requested.arabicLabel, targetKey]);

  const scrimClass = activeLayer?.scrimClass ?? asset?.scrimClass ?? DEFAULT_SCRIM_CLASS;

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080D16] select-none"
    >
      {previousLayer && (
        <img
          key={`prev-${previousLayer.key}`}
          src={previousLayer.url}
          alt={previousLayer.alt}
          referrerPolicy="no-referrer"
          decoding="async"
          draggable={false}
          className={`absolute inset-0 h-full w-full object-cover ${previousLayer.objectPositionClass}`}
        />
      )}

      {activeLayer && (
        <img
          key={`active-${activeLayer.key}`}
          src={activeLayer.url}
          alt={activeLayer.alt}
          referrerPolicy="no-referrer"
          decoding="async"
          draggable={false}
          onError={() => {
            if (activeLayerRef.current?.key === activeLayer.key) {
              activeLayerRef.current = null;
              setActiveLayer(null);
              setActiveVisible(false);
            }
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none ${
            activeLayer.objectPositionClass
          } ${activeVisible ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {/* Per-scene calibrated contrast scrim preserving the photographic sky */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${scrimClass}`} />

      {/* Subtle directional vignette protecting top navigation and lower forecast legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#060B14]/38 via-transparent to-[#060B14]/68" />

      {/* Calm frosted veil used on focused sub-screens so the live sky remains continuous */}
      <div
        className={`absolute inset-0 bg-[#060A12]/62 backdrop-blur-md transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          dimmed ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
