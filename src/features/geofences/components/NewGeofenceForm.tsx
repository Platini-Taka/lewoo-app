import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useFormState, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MissingWatchState, useWatch as useWatchQuery } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { AppMap, DEFAULT_MAP_CENTER, type Coordinate } from '@/shared/map';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  FormError,
  FormScreen,
  FormSubmitArea,
  Icon,
  ListRow,
  LoadingState,
  ScreenHeading,
  Slider,
  StatusBanner,
  Toggle,
} from '@/shared/ui';

import { useCreateGeofence, useGeofences } from '../hooks';
import { GEOFENCE_RADIUS_STEP_M, MAX_GEOFENCE_RADIUS_M, defaultGeofenceRadius } from '../rules';
import { geofenceFormSchema } from '../schemas';
import type { GeofenceFormInput } from '../types';

const SUGGESTIONS = ['home', 'school', 'grandma'] as const;
const MAP_ZOOM = 15;

export interface NewGeofenceFormProps {
  watchId: string | undefined;
  /** Where the map opens: the child's last position if known. */
  initialCenter: Coordinate | undefined;
  onBack: () => void;
  onSaved: () => void;
}

/** New safe zone: the map moves under a fixed centre pin; radius from the watch minimum to 1 km. */
export function NewGeofenceForm({ watchId, ...props }: NewGeofenceFormProps) {
  const { t } = useTranslation();
  const watch = useWatchQuery(watchId);
  const zones = useGeofences(watchId);

  let body;
  if (!watchId) body = <MissingWatchState />;
  else if (watch.isPending || zones.isPending) body = <LoadingState />;
  else if (watch.isError || zones.isError)
    body = (
      <ErrorState
        onRetry={() => {
          void watch.refetch();
          void zones.refetch();
        }}
      />
    );
  else if (!watch.data) body = <EmptyState title={t('offline.noWatch')} icon="watch-outline" />;

  if (body || !watch.data || !zones.data) {
    return (
      <FormScreen onBack={props.onBack}>
        <ScreenHeading title={t('newGeofence.title')} />
        {body}
      </FormScreen>
    );
  }

  return (
    <GeofenceForm
      {...props}
      watchId={watch.data.id}
      childName={watch.data.childName}
      minRadiusM={watch.data.capabilities.minGeofenceRadiusM}
      maxZones={watch.data.capabilities.maxGeofences}
      zones={zones.data}
    />
  );
}

function GeofenceForm({
  watchId,
  childName,
  minRadiusM,
  maxZones,
  zones,
  initialCenter,
  onBack,
  onSaved,
}: Omit<NewGeofenceFormProps, 'watchId'> & {
  watchId: string;
  childName: string;
  minRadiusM: number;
  maxZones: number;
  zones: NonNullable<ReturnType<typeof useGeofences>['data']>;
}) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const create = useCreateGeofence();
  const [center, setCenter] = useState<Coordinate>(
    () =>
      initialCenter ??
      (zones[0] ? { latitude: zones[0].center.lat, longitude: zones[0].center.lng } : DEFAULT_MAP_CENTER),
  );
  const { control, handleSubmit, setValue } = useForm<GeofenceFormInput>({
    resolver: zodResolver(geofenceFormSchema),
    defaultValues: { name: '', radiusM: defaultGeofenceRadius(minRadiusM), alertOnEnter: true, alertOnExit: true },
    mode: 'onTouched',
  });
  const radiusM = useWatch({ control, name: 'radiusM' });
  const { errors } = useFormState({ control });
  const limitReached = zones.length >= maxZones;

  const submit = handleSubmit((values) =>
    create.mutate(
      {
        watchId,
        name: values.name.trim(),
        center: { lat: center.latitude, lng: center.longitude },
        radiusM: values.radiusM,
        alertOnEnter: values.alertOnEnter,
        alertOnExit: values.alertOnExit,
        schedule: null,
        enabled: true,
      },
      { onSuccess: onSaved },
    ),
  );

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('newGeofence.title')} />
      {limitReached ? (
        <StatusBanner tone="warning" message={t('newGeofence.limit', { name: childName, count: zones.length, max: maxZones })} />
      ) : null}

      <View style={styles.mapFrame}>
        <AppMap
          center={center}
          zoom={MAP_ZOOM}
          onRegionChange={(region) => setCenter(region.center)}
          accessibilityLabel={t('newGeofence.mapA11y')}
          circles={[
            ...zones.map((zone) => ({
              id: zone.id,
              center: { latitude: zone.center.lat, longitude: zone.center.lng },
              radiusMeters: zone.radiusM,
              tone: 'safe' as const,
              label: zone.name,
            })),
            { id: 'new', center, radiusMeters: radiusM, tone: 'accuracy' as const },
          ]}
        />
        <View pointerEvents="none" style={styles.pin}>
          <Icon name="location" size={40} color="primary" />
        </View>
        <View pointerEvents="none" style={[styles.hint, shadows.sm]}>
          <AppText variant="small" color="textStrong">
            {t('newGeofence.mapHint')}
          </AppText>
        </View>
      </View>

      <Controller
        control={control}
        name="radiusM"
        render={({ field }) => (
          <View style={styles.radius}>
            <View style={styles.radiusRow}>
              <AppText variant="label" color="textStrong">
                {t('newGeofence.radius')}
              </AppText>
              <AppText variant="bodyStrong" color="primary">
                {t('newGeofence.meters', { value: field.value })}
              </AppText>
            </View>
            <Slider
              value={field.value}
              min={minRadiusM}
              max={MAX_GEOFENCE_RADIUS_M}
              step={GEOFENCE_RADIUS_STEP_M}
              onChange={field.onChange}
              accessibilityLabel={t('newGeofence.radiusA11y')}
              valueText={t('newGeofence.meters', { value: field.value })}
            />
            <AppText variant="small" color="textSecondary">
              {t('newGeofence.radiusHelper', { min: minRadiusM })}
            </AppText>
          </View>
        )}
      />

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            label={t('newGeofence.name')}
            placeholder={t('newGeofence.namePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            maxLength={30}
            autoCapitalize="sentences"
            returnKeyType="done"
          />
        )}
      />
      <View style={styles.suggestions}>
        {SUGGESTIONS.map((key) => (
          <Chip
            key={key}
            label={t(`newGeofence.suggestions.${key}`)}
            onPress={() => setValue('name', t(`newGeofence.suggestions.${key}`), { shouldValidate: true })}
          />
        ))}
      </View>

      <Card padding="none" style={styles.toggles}>
        <Controller
          control={control}
          name="alertOnEnter"
          render={({ field }) => (
            <ListRow
              title={t('newGeofence.onEnter')}
              subtitle={t('newGeofence.onEnterHint', { name: childName })}
              showChevron={false}
              divider
              trailing={
                <Toggle value={field.value} onValueChange={field.onChange} accessibilityLabel={t('newGeofence.onEnter')} />
              }
            />
          )}
        />
        <Controller
          control={control}
          name="alertOnExit"
          render={({ field }) => (
            <ListRow
              title={t('newGeofence.onExit')}
              subtitle={t('newGeofence.onExitHint', { name: childName })}
              showChevron={false}
              trailing={
                <Toggle value={field.value} onValueChange={field.onChange} accessibilityLabel={t('newGeofence.onExit')} />
              }
            />
          )}
        />
      </Card>
      {errors.alertOnExit ? (
        <AppText variant="small" color="warning" accessibilityLiveRegion="polite">
          {fieldError(errors.alertOnExit.message)}
        </AppText>
      ) : null}

      <FormSubmitArea>
        <FormError message={serverError(create.error)} />
        <Button
          label={t('newGeofence.save')}
          onPress={() => void submit()}
          loading={create.isPending}
          disabled={limitReached}
          accessibilityHint={limitReached ? t('newGeofence.limit', { name: childName, count: zones.length, max: maxZones }) : undefined}
        />
      </FormSubmitArea>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  mapFrame: { height: 260, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.mapGround },
  // The pin tip marks the centre of the map.
  pin: { position: 'absolute', left: '50%', top: '50%', marginLeft: -20, marginTop: -38 },
  hint: {
    position: 'absolute',
    top: spacing.md,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  radius: { gap: spacing.xs },
  radiusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: -spacing.sm },
  toggles: { paddingHorizontal: spacing.lg },
});
