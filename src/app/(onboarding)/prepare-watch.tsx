import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 4.3.
export default function PrepareWatchScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.prepareWatch')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
