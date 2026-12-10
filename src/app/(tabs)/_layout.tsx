import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { useUnreadAlertCount } from '@/features/alerts';
import { AppTabBar, type AppTabItem } from '@/shared/navigation/AppTabBar';
import type { IconName } from '@/shared/ui';

const TABS = [
  { name: 'map', icon: 'location-outline' },
  { name: 'alerts', icon: 'notifications-outline' },
  { name: 'messages', icon: 'chatbubble-outline' },
  { name: 'family', icon: 'people-outline' },
  { name: 'watch', icon: 'watch-outline' },
] as const satisfies readonly { name: string; icon: IconName }[];

export default function TabsLayout() {
  const { t } = useTranslation();
  const unreadAlerts = useUnreadAlertCount();

  const items: AppTabItem[] = TABS.map((tab) => ({
    name: tab.name,
    icon: tab.icon,
    label: t(`tabs.${tab.name}`),
    badge: tab.name === 'alerts' && unreadAlerts > 0,
    badgeLabel: t('tabs.unreadAlerts'),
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
