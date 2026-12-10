import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 4.2.
export default function SignInScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('screens.signIn')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
