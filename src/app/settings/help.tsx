import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// "Coming soon" until a later step.
export default function HelpScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.help')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/map'))} />;
}
