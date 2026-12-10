import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// "Coming soon" until step 6.
export default function SettingsScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.settings')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/map'))} />;
}
