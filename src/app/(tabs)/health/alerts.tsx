import { router } from 'expo-router';

import { HealthAlertsView } from '@/features/health';
import { useSelectedWatch } from '@/features/watches';

export default function HealthAlertsScreen() {
  const { watch } = useSelectedWatch();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/health'));

  return <HealthAlertsView watchId={watch?.id} onBack={back} onSaved={back} />;
}
