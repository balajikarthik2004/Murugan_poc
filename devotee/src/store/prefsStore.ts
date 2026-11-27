import { create } from 'zustand';
import type { Language } from '@shared/index';
import i18n, { persistLanguage, storedLanguage } from '@/i18n';

interface PrefsState {
  language: Language;
  highContrast: boolean;
  largeText: boolean;
  notifyFestivals: boolean;
  notifyCrowd: boolean;
  notifyDarshan: boolean;
  notifyGeneral: boolean;
  setLanguage: (lang: Language) => void;
  toggleContrast: () => void;
  toggleLargeText: () => void;
  toggleNotify: (key: NotifyKey) => void;
}

type NotifyKey = 'notifyFestivals' | 'notifyCrowd' | 'notifyDarshan' | 'notifyGeneral';

const CONTRAST_KEY = 'amt.contrast';
const TEXT_KEY = 'amt.text';

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // Preference simply will not persist.
  }
}

/** Reflects accessibility preferences onto the document element. */
function applyDocumentPrefs(highContrast: boolean, largeText: boolean): void {
  const root = document.documentElement;
  if (highContrast) root.setAttribute('data-contrast', 'high');
  else root.removeAttribute('data-contrast');
  if (largeText) root.setAttribute('data-text', 'large');
  else root.removeAttribute('data-text');
}

const initialContrast = readFlag(CONTRAST_KEY);
const initialLargeText = readFlag(TEXT_KEY);
const initialLanguage = storedLanguage();

applyDocumentPrefs(initialContrast, initialLargeText);
document.documentElement.lang = initialLanguage;

export const usePrefsStore = create<PrefsState>((set, get) => ({
  language: initialLanguage,
  highContrast: initialContrast,
  largeText: initialLargeText,
  notifyFestivals: true,
  notifyCrowd: true,
  notifyDarshan: true,
  notifyGeneral: false,

  setLanguage: (lang) => {
    void i18n.changeLanguage(lang);
    persistLanguage(lang);
    document.documentElement.lang = lang;
    set({ language: lang });
  },

  toggleContrast: () => {
    const next = !get().highContrast;
    writeFlag(CONTRAST_KEY, next);
    applyDocumentPrefs(next, get().largeText);
    set({ highContrast: next });
  },

  toggleLargeText: () => {
    const next = !get().largeText;
    writeFlag(TEXT_KEY, next);
    applyDocumentPrefs(get().highContrast, next);
    set({ largeText: next });
  },

  toggleNotify: (key) => set((state) => ({ [key]: !state[key] }) as Pick<PrefsState, NotifyKey>),
}));
