import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/shared/ui';

// Placeholder until step 3.3.
export default function MessagesScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.messages')} />;
}
