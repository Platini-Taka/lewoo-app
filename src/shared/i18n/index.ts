import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import fr from './fr.json';

export const supportedLanguages = ['fr', 'en'] as const;
export type Language = (typeof supportedLanguages)[number];
export const defaultLanguage: Language = 'fr';

/** Compile-time check: en.json must contain every key of fr.json. */
const enTranslation: typeof fr = en;

export const resources = {
  fr: { translation: fr },
  en: { translation: enTranslation },
} as const;

function isSupported(code: string | null | undefined): code is Language {
  return supportedLanguages.some((language) => language === code);
}

/** First phone language we support, otherwise French. */
export function detectLanguage(): Language {
  const match = getLocales().find((locale) => isSupported(locale.languageCode));
  return isSupported(match?.languageCode) ? match.languageCode : defaultLanguage;
}

// Synchronous init: resources are bundled, so the first render is already translated.
const i18n = createInstance();
void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: defaultLanguage,
  supportedLngs: supportedLanguages,
  interpolation: { escapeValue: false },
  returnNull: false,
});

// Developer menu and component catalog texts: development builds only. With __DEV__ false,
// Metro removes this branch before bundling, so these texts never ship to users.
if (__DEV__) {
  const devFr: typeof import('./dev.fr.json') = require('./dev.fr.json');
  const devEn: typeof devFr = require('./dev.en.json');
  i18n.addResourceBundle('fr', 'translation', devFr, true, true);
  i18n.addResourceBundle('en', 'translation', devEn, true, true);
}

export { i18n };

export { useErrorText } from './errors';
export { useListText, useTimeText } from './time';
