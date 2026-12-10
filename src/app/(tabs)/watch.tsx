import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 3.5.
export default function WatchScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.watch')} />;
}
