import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { isAppError } from '@/shared/lib/errors';

import fr from './fr.json';

type ValidationKey = keyof typeof fr.validation;
const VALIDATION_PREFIX = 'validation.';

function isValidationKey(key: string): key is ValidationKey {
  return Object.prototype.hasOwnProperty.call(fr.validation, key);
}

/**
 * Translators for form errors:
 * - `fieldError`: Zod messages are keys ("validation.required"), shown under the field;
 * - `serverError`: an AppError code becomes a sentence ("errors.invalid_code").
 */
export function useErrorText() {
  const { t } = useTranslation();

  const fieldError = useCallback(
    (message: string | undefined): string | undefined => {
      if (!message) return undefined;
      const key = message.startsWith(VALIDATION_PREFIX) ? message.slice(VALIDATION_PREFIX.length) : message;
      return isValidationKey(key) ? t(`validation.${key}`) : t('validation.invalid');
    },
    [t],
  );

  const serverError = useCallback(
    (error: unknown): string | undefined => {
      if (error == null) return undefined;
      return isAppError(error) ? t(`errors.${error.code}`) : t('errors.unknown');
    },
    [t],
  );

  return { fieldError, serverError };
}
