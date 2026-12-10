import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui/AppText';

import { metersToPixels, panCenter, project, type ScreenPoint } from './projection';
import type { AppMapProps, CircleTone, MapCircle, MapMarker, MarkerTone } from './types';

/**
 * Drawn stand-in for a real map: stylised streets (fixed decor), then circles,
 * route and markers projected from their real coordinates.
 * Built with Views only (react-native-svg is not a dependency).
 */

// Decor in a 390 × 760 reference frame, scaled to the view (from the mockups).
const REF_W = 390;
const REF_H = 760;
const STREETS = [
  { x1: -20, y1: 250, x2: 420, y2: 180, w: 22 },
  { x1: 190, y1: -20, x2: 230, y2: 780, w: 26 },
  { x1: -20, y1: 470, x2: 420, y2: 485, w: 18 },
  { x1: 60, y1: -20, x2: 110, y2: 780, w: 10 },
  { x1: 330, y1: -20, x2: 300, y2: 780, w: 10 },
  { x1: -20, y1: 620, x2: 420, y2: 640, w: 12 },
] as const;
const BLOCKS = [
  { x: 20, y: 300, w: 130, h: 110, color: colors.mapPark },
  { x: 250, y: 120, w: 110, h: 80, color: colors.mapBlock },
] as const;

const MARKER_SIZE = 48;
const POINTER = 9;

const circleColors: Record<CircleTone, { fill: string; stroke: string; dashed: boolean }> = {
  safe: { fill: colors.mapSafeFill, stroke: colors.safe, dashed: true },
  zone: { fill: colors.mapZoneFill, stroke: colors.primary, dashed: true },
  warning: { fill: colors.mapWarningFill, stroke: colors.warning, dashed: true },
  accuracy: { fill: colors.mapAccuracyFill, stroke: colors.transparent, dashed: false },
};

const markerColors: Record<MarkerTone, string> = {
  primary: colors.primary,
  offline: colors.markerOffline,
  sos: colors.sos,
};

/** A straight segment drawn as a rotated View. */
function Segment({ from, to, width, color }: { from: ScreenPoint; to: ScreenPoint; width: number; color: string }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: (from.x + to.x) / 2 - length / 2,
        top: (from.y + to.y) / 2 - width / 2,
        width: length,
        height: width,
        borderRadius: width / 2,
        backgroundColor: color,
        transform: [{ rotate: `${angle}rad` }],
      }}
    />
  );
}

function CircleShape({ circle, point, radiusPx }: { circle: MapCircle; point: ScreenPoint; radiusPx: number }) {
  const tone = circleColors[circle.tone ?? 'safe'];
  return (
    <>
      <View
        accessible={Boolean(circle.accessibilityLabel)}
        accessibilityLabel={circle.accessibilityLabel}
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: point.x - radiusPx,
          top: point.y - radiusPx,
          width: radiusPx * 2,
          height: radiusPx * 2,
          borderRadius: radiusPx,
          backgroundColor: tone.fill,
          borderWidth: tone.dashed ? 2 : 0,
          borderColor: tone.stroke,
          borderStyle: tone.dashed ? 'dashed' : 'solid',
        }}
      />
      {circle.label ? (
        <View
          pointerEvents="none"
          style={[styles.circleLabel, { left: point.x - 80, top: point.y + radiusPx * 0.55 }]}
        >
          <View style={styles.circleLabelPill}>
            <AppText variant="caption" color="safeText" numberOfLines={1}>
              {circle.label}
            </AppText>
          </View>
        </View>
      ) : null}
    </>
  );
}

function MarkerPin({ marker, point }: { marker: MapMarker; point: ScreenPoint }) {
  const background = markerColors[marker.tone ?? 'primary'];
  return (
    <Pressable
      onPress={marker.onPress}
      disabled={!marker.onPress}
      accessibilityRole={marker.onPress ? 'button' : 'image'}
      accessibilityLabel={marker.accessibilityLabel}
      hitSlop={spacing.sm}
      style={[styles.marker, { left: point.x - MARKER_SIZE / 2, top: point.y - MARKER_SIZE - POINTER + 4 }]}
    >
      <View style={[styles.markerBody, { backgroundColor: background }]}>
        <AppText variant="headline" color="onPrimary">
          {marker.initial ?? ''}
        </AppText>
      </View>
      <View style={styles.markerPointer} />
    </Pressable>
  );
}

export function AppMapPlaceholder({
  center,
  zoom,
  markers = [],
  circles = [],
  route,
  onRegionChange,
  style,
  accessibilityLabel,
}: AppMapProps) {
  const { t } = useTranslation();
  const [size, setSize] = useState({ width: 0, height: 0 });
  // The drawn streets are pinned to the first centre, so they slide when the map is dragged.
  const [decorAnchor] = useState(center);
  const dragStart = useRef({ center, x: 0, y: 0 });

  // Plain responder props (not PanResponder): the handlers only run on touch events.
  const dragHandlers = onRegionChange
    ? {
        onStartShouldSetResponder: () => true,
        onMoveShouldSetResponder: () => true,
        onResponderTerminationRequest: () => false,
        onResponderGrant: (event: GestureResponderEvent) => {
          dragStart.current = { center, x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
        },
        onResponderMove: (event: GestureResponderEvent) => {
          const start = dragStart.current;
          const dx = event.nativeEvent.pageX - start.x;
          const dy = event.nativeEvent.pageY - start.y;
          onRegionChange({ center: panCenter(start.center, dx, dy, zoom), zoom });
        },
      }
    : null;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const { width, height } = size;
  const sx = width / REF_W;
  const sy = height / REF_H;
  const toScreen = (coordinate: MapMarker['coordinate']) => project(coordinate, center, zoom, width, height);
  const anchor = width > 0 ? toScreen(decorAnchor) : { x: 0, y: 0 };
  const ox = anchor.x - width / 2;
  const oy = anchor.y - height / 2;

  return (
    <View
      style={[styles.container, style]}
      onLayout={onLayout}
      accessibilityLabel={accessibilityLabel ?? t('map.label')}
      {...dragHandlers}
    >
      {width > 0 ? (
        <>
          {BLOCKS.map((block) => (
            <View
              key={`${block.x}-${block.y}`}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: block.x * sx + ox,
                top: block.y * sy + oy,
                width: block.w * sx,
                height: block.h * sy,
                borderRadius: radius.md,
                backgroundColor: block.color,
              }}
            />
          ))}
          {STREETS.map((street) => (
            <Segment
              key={`${street.x1}-${street.y1}`}
              from={{ x: street.x1 * sx + ox, y: street.y1 * sy + oy }}
              to={{ x: street.x2 * sx + ox, y: street.y2 * sy + oy }}
              width={street.w}
              color={colors.mapStreet}
            />
          ))}
          {circles.map((circle) => (
            <CircleShape
              key={circle.id}
              circle={circle}
              point={toScreen(circle.center)}
              radiusPx={metersToPixels(circle.radiusMeters, center.latitude, zoom)}
            />
          ))}
          {route
            ? route.coordinates.slice(1).map((coordinate, index) => (
                <Segment
                  key={`${route.id}-${index}`}
                  from={toScreen(route.coordinates[index])}
                  to={toScreen(coordinate)}
                  width={4}
                  color={colors.primary}
                />
              ))
            : null}
          {markers.map((marker) => (
            <MarkerPin key={marker.id} marker={marker} point={toScreen(marker.coordinate)} />
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.mapGround,
  },
  circleLabel: {
    position: 'absolute',
    width: 160,
    alignItems: 'center',
  },
  circleLabelPill: {
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: 10,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  marker: {
    position: 'absolute',
    width: MARKER_SIZE,
    alignItems: 'center',
  },
  markerBody: {
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderRadius: MARKER_SIZE / 2,
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  markerPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: POINTER,
    borderLeftColor: colors.transparent,
    borderRightColor: colors.transparent,
    borderTopColor: colors.surface,
  },
});
