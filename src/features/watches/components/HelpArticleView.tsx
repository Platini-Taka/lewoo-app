import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { AppText, Card, EmptyState, FormScreen, ScreenHeading, TextLink } from '@/shared/ui';

import type { HelpArticleTopic } from './HelpView';

export interface HelpArticleViewProps {
  topic: string | undefined;
  onBack: () => void;
  onContactSupport: () => void;
}

function isTopic(value: string | undefined): value is HelpArticleTopic {
  return value === 'inaccurate' || value === 'noRing';
}

/** Short answer page for a help shortcut. */
export function HelpArticleView({ topic, onBack, onContactSupport }: HelpArticleViewProps) {
  const { t } = useTranslation();
  if (!isTopic(topic)) {
    return (
      <FormScreen onBack={onBack}>
        <EmptyState title={t('help.unknownArticle')} icon="help-circle-outline" />
      </FormScreen>
    );
  }
  const article =
    topic === 'inaccurate'
      ? {
          title: t('help.articles.inaccurate.title'),
          intro: t('help.articles.inaccurate.intro'),
          steps: [t('help.articles.inaccurate.step1'), t('help.articles.inaccurate.step2'), t('help.articles.inaccurate.step3')],
        }
      : {
          title: t('help.articles.noRing.title'),
          intro: t('help.articles.noRing.intro'),
          steps: [t('help.articles.noRing.step1'), t('help.articles.noRing.step2'), t('help.articles.noRing.step3')],
        };

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={article.title} subtitle={article.intro} />
      <Card padding="none">
        {article.steps.map((step, index) => (
          <View key={step} style={[styles.step, index < article.steps.length - 1 ? styles.divider : null]}>
            <View style={styles.number}>
              <AppText variant="label" color="primaryDark">
                {String(index + 1)}
              </AppText>
            </View>
            <AppText variant="body" color="text" style={styles.flex}>
              {step}
            </AppText>
          </View>
        ))}
      </Card>
      <TextLink label={t('help.stillStuck')} onPress={onContactSupport} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  number: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  flex: { flex: 1 },
});
