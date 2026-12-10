import { router, useLocalSearchParams } from 'expo-router';

import { NewContactForm } from '@/features/contacts';
import { useSelectedWatch } from '@/features/watches';

export default function NewContactScreen() {
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { watch } = useSelectedWatch();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/contacts'));

  return <NewContactForm watchId={params.watchId ?? watch?.id} onBack={back} onSaved={back} />;
}
