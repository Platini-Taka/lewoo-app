import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 3.2.
export default function AlertsScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.alerts')} />;
}
