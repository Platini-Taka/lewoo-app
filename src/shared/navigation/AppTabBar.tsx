import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fontFamily, spacing, usePlatformTokens } from '@/shared/theme';
import { AppText } from '@/shared/ui/AppText';
import { Icon, type IconName } from '@/shared/ui/Icon';

export interface AppTabItem {
  /** Route name, e.g. "map". */
  name: string;
  label: string;
  icon: IconName;
  /** Red dot (unread alerts). */
  badge?: boolean;
  /** Read after the label when the dot is shown, e.g. "new alerts". */
  badgeLabel?: string;
}

export interface AppTabBarProps extends BottomTabBarProps {
  items: readonly AppTabItem[];
}

/**
 * Bottom tab bar drawn from the theme.
 * iOS: white bar, thin top border, active tab in indigo.
 * Android: Material navigation bar, pill behind the active icon, 12 px labels.
 */
export function AppTabBar({ state, emitter, navigateToTab, insets, items }: AppTabBarProps) {
  const { tabBar } = usePlatformTokens();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: tabBar.background,
          borderTopWidth: tabBar.borderTopWidth,
          borderTopColor: tabBar.borderColor,
          paddingTop: tabBar.paddingTop,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const item = items.find((candidate) => candidate.name === route.name);
        if (!item) return null;
        const focused = index === state.index;
        const color = focused ? tabBar.activeColor : tabBar.inactiveColor;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        const onLongPress = () => emitter.emit({ type: 'tabLongPress', target: route.key });

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.badge && item.badgeLabel ? `${item.label}, ${item.badgeLabel}` : item.label}
            style={styles.item}
          >
            <View
              style={[
                styles.pill,
                {
                  width: tabBar.pillWidth,
                  backgroundColor: focused && tabBar.activePill ? tabBar.pillColor : colors.transparent,
                },
              ]}
            >
              <Icon name={item.icon} size={24} color={focused ? activeColorName(tabBar.activePill) : 'textSecondary'} />
              {item.badge ? <View style={[styles.dot, { borderColor: tabBar.background }]} /> : null}
            </View>
            <AppText
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color,
                  fontSize: tabBar.labelSize,
                  fontFamily: focused ? fontFamily.bold : fontFamily.semiBold,
                },
              ]}
              maxFontSizeMultiplier={1.3}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Theme colour names matching tabBar.activeColor. */
function activeColorName(androidStyle: boolean) {
  return androidStyle ? ('androidOnActivePill' as const) : ('primary' as const);
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xs,
  },
  item: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    gap: spacing.xs,
  },
  pill: {
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 3,
    right: '50%',
    marginRight: -14,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    backgroundColor: colors.sos,
  },
  label: {
    lineHeight: 15,
  },
});
