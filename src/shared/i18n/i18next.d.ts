import 'i18next';

import type devFr from './dev.fr.json';
import type fr from './fr.json';

// Typed translation keys: t('catalog.title') is checked at compile time.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    // Developer-menu texts (dev.*.json) are only loaded in development builds.
    resources: { translation: typeof fr & typeof devFr };
  }
}
