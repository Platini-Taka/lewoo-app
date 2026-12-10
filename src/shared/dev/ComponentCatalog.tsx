import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { CAMEROON_DIAL_CODE, isCompleteCameroonNumber } from '@/shared/lib/phone';
import { AppMap, type Coordinate } from '@/shared/map';
import { spacing, usePlatformTokens } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  ListRow,
  SegmentedControl,
  Toggle,
} from '@/shared/ui';

/**
 * Development showcase of every shared component, rendered with the platform
 * given by the surrounding PlatformProvider. Not a product screen: no data, no domain.
 */

// Generic point in Bonapriso, Douala (illustration only).
const DEMO_CENTER: Coordinate = { latitude: 4.0335, longitude: 9.6905 };

type Frequency = '1m' | '10m' | '1h';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="overline" color="textSecondary" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

export function ComponentCatalog() {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const [child, setChild] = useState<'nathan' | 'grace'>('nathan');
  const [classMode, setClassMode] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>('10m');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('6');

  return (
    <View style={[styles.column, { backgroundColor: tokens.background }]}>
      <Section title={t('catalog.buttons')}>
        <Button label={t('catalog.primary')} icon="call-outline" />
        <Button label={t('catalog.secondary')} variant="secondary" icon="chatbubble-outline" />
        <Button label={t('catalog.danger')} variant="danger" icon="power-outline" />
        <Button label={t('catalog.disabled')} disabled />
      </Section>

      <Section title={t('catalog.badges')}>
        <View style={styles.wrap}>
          <Badge label={t('catalog.badgeSafe')} tone="safe" icon="shield-checkmark-outline" />
          <Badge label={t('catalog.badgeWarning')} tone="warning" icon="battery-dead-outline" />
          <Badge label={t('catalog.badgeDanger')} tone="sos" icon="alert-circle-outline" />
          <Badge label={t('catalog.badgeInfo')} tone="info" icon="school-outline" />
          <Badge label={t('catalog.badgeNeutral')} tone="neutral" icon="cloud-offline-outline" />
        </View>
      </Section>

      <Section title={t('catalog.chips')}>
        <View style={styles.wrap}>
          <Chip
            label={t('catalog.chipChild1')}
            selected={child === 'nathan'}
            onPress={() => setChild('nathan')}
            leading={
              <Avatar name={t('catalog.chipChild1')} size={28} tone={child === 'nathan' ? 'inverse' : 'primary'} decorative />
            }
          />
          <Chip
            label={t('catalog.chipChild2')}
            selected={child === 'grace'}
            onPress={() => setChild('grace')}
            leading={
              <Avatar name={t('catalog.chipChild2')} size={28} tone={child === 'grace' ? 'inverse' : 'peach'} decorative />
            }
          />
          <Chip label={t('catalog.chipAdd')} icon="add" accessibilityLabel={t('catalog.chipAddLabel')} />
        </View>
      </Section>

      <Section title={t('catalog.toggles')}>
        <Card padding="none" style={styles.listCard}>
          <ListRow
            title={t('catalog.classMode')}
            subtitle={t('catalog.classModeDetail')}
            trailing={<Toggle value={classMode} onValueChange={setClassMode} accessibilityLabel={t('catalog.classMode')} />}
            divider
          />
          <ListRow
            title={t('catalog.nightMode')}
            subtitle={t('catalog.nightModeDetail')}
            trailing={<Toggle value={nightMode} onValueChange={setNightMode} accessibilityLabel={t('catalog.nightMode')} />}
            divider
          />
          <ListRow title={t('catalog.history')} subtitle={t('catalog.historyDetail')} onPress={() => undefined} />
        </Card>
      </Section>

      <Section title={t('catalog.segmented')}>
        <SegmentedControl<Frequency>
          accessibilityLabel={t('catalog.frequency')}
          value={frequency}
          onChange={setFrequency}
          options={[
            { value: '1m', label: t('catalog.freq1m') },
            { value: '10m', label: t('catalog.freq10m') },
            { value: '1h', label: t('catalog.freq1h') },
          ]}
        />
      </Section>

      <Section title={t('catalog.fields')}>
        <Field
          label={t('catalog.fieldName')}
          placeholder={t('catalog.fieldNamePlaceholder')}
          value={name}
          onChangeText={setName}
          autoComplete="name"
        />
        <Field
          label={t('catalog.fieldPhone')}
          prefix={CAMEROON_DIAL_CODE}
          placeholder={t('catalog.fieldPhonePlaceholder')}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          helper={t('catalog.fieldPhoneHelp')}
          error={!isCompleteCameroonNumber(phone) ? t('catalog.fieldPhoneError') : undefined}
        />
      </Section>

      <Section title={t('catalog.avatars')}>
        <View style={styles.wrap}>
          <Avatar name={t('catalog.chipChild1')} tone="primary" />
          <Avatar name={t('catalog.chipChild2')} tone="peach" />
          <Avatar name={t('catalog.avatarAdult')} tone="neutral" size={48} />
        </View>
      </Section>

      <Section title={t('catalog.card')}>
        <Card>
          <View style={styles.cardHeader}>
            <View style={styles.flex}>
              <AppText variant="headline">{t('catalog.cardTitle')}</AppText>
              <AppText variant="body" color="textSecondary">
                {t('catalog.cardBody')}
              </AppText>
            </View>
            <Badge label={t('catalog.badgeSafe')} tone="safe" />
          </View>
        </Card>
      </Section>

      <Section title={t('catalog.map')}>
        <View style={styles.map}>
          <AppMap
            center={DEMO_CENTER}
            zoom={16}
            circles={[
              {
                id: 'school',
                center: DEMO_CENTER,
                radiusMeters: 300,
                tone: 'safe',
                label: t('catalog.mapZone'),
                accessibilityLabel: t('map.zone', { name: t('catalog.mapZone'), radius: 300 }),
              },
              { id: 'accuracy', center: DEMO_CENTER, radiusMeters: 40, tone: 'accuracy' },
            ]}
            markers={[
              {
                id: 'nathan',
                coordinate: DEMO_CENTER,
                initial: 'N',
                accessibilityLabel: t('map.marker', { name: t('catalog.chipChild1') }),
              },
            ]}
          />
        </View>
      </Section>

      <Section title={t('catalog.states')}>
        <Card>
          <EmptyState title={t('catalog.emptyTitle')} message={t('catalog.emptyMessage')} icon="chatbubbles-outline" />
        </Card>
        <Card>
          <ErrorState onRetry={() => undefined} />
        </Card>
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    gap: spacing.xxl,
    padding: spacing.lg,
  },
  section: {
    gap: spacing.md,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  listCard: {
    paddingHorizontal: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  map: {
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
  },
});
