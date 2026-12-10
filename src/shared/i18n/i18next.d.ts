import 'i18next';

import type fr from './fr.json';

// Typed translation keys: t('catalog.title') is checked at compile time.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof fr };
  }
}
