import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

/** iOS: chevron + "Back". Android: arrow only. */
export function BackButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      hitSlop={8}
      style={[styles.button, { minWidth: tokens.minTouchTarget, minHeight: tokens.minTouchTarget }]}
    >
      <Icon name={tokens.header.backIcon} size={24} color={tokens.isIos ? 'primary' : 'text'} />
      {tokens.header.showBackLabel ? (
        <AppText variant="bodyStrong" color="primary">
          {t('common.back')}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
