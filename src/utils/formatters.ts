/**
 * Open-Meteo timestamps requested with `timezone=auto` are local wall-clock
 * strings at the forecast location (e.g. "2026-09-11T15:00"). All helpers
 * below use the response's `utcOffsetSeconds` directly and never rely on the
 * browser's local timezone.
 */

const ARABIC_DAY_NAMES: Record<number, string> = {
  0: 'الأحد',
  1: 'الاثنين',
  2: 'الثلاثاء',
  3: 'الأربعاء',
  4: 'الخميس',
  5: 'الجمعة',
  6: 'السبت',
};

const ARABIC_MONTH_NAMES: Record<number, string> = {
  1: 'يناير',
  2: 'فبراير',
  3: 'مارس',
  4: 'أبريل',
  5: 'مايو',
  6: 'يونيو',
  7: 'يوليو',
  8: 'أغسطس',
  9: 'سبتمبر',
  10: 'أكتوبر',
  11: 'نوفمبر',
  12: 'ديسمبر',
};

export function parseEpochSeconds(isoLocal: string, utcOffsetSeconds: number): number {
  if (!isoLocal) return 0;
  const parsedMs = Date.parse(isoLocal.endsWith('Z') ? isoLocal : `${isoLocal}Z`);
  if (Number.isNaN(parsedMs)) return 0;
  return Math.floor(parsedMs / 1000) - utcOffsetSeconds;
}

function toLocalUtcDate(epochSeconds: number, utcOffsetSeconds: number): Date {
  return new Date((epochSeconds + utcOffsetSeconds) * 1000);
}

function format12Hour(hour24: number): { hour12: number; marker: string } {
  const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
  const marker = hour24 < 12 ? 'ص' : 'م';
  return { hour12, marker };
}

export function dayName(epochSeconds: number, utcOffsetSeconds: number): string {
  const d = toLocalUtcDate(epochSeconds, utcOffsetSeconds);
  return ARABIC_DAY_NAMES[d.getUTCDay()] ?? '';
}

/** "3 م" / "12 ص" */
export function hourLabel(epochSeconds: number, utcOffsetSeconds: number): string {
  const d = toLocalUtcDate(epochSeconds, utcOffsetSeconds);
  const { hour12, marker } = format12Hour(d.getUTCHours());
  return `${hour12} ${marker}`;
}

/** "5:42 ص" — parsed directly from an ISO local string such as sunrise/sunset. */
export function clockTime(isoLocal: string): string {
  if (!isoLocal) return '—';
  const match = isoLocal.match(/T(\d{2}):(\d{2})/);
  if (!match) return '—';
  const hour24 = Number(match[1]);
  const minute = match[2];
  if (Number.isNaN(hour24)) return '—';
  const { hour12, marker } = format12Hour(hour24);
  return `${hour12}:${minute} ${marker}`;
}

/** "10:45 ص" — current wall-clock time at the viewed location's UTC offset. */
export function liveClock(nowEpochSeconds: number, utcOffsetSeconds: number): string {
  const d = toLocalUtcDate(nowEpochSeconds, utcOffsetSeconds);
  const { hour12, marker } = format12Hour(d.getUTCHours());
  const minute = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hour12}:${minute} ${marker}`;
}

/** "الأحد، 13 سبتمبر" */
export function liveDate(nowEpochSeconds: number, utcOffsetSeconds: number): string {
  const d = toLocalUtcDate(nowEpochSeconds, utcOffsetSeconds);
  const weekday = ARABIC_DAY_NAMES[d.getUTCDay()] ?? '';
  const month = ARABIC_MONTH_NAMES[d.getUTCMonth() + 1] ?? '';
  return `${weekday}، ${d.getUTCDate()} ${month}`;
}

/** "17/9" */
export function shortDayMonth(epochSeconds: number, utcOffsetSeconds: number): string {
  const d = toLocalUtcDate(epochSeconds, utcOffsetSeconds);
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

export function nowEpochSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Wraps a rounded signed temperature in Unicode LRI…PDI (U+2066…U+2069) so
 * negative readings such as "-2°" never reorder to "2°-" inside RTL prose.
 */
export function signedTemp(value: number, suffix: string): string {
  const rounded = Math.round(value);
  const normalized = rounded === 0 ? 0 : rounded;
  return `\u2066${normalized}${suffix}\u2069`;
}
