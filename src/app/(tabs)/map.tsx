import { useTranslation } from 'react-i18next';

import { DevMenuTrigger } from '@/shared/dev/DevMenuTrigger';
import { ComingSoon } from '@/shared/ui';

// Placeholder until step 3.1. Long press opens the developer menu (development builds only).
export default function MapScreen() {
  const { t } = useTranslation();
  return (
    <DevMenuTrigger>
      <ComingSoon title={t('tabs.map')} />
    </DevMenuTrigger>
  );
}
