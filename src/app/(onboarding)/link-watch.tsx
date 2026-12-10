import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 4.3.
export default function LinkWatchScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.linkWatch')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
