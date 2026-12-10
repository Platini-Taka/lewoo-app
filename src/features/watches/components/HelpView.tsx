import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Card,
  EmptyState,
  Field,
  FormScreen,
  Icon,
  ListRow,
  ScreenHeading,
  StatusBanner,
  type IconName,
} from '@/shared/ui';

export type HelpArticleTopic = 'inaccurate' | 'noRing';

export interface HelpViewProps {
  onBack: () => void;
  onOfflineWatch: () => void;
  onLinkWatch: () => void;
  onArticle: (topic: HelpArticleTopic) => void;
}

const FAQ = ['battery', 'zones', 'sos', 'contacts', 'listening', 'sim'] as const;
type FaqKey = (typeof FAQ)[number];
type Channel = 'whatsapp' | 'chat' | 'callback';
const CHANNELS: readonly { key: Channel; icon: IconName }[] = [
  { key: 'whatsapp', icon: 'logo-whatsapp' },
  { key: 'chat', icon: 'chatbubbles-outline' },
  { key: 'callback', icon: 'call-outline' },
];

/** Lower case, accents removed: "École" matches "ecole". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase();
}

/** Help: shortcuts, searchable FAQ (local), and ways to reach support (simulated). */
export function HelpView({ onBack, onOfflineWatch, onLinkWatch, onArticle }: HelpViewProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<FaqKey | null>(null);
  const [contacted, setContacted] = useState<Channel | null>(null);

  const faq = (key: FaqKey) => {
    switch (key) {
      case 'battery':
        return { q: t('help.faq.battery.q'), a: t('help.faq.battery.a') };
      case 'zones':
        return { q: t('help.faq.zones.q'), a: t('help.faq.zones.a') };
      case 'sos':
        return { q: t('help.faq.sos.q'), a: t('help.faq.sos.a') };
      case 'contacts':
        return { q: t('help.faq.contacts.q'), a: t('help.faq.contacts.a') };
      case 'listening':
        return { q: t('help.faq.listening.q'), a: t('help.faq.listening.a') };
      case 'sim':
        return { q: t('help.faq.sim.q'), a: t('help.faq.sim.a') };
    }
  };
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const results = FAQ.filter((key) => {
    const { q, a } = faq(key);
    const haystack = normalize(`${q} ${a}`);
    return words.every((word) => haystack.includes(word));
  });

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('help.title')} />
      <Field
        label={t('help.search')}
        placeholder={t('help.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        trailing={<Icon name="search" size={20} color="textSecondary" />}
      />

      {words.length === 0 ? (
        <View style={styles.shortcuts}>
          <Shortcut icon="cloud-offline-outline" label={t('help.shortcuts.offline')} onPress={onOfflineWatch} />
          <Shortcut icon="qr-code-outline" label={t('help.shortcuts.link')} onPress={onLinkWatch} />
          <Shortcut icon="locate-outline" label={t('help.shortcuts.inaccurate')} onPress={() => onArticle('inaccurate')} />
          <Shortcut icon="volume-mute-outline" label={t('help.shortcuts.noRing')} onPress={() => onArticle('noRing')} />
        </View>
      ) : null}

      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('help.faqTitle')}
        </AppText>
        {results.length === 0 ? (
          <EmptyState title={t('help.noResult')} message={t('help.noResultHint')} icon="search-outline" />
        ) : (
          <Card padding="none">
            {results.map((key, index) => {
              const { q, a } = faq(key);
              const expanded = open === key;
              return (
                <View key={key} style={index < results.length - 1 ? styles.divider : null}>
                  <Pressable
                    onPress={() => setOpen(expanded ? null : key)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    style={styles.question}
                  >
                    <AppText variant="bodyStrong" color="text" style={styles.flex}>
                      {q}
                    </AppText>
                    <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color="textSecondary" />
                  </Pressable>
                  {expanded ? (
                    <AppText variant="body" color="textSecondary" style={styles.answer}>
                      {a}
                    </AppText>
                  ) : null}
                </View>
              );
            })}
          </Card>
        )}
      </View>

      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('help.contactTitle')}
        </AppText>
        {contacted ? <StatusBanner tone="safe" message={t(`help.contacted.${contacted}`)} /> : null}
        <Card padding="none">
          {CHANNELS.map((channel, index) => (
            <ListRow
              key={channel.key}
              title={t(`help.channels.${channel.key}.title`)}
              subtitle={t(`help.channels.${channel.key}.hint`)}
              leading={<Icon name={channel.icon} color="primary" />}
              onPress={() => setContacted(channel.key)}
              divider={index < CHANNELS.length - 1}
            />
          ))}
        </Card>
        <AppText variant="small" color="textSecondary">
          {t('help.simulated')}
        </AppText>
      </View>
    </FormScreen>
  );
}

function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.shortcut}>
      <View style={styles.shortcutIcon}>
        <Icon name={icon} color="primaryDark" />
      </View>
      <AppText variant="label" color="text">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.sm },
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  shortcut: {
    flexBasis: '48%',
    flexGrow: 1,
    gap: spacing.sm,
    padding: spacing.md,
    minHeight: 96,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  shortcutIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  question: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.lg, minHeight: 48 },
  answer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
