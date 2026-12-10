import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 3.4.
export default function FamilyScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.family')} />;
}
