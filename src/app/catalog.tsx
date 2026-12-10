import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ComponentCatalog } from '@/shared/dev/ComponentCatalog';
import { PlatformProvider, spacing, usePlatformTokens, type AppPlatform } from '@/shared/theme';
import { AppText, Card, ListRow, Toggle } from '@/shared/ui';

// Development-only screen: every shared component, optionally iOS and Android side by side.
// In a production build __DEV__ is false: the route redirects home and the catalog code is dropped.
const COLUMN_WIDTH = 360;
const PLATFORMS: AppPlatform[] = ['ios', 'android'];

function CatalogScreen() {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const [sideBySide, setSideBySide] = useState(false);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <AppText
            variant={tokens.header.titleVariant}
            accessibilityRole="header"
            onLongPress={__DEV__ ? () => router.push('/dev') : undefined}
            accessibilityHint={__DEV__ ? t('dev.openHint') : undefined}
          >
            {t('catalog.title')}
          </AppText>
          <Card padding="none" style={styles.toggleCard}>
            <ListRow
              title={t('catalog.sideBySide')}
              subtitle={sideBySide ? t('catalog.sideBySideHint') : `${t('catalog.device')} · ${t(`catalog.${tokens.platform}`)}`}
              trailing={<Toggle value={sideBySide} onValueChange={setSideBySide} accessibilityLabel={t('catalog.sideBySide')} />}
            />
          </Card>
        </View>

        {sideBySide ? (
          <ScrollView horizontal contentContainerStyle={styles.columns}>
            {PLATFORMS.map((platform) => (
              <PlatformProvider key={platform} platform={platform}>
                <View style={styles.column}>
                  <AppText variant="subtitle" align="center" accessibilityRole="header">
                    {t(`catalog.${platform}`)}
                  </AppText>
                  <ComponentCatalog />
                </View>
              </PlatformProvider>
            ))}
          </ScrollView>
        ) : (
          <ComponentCatalog />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function CatalogUnavailable() {
  return <Redirect href="/" />;
}

export default __DEV__ ? CatalogScreen : CatalogUnavailable;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: spacing.xxxl },
  header: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  toggleCard: { paddingHorizontal: spacing.lg },
  columns: { gap: spacing.lg, paddingHorizontal: spacing.sm },
  column: { width: COLUMN_WIDTH, paddingTop: spacing.lg },
});
