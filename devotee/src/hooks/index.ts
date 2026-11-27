import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DensityLevel, Language } from '@shared/index';
import { useCrowdStore } from '@/store/crowdStore';
import { usePrefsStore } from '@/store/prefsStore';

/** Subscribes to the live crowd simulation for as long as the component is mounted. */
export function useLiveCrowd() {
  const snapshot = useCrowdStore((s) => s.snapshot);
  const previousTotal = useCrowdStore((s) => s.previousTotal);
  const start = useCrowdStore((s) => s.start);
  const stop = useCrowdStore((s) => s.stop);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const trend: 'rising' | 'falling' | 'steady' = useMemo(() => {
    if (previousTotal === 0) return 'steady';
    const delta = snapshot.totalCount - previousTotal;
    if (Math.abs(delta) < snapshot.totalCount * 0.02) return 'steady';
    return delta > 0 ? 'rising' : 'falling';
  }, [snapshot.totalCount, previousTotal]);

  return { snapshot, trend };
}

/** Counts down to a target date, ticking once per second. */
export function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = Math.max(0, target.getTime() - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    isPast: diff === 0,
  };
}

/** Current language plus a setter, wired to i18next and localStorage. */
export function useLanguage() {
  const language = usePrefsStore((s) => s.language);
  const setLanguage = usePrefsStore((s) => s.setLanguage);
  return { language, setLanguage };
}

/**
 * Picks the right localised field off an entity that carries `x`, `xTA` and `xHI`.
 * Falls back to the English field when a translation is missing.
 */
export function useLocalisedField() {
  const { language } = useLanguage();
  return function localised(entity: object, base: string): string {
    const record = entity as Record<string, unknown>;
    const key = language === 'ta' ? `${base}TA` : language === 'hi' ? `${base}HI` : base;
    const value = record[key] ?? record[base];
    return typeof value === 'string' ? value : '';
  };
}

/** Translated label for a crowd density level. */
export function useDensityLabel() {
  const { t } = useTranslation();
  return (level: DensityLevel) => t(`density.${level}`);
}

/** Matches a CSS media query. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(list.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** True when the visitor has asked for reduced motion. */
export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/** Ticks once a second — for live clocks. */
export function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export type { Language };

/**
 * Date and time formatting bound to the active language.
 *
 * The site defaults to Tamil, so rendering dates through a hardcoded `en-IN`
 * left a Tamil page showing "Wed, 2 December 2026". These map the i18n
 * language onto a BCP-47 locale and let `Intl` do the work.
 */
const DATE_LOCALE: Record<string, string> = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

export function useDateFormat() {
  const { language } = useLanguage();
  const locale = DATE_LOCALE[language] ?? 'en-IN';

  return useMemo(
    () => ({
      locale,
      /** e.g. "Wed, 2 December 2026" in the active language. */
      date: (value: Date, options?: Intl.DateTimeFormatOptions) =>
        value.toLocaleDateString(locale, options ?? { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }),
      /** Day and month only — for dense lists. */
      dayMonth: (value: Date) =>
        value.toLocaleDateString(locale, { day: 'numeric', month: 'short' }),
      time: (value: Date, options?: Intl.DateTimeFormatOptions) =>
        value.toLocaleTimeString(locale, options ?? { hour: 'numeric', minute: '2-digit' }),
    }),
    [locale],
  );
}
