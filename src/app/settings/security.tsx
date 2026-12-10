import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// "Coming soon" until step 6, lot B.
export default function SecurityScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.security')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} />;
}
