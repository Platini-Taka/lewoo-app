import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// "Coming soon" until step 6.
export default function InviteScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.invite')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/family'))} />;
}
