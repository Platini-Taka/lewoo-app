import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// "Coming soon" screen (later step).
export default function LinkErrorScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.linkError')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
