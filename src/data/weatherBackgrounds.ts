import { TimeOfDay, WeatherCondition } from '../types/weather';

/**
 * Lazy-loaded registry of all WebP weather background files present in
 * `src/assets/backgrounds/`. Vite emits each `.webp` as an independent asset
 * and only fetches the active file on demand — never all 52 at once.
 *
 * Dropping any new `<condition>_<time>.webp` file into
 * `src/assets/backgrounds/` promotes that slot from `pending` to `created`
 * automatically with no code changes.
 */
const backgroundModules = import.meta.glob<string>('../assets/backgrounds/*.webp', {
  import: 'default',
});

export type BackgroundStatus = 'created' | 'pending';

export interface WeatherBackgroundEntry {
  key: string;
  filename: string;
  condition: WeatherCondition;
  timeOfDay: TimeOfDay;
  wmoCodes: string;
  arabicLabel: string;
  objectPositionClass: string;
  scrimClass: string;
  status: BackgroundStatus;
}

export interface ResolvedBackground {
  /** The exact 1-of-52 manifest slot requested for the current weather. */
  requested: WeatherBackgroundEntry;
  /** The real WebP asset rendered (exact when `created`, else nearest available). */
  asset: WeatherBackgroundEntry;
  /** True when the dedicated file for `requested` exists on disk. */
  isExactMatch: boolean;
}

const CONDITION_SPECS: Array<{
  condition: WeatherCondition;
  slug: string;
  wmoCodes: string;
  arabic: string;
}> = [
  { condition: WeatherCondition.CLEAR, slug: 'clear', wmoCodes: '0', arabic: 'صافٍ' },
  { condition: WeatherCondition.MOSTLY_CLEAR, slug: 'mostly_clear', wmoCodes: '1', arabic: 'صافٍ غالباً' },
  { condition: WeatherCondition.PARTLY_CLOUDY, slug: 'partly_cloudy', wmoCodes: '2', arabic: 'غائم جزئياً' },
  { condition: WeatherCondition.OVERCAST, slug: 'overcast', wmoCodes: '3', arabic: 'غائم كلياً' },
  { condition: WeatherCondition.FOG, slug: 'fog', wmoCodes: '45, 48', arabic: 'ضباب' },
  { condition: WeatherCondition.DRIZZLE, slug: 'drizzle', wmoCodes: '51, 53, 55, 56, 57', arabic: 'رذاذ' },
  { condition: WeatherCondition.RAIN, slug: 'rain', wmoCodes: '61, 63, 65', arabic: 'مطر' },
  { condition: WeatherCondition.FREEZING_RAIN, slug: 'freezing_rain', wmoCodes: '66, 67', arabic: 'مطر متجمد' },
  { condition: WeatherCondition.SNOW, slug: 'snow', wmoCodes: '71, 73, 75, 77', arabic: 'ثلوج' },
  { condition: WeatherCondition.RAIN_SHOWERS, slug: 'rain_showers', wmoCodes: '80, 81, 82', arabic: 'زخات مطر' },
  { condition: WeatherCondition.SNOW_SHOWERS, slug: 'snow_showers', wmoCodes: '85, 86', arabic: 'زخات ثلج' },
  { condition: WeatherCondition.THUNDERSTORM, slug: 'thunderstorm', wmoCodes: '95', arabic: 'عاصفة رعدية' },
  { condition: WeatherCondition.THUNDERSTORM_HAIL, slug: 'thunderstorm_hail', wmoCodes: '96, 99', arabic: 'عاصفة رعدية مع البَرَد' },
];

const TIME_SPECS: Array<{ timeOfDay: TimeOfDay; slug: string; arabic: string }> = [
  { timeOfDay: TimeOfDay.DAWN, slug: 'dawn', arabic: 'الفجر' },
  { timeOfDay: TimeOfDay.DAY, slug: 'day', arabic: 'النهار' },
  { timeOfDay: TimeOfDay.DUSK, slug: 'sunset', arabic: 'الغروب' },
  { timeOfDay: TimeOfDay.NIGHT, slug: 'night', arabic: 'الليل' },
];

const CONDITION_SLUG_MAP = new Map<WeatherCondition, string>(
  CONDITION_SPECS.map((s) => [s.condition, s.slug])
);

const TIME_SLUG_MAP = new Map<TimeOfDay, string>(TIME_SPECS.map((s) => [s.timeOfDay, s.slug]));

/**
 * Per-asset framing audited for both 9:20 mobile viewports and widescreen desktop
 * viewports so key sky features (sunrise glow, setting sun, moon, sculpted
 * clouds, rain curtains) stay visible without awkward slicing.
 */
const ASSET_FRAMING_OVERRIDES: Record<string, { objectPositionClass: string; scrimClass: string }> = {
  clear_dawn: {
    objectPositionClass: 'object-center md:object-[50%_92%]',
    scrimClass: 'bg-gradient-to-b from-black/32 via-black/26 to-black/52',
  },
  clear_day: {
    objectPositionClass: 'object-center md:object-[50%_40%]',
    scrimClass: 'bg-gradient-to-b from-black/18 via-black/22 to-black/50',
  },
  clear_sunset: {
    objectPositionClass: 'object-center md:object-[50%_95%]',
    scrimClass: 'bg-gradient-to-b from-black/20 via-black/16 to-black/48',
  },
  clear_night: {
    objectPositionClass: 'object-center md:object-[50%_28%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  mostly_clear_dawn: {
    objectPositionClass: 'object-center md:object-[50%_84%]',
    scrimClass: 'bg-gradient-to-b from-black/30 via-black/26 to-black/52',
  },
  mostly_clear_day: {
    objectPositionClass: 'object-center md:object-[50%_58%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/22 to-black/50',
  },
  mostly_clear_sunset: {
    objectPositionClass: 'object-center md:object-[50%_86%]',
    scrimClass: 'bg-gradient-to-b from-black/20 via-black/18 to-black/48',
  },
  mostly_clear_night: {
    objectPositionClass: 'object-center md:object-[50%_46%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  partly_cloudy_dawn: {
    objectPositionClass: 'object-center md:object-[50%_78%]',
    scrimClass: 'bg-gradient-to-b from-black/28 via-black/26 to-black/52',
  },
  partly_cloudy_day: {
    objectPositionClass: 'object-center md:object-[50%_38%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/24 to-black/52',
  },
  partly_cloudy_sunset: {
    objectPositionClass: 'object-center md:object-[50%_72%]',
    scrimClass: 'bg-gradient-to-b from-black/20 via-black/18 to-black/48',
  },
  partly_cloudy_night: {
    objectPositionClass: 'object-center md:object-[50%_46%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  overcast_dawn: {
    objectPositionClass: 'object-center md:object-[50%_80%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/20 to-black/48',
  },
  overcast_day: {
    objectPositionClass: 'object-center md:object-[50%_36%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/24 to-black/50',
  },
  overcast_sunset: {
    objectPositionClass: 'object-center md:object-[50%_70%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/44',
  },
  overcast_night: {
    objectPositionClass: 'object-center md:object-[50%_38%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  fog_dawn: {
    objectPositionClass: 'object-center md:object-[50%_72%]',
    scrimClass: 'bg-gradient-to-b from-black/30 via-black/26 to-black/52',
  },
  fog_day: {
    objectPositionClass: 'object-center md:object-[50%_48%]',
    scrimClass: 'bg-gradient-to-b from-black/26 via-black/24 to-black/52',
  },
  fog_sunset: {
    objectPositionClass: 'object-center md:object-[50%_76%]',
    scrimClass: 'bg-gradient-to-b from-black/18 via-black/18 to-black/46',
  },
  fog_night: {
    objectPositionClass: 'object-center md:object-[50%_44%]',
    scrimClass: 'bg-gradient-to-b from-black/12 via-black/12 to-black/40',
  },
  drizzle_dawn: {
    objectPositionClass: 'object-center md:object-[50%_70%]',
    scrimClass: 'bg-gradient-to-b from-black/28 via-black/26 to-black/52',
  },
  drizzle_day: {
    objectPositionClass: 'object-center md:object-[50%_38%]',
    scrimClass: 'bg-gradient-to-b from-black/28 via-black/26 to-black/52',
  },
  drizzle_sunset: {
    objectPositionClass: 'object-center md:object-[50%_66%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/44',
  },
  drizzle_night: {
    objectPositionClass: 'object-center md:object-[50%_50%]',
    scrimClass: 'bg-gradient-to-b from-black/12 via-black/12 to-black/40',
  },
  rain_dawn: {
    objectPositionClass: 'object-center md:object-[50%_68%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/22 to-black/48',
  },
  rain_day: {
    objectPositionClass: 'object-center md:object-[50%_45%]',
    scrimClass: 'bg-gradient-to-b from-black/18 via-black/20 to-black/48',
  },
  rain_sunset: {
    objectPositionClass: 'object-center md:object-[50%_70%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/44',
  },
  rain_night: {
    objectPositionClass: 'object-center md:object-[50%_38%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  freezing_rain_dawn: {
    objectPositionClass: 'object-center md:object-[50%_68%]',
    scrimClass: 'bg-gradient-to-b from-black/30 via-black/26 to-black/52',
  },
  freezing_rain_day: {
    objectPositionClass: 'object-center md:object-[50%_62%]',
    scrimClass: 'bg-gradient-to-b from-black/24 via-black/22 to-black/50',
  },
  freezing_rain_sunset: {
    objectPositionClass: 'object-center md:object-[50%_70%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/42',
  },
  freezing_rain_night: {
    objectPositionClass: 'object-center md:object-[50%_64%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/42',
  },
  snow_dawn: {
    objectPositionClass: 'object-center md:object-[50%_74%]',
    scrimClass: 'bg-gradient-to-b from-black/24 via-black/24 to-black/50',
  },
  snow_day: {
    objectPositionClass: 'object-center md:object-[50%_38%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/20 to-black/48',
  },
  snow_sunset: {
    objectPositionClass: 'object-center md:object-[50%_76%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/42',
  },
  snow_night: {
    objectPositionClass: 'object-center md:object-[50%_48%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  rain_showers_dawn: {
    objectPositionClass: 'object-center md:object-[50%_74%]',
    scrimClass: 'bg-gradient-to-b from-black/28 via-black/24 to-black/52',
  },
  rain_showers_day: {
    objectPositionClass: 'object-center md:object-[50%_72%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/22 to-black/52',
  },
  rain_showers_sunset: {
    objectPositionClass: 'object-center md:object-[50%_80%]',
    scrimClass: 'bg-gradient-to-b from-black/16 via-black/16 to-black/46',
  },
  rain_showers_night: {
    objectPositionClass: 'object-center md:object-[50%_56%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  snow_showers_dawn: {
    objectPositionClass: 'object-center md:object-[50%_74%]',
    scrimClass: 'bg-gradient-to-b from-black/30 via-black/26 to-black/52',
  },
  snow_showers_day: {
    objectPositionClass: 'object-center md:object-[50%_58%]',
    scrimClass: 'bg-gradient-to-b from-black/26 via-black/24 to-black/52',
  },
  snow_showers_sunset: {
    objectPositionClass: 'object-center md:object-[50%_68%]',
    scrimClass: 'bg-gradient-to-b from-black/18 via-black/20 to-black/48',
  },
  snow_showers_night: {
    objectPositionClass: 'object-center md:object-[50%_52%]',
    scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
  },
  thunderstorm_dawn: {
    objectPositionClass: 'object-center md:object-[50%_80%]',
    scrimClass: 'bg-gradient-to-b from-black/22 via-black/22 to-black/50',
  },
  thunderstorm_day: {
    objectPositionClass: 'object-center md:object-[50%_80%]',
    scrimClass: 'bg-gradient-to-b from-black/20 via-black/16 to-black/46',
  },
  thunderstorm_sunset: {
    objectPositionClass: 'object-center md:object-[50%_84%]',
    scrimClass: 'bg-gradient-to-b from-black/16 via-black/16 to-black/46',
  },
  thunderstorm_night: {
    objectPositionClass: 'object-center md:object-[50%_68%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/12 to-black/40',
  },
  thunderstorm_hail_dawn: {
    objectPositionClass: 'object-center md:object-[50%_88%]',
    scrimClass: 'bg-gradient-to-b from-black/18 via-black/20 to-black/50',
  },
  thunderstorm_hail_day: {
    objectPositionClass: 'object-center md:object-[50%_80%]',
    scrimClass: 'bg-gradient-to-b from-black/18 via-black/18 to-black/48',
  },
  thunderstorm_hail_sunset: {
    objectPositionClass: 'object-center md:object-[50%_84%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/16 to-black/46',
  },
  thunderstorm_hail_night: {
    objectPositionClass: 'object-center md:object-[50%_80%]',
    scrimClass: 'bg-gradient-to-b from-black/14 via-black/14 to-black/42',
  },
};

function getDefaultFraming(timeOfDay: TimeOfDay): {
  objectPositionClass: string;
  scrimClass: string;
} {
  if (timeOfDay === TimeOfDay.DAWN || timeOfDay === TimeOfDay.DUSK) {
    return {
      objectPositionClass: 'object-center md:object-[50%_90%]',
      scrimClass: 'bg-gradient-to-b from-black/24 via-black/20 to-black/50',
    };
  }
  if (timeOfDay === TimeOfDay.NIGHT) {
    return {
      objectPositionClass: 'object-center md:object-[50%_36%]',
      scrimClass: 'bg-gradient-to-b from-black/10 via-black/12 to-black/38',
    };
  }
  return {
    objectPositionClass: 'object-center md:object-[50%_38%]',
    scrimClass: 'bg-gradient-to-b from-black/20 via-black/20 to-black/50',
  };
}

export function getBackgroundKey(condition: WeatherCondition, timeOfDay: TimeOfDay): string {
  const cSlug = CONDITION_SLUG_MAP.get(condition) ?? 'clear';
  const tSlug = TIME_SLUG_MAP.get(timeOfDay) ?? 'day';
  return `${cSlug}_${tSlug}`;
}

function modulePathForKey(key: string): string {
  return `../assets/backgrounds/${key}.webp`;
}

/** Complete 52-slot manifest (13 weather conditions × 4 times of day). */
export const WEATHER_BACKGROUND_MANIFEST: WeatherBackgroundEntry[] = CONDITION_SPECS.flatMap(
  (c) =>
    TIME_SPECS.map((t) => {
      const key = `${c.slug}_${t.slug}`;
      const filename = `${key}.webp`;
      const exists = Object.prototype.hasOwnProperty.call(backgroundModules, modulePathForKey(key));
      const framing = ASSET_FRAMING_OVERRIDES[key] ?? getDefaultFraming(t.timeOfDay);
      return {
        key,
        filename,
        condition: c.condition,
        timeOfDay: t.timeOfDay,
        wmoCodes: c.wmoCodes,
        arabicLabel: `${c.arabic} — ${t.arabic}`,
        objectPositionClass: framing.objectPositionClass,
        scrimClass: framing.scrimClass,
        status: exists ? 'created' : 'pending',
      };
    })
);

const MANIFEST_BY_KEY = new Map<string, WeatherBackgroundEntry>(
  WEATHER_BACKGROUND_MANIFEST.map((entry) => [entry.key, entry])
);

/**
 * Closest weather-family preferences for slots whose dedicated `.webp` file is
 * still pending. Never duplicates or recolors files on disk; simply selects the
 * nearest existing real photograph until the exact file is added.
 */
const WEATHER_FAMILY_ORDER: Record<WeatherCondition, WeatherCondition[]> = {
  [WeatherCondition.CLEAR]: [WeatherCondition.MOSTLY_CLEAR, WeatherCondition.PARTLY_CLOUDY],
  [WeatherCondition.MOSTLY_CLEAR]: [WeatherCondition.CLEAR, WeatherCondition.PARTLY_CLOUDY],
  [WeatherCondition.PARTLY_CLOUDY]: [WeatherCondition.MOSTLY_CLEAR, WeatherCondition.CLEAR, WeatherCondition.OVERCAST],
  [WeatherCondition.OVERCAST]: [WeatherCondition.FOG, WeatherCondition.PARTLY_CLOUDY],
  [WeatherCondition.FOG]: [WeatherCondition.OVERCAST, WeatherCondition.DRIZZLE],
  [WeatherCondition.DRIZZLE]: [WeatherCondition.RAIN, WeatherCondition.RAIN_SHOWERS, WeatherCondition.OVERCAST],
  [WeatherCondition.RAIN]: [WeatherCondition.RAIN_SHOWERS, WeatherCondition.DRIZZLE, WeatherCondition.OVERCAST],
  [WeatherCondition.FREEZING_RAIN]: [WeatherCondition.RAIN, WeatherCondition.DRIZZLE, WeatherCondition.OVERCAST],
  [WeatherCondition.RAIN_SHOWERS]: [WeatherCondition.RAIN, WeatherCondition.DRIZZLE, WeatherCondition.OVERCAST],
  [WeatherCondition.SNOW]: [WeatherCondition.SNOW_SHOWERS, WeatherCondition.OVERCAST, WeatherCondition.FOG],
  [WeatherCondition.SNOW_SHOWERS]: [WeatherCondition.SNOW, WeatherCondition.OVERCAST, WeatherCondition.FOG],
  [WeatherCondition.THUNDERSTORM]: [WeatherCondition.THUNDERSTORM_HAIL, WeatherCondition.RAIN, WeatherCondition.RAIN_SHOWERS],
  [WeatherCondition.THUNDERSTORM_HAIL]: [WeatherCondition.THUNDERSTORM, WeatherCondition.RAIN, WeatherCondition.RAIN_SHOWERS],
};

function getAdjacentTimes(condition: WeatherCondition, timeOfDay: TimeOfDay): TimeOfDay[] {
  const isStorm =
    condition === WeatherCondition.THUNDERSTORM ||
    condition === WeatherCondition.THUNDERSTORM_HAIL;
  const isRain =
    condition === WeatherCondition.RAIN ||
    condition === WeatherCondition.DRIZZLE ||
    condition === WeatherCondition.RAIN_SHOWERS ||
    condition === WeatherCondition.FREEZING_RAIN;

  switch (timeOfDay) {
    case TimeOfDay.DAWN:
      if (isStorm) return [TimeOfDay.NIGHT, TimeOfDay.DAY, TimeOfDay.DUSK];
      return [TimeOfDay.DAY, TimeOfDay.DUSK, TimeOfDay.NIGHT];
    case TimeOfDay.DUSK:
      if (isStorm || isRain) return [TimeOfDay.NIGHT, TimeOfDay.DAY, TimeOfDay.DAWN];
      return [TimeOfDay.DAY, TimeOfDay.DAWN, TimeOfDay.NIGHT];
    case TimeOfDay.DAY:
      return [TimeOfDay.DAWN, TimeOfDay.DUSK, TimeOfDay.NIGHT];
    case TimeOfDay.NIGHT:
      return [TimeOfDay.DUSK, TimeOfDay.DAWN, TimeOfDay.DAY];
  }
}

function getCreatedEntry(key: string): WeatherBackgroundEntry | null {
  const entry = MANIFEST_BY_KEY.get(key);
  return entry && entry.status === 'created' ? entry : null;
}

export function getBackgroundEntry(
  condition: WeatherCondition,
  timeOfDay: TimeOfDay
): WeatherBackgroundEntry {
  const key = getBackgroundKey(condition, timeOfDay);
  return MANIFEST_BY_KEY.get(key) ?? WEATHER_BACKGROUND_MANIFEST[0];
}

/**
 * Resolves the exact manifest slot together with the real `.webp` asset to
 * display. Pending slots temporarily map to the closest available real photo in
 * the same weather family and time of day so no condition renders a blank wall.
 */
export function resolveBackgroundEntry(
  condition: WeatherCondition,
  timeOfDay: TimeOfDay
): ResolvedBackground {
  const requested = getBackgroundEntry(condition, timeOfDay);
  if (requested.status === 'created') {
    return { requested, asset: requested, isExactMatch: true };
  }

  const family = [condition, ...(WEATHER_FAMILY_ORDER[condition] ?? [])];
  const adjacentTimes = getAdjacentTimes(condition, timeOfDay);

  const isFairSky =
    condition === WeatherCondition.CLEAR ||
    condition === WeatherCondition.MOSTLY_CLEAR ||
    condition === WeatherCondition.PARTLY_CLOUDY;

  if (isFairSky) {
    // 1. Same time of day within the fair-sky family (preserves dawn/sunset/night mood).
    for (const c of family) {
      const match = getCreatedEntry(getBackgroundKey(c, timeOfDay));
      if (match) return { requested, asset: match, isExactMatch: false };
    }
    // 2. Adjacent times within the fair-sky family.
    for (const t of adjacentTimes) {
      for (const c of family) {
        const match = getCreatedEntry(getBackgroundKey(c, t));
        if (match) return { requested, asset: match, isExactMatch: false };
      }
    }
  } else {
    // For overcast/fog/rain/snow/storm, preserve the precipitation/cloud mood before falling back to clear skies.
    for (const c of family) {
      const sameTime = getCreatedEntry(getBackgroundKey(c, timeOfDay));
      if (sameTime) return { requested, asset: sameTime, isExactMatch: false };
      for (const t of adjacentTimes) {
        // Avoid matching a night condition to a bright daytime photo while a darker match exists later in the family.
        if (timeOfDay === TimeOfDay.NIGHT && t === TimeOfDay.DAY) continue;
        if (timeOfDay === TimeOfDay.DAY && t === TimeOfDay.NIGHT) continue;
        const adj = getCreatedEntry(getBackgroundKey(c, t));
        if (adj) return { requested, asset: adj, isExactMatch: false };
      }
    }
  }

  // Final safety net: clear sky at matching time of day, then any created asset.
  for (const t of [timeOfDay, ...adjacentTimes]) {
    const clearMatch = getCreatedEntry(getBackgroundKey(WeatherCondition.CLEAR, t));
    if (clearMatch) return { requested, asset: clearMatch, isExactMatch: false };
  }

  const firstCreated = WEATHER_BACKGROUND_MANIFEST.find((e) => e.status === 'created');
  return { requested, asset: firstCreated ?? requested, isExactMatch: false };
}

// Bounded LRU cache holding at most 4 resolved and decoded backgrounds in memory.
const MAX_CACHED_BACKGROUNDS = 4;
const resolvedCache = new Map<string, string>();
const inFlightLoads = new Map<string, Promise<string | null>>();

function touchCache(key: string, url: string): void {
  if (resolvedCache.has(key)) {
    resolvedCache.delete(key);
  }
  resolvedCache.set(key, url);
  while (resolvedCache.size > MAX_CACHED_BACKGROUNDS) {
    const oldestKey = resolvedCache.keys().next().value;
    if (oldestKey !== undefined) {
      resolvedCache.delete(oldestKey);
    } else {
      break;
    }
  }
}

export function getCachedBackgroundUrl(key: string): string | null {
  const url = resolvedCache.get(key) ?? null;
  if (url) touchCache(key, url);
  return url;
}

export function loadBackgroundUrl(key: string): Promise<string | null> {
  const cached = resolvedCache.get(key);
  if (cached) {
    touchCache(key, cached);
    return Promise.resolve(cached);
  }

  const loader = backgroundModules[modulePathForKey(key)];
  if (!loader) {
    return Promise.resolve(null);
  }

  const existing = inFlightLoads.get(key);
  if (existing) return existing;

  const promise = loader()
    .then(
      (url) =>
        new Promise<string | null>((resolve) => {
          let settled = false;
          const finish = (result: string | null) => {
            if (settled) return;
            settled = true;
            if (result) touchCache(key, result);
            resolve(result);
          };

          const img = new Image();
          img.decoding = 'async';
          img.referrerPolicy = 'no-referrer';
          img.onload = () => finish(url);
          img.onerror = () => finish(null);
          img.src = url;

          if (typeof img.decode === 'function') {
            img.decode().then(
              () => finish(url),
              () => {
                // Fall back to onload/onerror callbacks.
              }
            );
          }
        })
    )
    .catch(() => null)
    .finally(() => {
      inFlightLoads.delete(key);
    });

  inFlightLoads.set(key, promise);
  return promise;
}
