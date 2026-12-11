import { Redirect, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthComponentsGallery } from '@/features/health';

// Development-only screen, opened from the developer menu ("Composants santé").
// In a production build __DEV__ is false: the route redirects home and the gallery is not shown.
function HealthComponentsScreen() {
  const { t } = useTranslation();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('healthGallery.title') }} />
      <HealthComponentsGallery />
    </>
  );
}

function HealthComponentsUnavailable() {
  return <Redirect href="/" />;
}

export default __DEV__ ? HealthComponentsScreen : HealthComponentsUnavailable;
