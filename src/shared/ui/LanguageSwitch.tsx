import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { supportedLanguages } from '@/shared/i18n';
import { colors, fontFamily, shadows, usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';

/** FR / EN switch: the whole app changes language at once. */
export function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  const { minTouchTarget } = usePlatformTokens();
  const current = i18n.resolvedLanguage ?? i18n.language;

  return (
    <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel={t('common.language')}>
      {supportedLanguages.map((language) => {
        const selected = language === current;
        return (
          <Pressable
            key={language}
            onPress={() => void i18n.changeLanguage(language)}
            accessibilityRole="radio"
            accessibilityLabel={t(`common.languages.${language}`)}
            accessibilityState={{ selected, checked: selected }}
            hitSlop={{ top: (minTouchTarget - 32) / 2 + 3, bottom: (minTouchTarget - 32) / 2 + 3 }}
            style={[styles.option, selected ? [styles.selected, shadows.sm] : null]}
          >
            <AppText
              variant="label"
              color={selected ? 'text' : 'textSecondary'}
              style={{ fontFamily: selected ? fontFamily.bold : fontFamily.semiBold }}
            >
              {language.toUpperCase()}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 3, borderRadius: 18, backgroundColor: colors.surfaceSunken },
  option: { height: 32, minWidth: 44, paddingHorizontal: 12, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.surface },
});
