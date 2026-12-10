import { router, useLocalSearchParams } from 'expo-router';

import { SosAlertView } from '@/features/alerts';
import { useSelectWatch } from '@/features/watches';

/** Full-screen SOS. Deep link (future push notifications): lewoo://sos/<alertId>. */
export default function SosScreen() {
  const { alertId } = useLocalSearchParams<{ alertId: string }>();
  const selectWatch = useSelectWatch();

  const close = () => (router.canGoBack() ? router.back() : router.replace('/position'));

  return (
    <SosAlertView
      alertId={alertId}
      onClose={close}
      onCallChild={(watchId) => router.push({ pathname: '/call', params: { watchId } })}
      onShowOnMap={(watchId) => {
        selectWatch(watchId);
        router.dismissTo('/position');
      }}
    />
  );
}
