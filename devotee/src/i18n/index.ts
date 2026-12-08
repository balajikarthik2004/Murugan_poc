import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Language } from '@shared/index';
import { en } from './en';
import { ta } from './ta';
import { hi } from './hi';
import { landingEn, landingHi, landingTa } from './landing';
import { marriageEn, marriageHi, marriageTa } from './marriage';
import { offeringEn, offeringHi, offeringTa } from './offering';
import { hubEn, hubHi, hubTa } from './hub';

/** Switcher order; the first entry is also what a first-time visitor sees. */
export const LANGUAGES: Array<{ code: Language; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];

const STORAGE_KEY = 'amt.language';

export function storedLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ta' || saved === 'en' || saved === 'hi') return saved;
  } catch {
    // localStorage can be unavailable in private browsing — fall through.
  }
  // English on a first visit: it is the language the widest share of visitors
  // — including Bangalore weekenders — can read. Tamil is one tap away in the
  // switcher and the choice is remembered from then on.
  return 'en';
}

export function persistLanguage(lang: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Not fatal — the choice simply will not survive a reload.
  }
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { ...en, landing: landingEn, marriage: marriageEn, offering: offeringEn, hub: hubEn } },
    ta: { translation: { ...ta, landing: landingTa, marriage: marriageTa, offering: offeringTa, hub: hubTa } },
    hi: { translation: { ...hi, landing: landingHi, marriage: marriageHi, offering: offeringHi, hub: hubHi } },
  },
  lng: storedLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

/**
 * BCP-47 locale for `Intl` date, time and number formatting, kept in step with
 * the active language.
 *
 * This is a live module binding rather than a hook because dates are rendered
 * deep inside nested sub-components; importing `dateLocale` costs one line,
 * and every consumer re-renders on `languageChanged` anyway because the tree
 * is subscribed through `useTranslation`.
 */
const LOCALE_FOR: Record<string, string> = { ta: 'ta-IN', hi: 'hi-IN', en: 'en-IN' };

export let dateLocale: string = LOCALE_FOR[storedLanguage()] ?? 'en-IN';

i18n.on('languageChanged', (lng) => {
  dateLocale = LOCALE_FOR[lng] ?? 'en-IN';
});

export default i18n;
