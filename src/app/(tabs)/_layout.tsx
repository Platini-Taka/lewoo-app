import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { AppTabBar, type AppTabItem } from '@/shared/navigation/AppTabBar';
import type { IconName } from '@/shared/ui';

/** Health first (home after sign-in). Unread alerts show on the bell of Health and Position. */
const TABS = [
  { name: 'health', icon: 'fitness-outline' },
  { name: 'position', icon: 'location-outline' },
  { name: 'contacts', icon: 'people-outline' },
  { name: 'messages', icon: 'chatbubble-outline' },
  { name: 'watch', icon: 'watch-outline' },
] as const satisfies readonly { name: string; icon: IconName }[];

export default function TabsLayout() {
  const { t } = useTranslation();

  const items: AppTabItem[] = TABS.map((tab) => ({
    name: tab.name,
    icon: tab.icon,
    label: t(`tabs.${tab.name}`),
  }));

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <AppTabBar {...props} items={items} />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(`tabs.${tab.name}`) }} />
      ))}
    </Tabs>
  );
}
