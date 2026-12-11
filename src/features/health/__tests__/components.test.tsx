import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { getMockDb, GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';
import { ChildSwitcher, type Watch } from '@/features/watches';

import { barTop, BarsChart, DayChart, smoothPath } from '../components/HealthCharts';
import { HealthComponentsGallery } from '../components/HealthComponentsGallery';
import { BigHeart, BigRing, ProgressRail, RangeGauge, RangeRail, railDotX } from '../components/HealthGraphics';
import { HealthTitleBar, SafetyLine } from '../components/HealthHeader';
import {
  AboutCard,
  DemoBadge,
  HealthBackground,
  HealthSheet,
  HealthText,
  Highlight,
  MedicalNote,
  StatsRow,
  StatusFace,
} from '../components/HealthUi';
import { MetricChips } from '../components/MetricChips';
import { MetricRow, UnmeasuredRow } from '../components/MetricRow';
import { PeriodSegment } from '../components/PeriodSegment';
import { healthRepository } from '../repository';
import type { HealthSnapshot } from '../types';

async function snapshotOf(watchId: string): Promise<HealthSnapshot> {
  setMockScenario('normal');
  const snapshot = await healthRepository.getSnapshot(watchId);
  if (!snapshot) throw new Error('no snapshot');
  return snapshot;
}

async function watchOf(watchId: string): Promise<Watch> {
  const watch = getMockDb().watches.find((item) => item.id === watchId);
  if (!watch) throw new Error('no watch');
  return watch;
}

describe('health components: basics', () => {
  it('DemoBadge, MedicalNote, HealthBackground and HealthSheet render their content', async () => {
    await renderWithProviders(
      <HealthBackground metric="heart">
        <DemoBadge />
        <HealthSheet>
          <HealthText size={15}>contenu</HealthText>
          <MedicalNote />
        </HealthSheet>
      </HealthBackground>,
    );
    expect(screen.getByText('Démo')).toBeTruthy();
    expect(screen.getByText('contenu')).toBeTruthy();
    expect(screen.getByText('Mesures indicatives, pas un avis médical.')).toBeTruthy();
  });

  it('StatusFace: a smiling face when usual, a straight mouth when to watch', async () => {
    await renderWithProviders(
      <>
        <StatusFace status="usual" accessibilityLabel="Habituel" />
        <StatusFace status="watch" accessibilityLabel="À surveiller" />
      </>,
    );
    expect(screen.getByTestId('status-face-usual')).toBeTruthy();
    expect(screen.getByTestId('status-face-watch')).toBeTruthy();
    expect(screen.getByLabelText('Habituel')).toBeTruthy();
    expect(screen.getByLabelText('À surveiller')).toBeTruthy();
  });

  it('Highlight, StatsRow and AboutCard', async () => {
    await renderWithProviders(
      <>
        <Highlight metric="oxygen" text="Les 10 mesures du jour sont dans sa plage habituelle." />
        <StatsRow
          items={[
            { value: '98 %', label: 'moyenne du jour' },
            { value: '97 %', label: 'le plus bas' },
            { value: '10', label: "mesures aujourd'hui" },
          ]}
        />
        <AboutCard text="Le mouvement et le froid peuvent fausser la mesure." />
      </>,
    );
    expect(screen.getByText('À retenir')).toBeTruthy();
    expect(screen.getByLabelText('98 % moyenne du jour')).toBeTruthy();
    expect(screen.getByText('À propos de cette mesure')).toBeTruthy();
  });

  it('PeriodSegment: Jour / Semaine / Mois / 6 mois', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<PeriodSegment value="day" onChange={onChange} accessibilityLabel="Période" />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Semaine' }));
    expect(onChange).toHaveBeenCalledWith('week');
    expect(screen.getByRole('radio', { name: '6 mois' })).toBeTruthy();
  });
});

describe('health components: drawings', () => {
  it('BigHeart and BigRing are labelled for screen readers', async () => {
    await renderWithProviders(
      <>
        <BigHeart value="88" unitLabel="BPM" accessibilityLabel="Rythme cardiaque : 88 BPM" />
        <BigRing metric="activity" progress={0.54} value="4 310" unitLabel="pas" accessibilityLabel="4 310 pas, 54 %" />
      </>,
    );
    expect(screen.getByLabelText('Rythme cardiaque : 88 BPM')).toBeTruthy();
    expect(screen.getByLabelText('4 310 pas, 54 %')).toBeTruthy();
  });

  it('RangeGauge shows its count', async () => {
    await renderWithProviders(
      <RangeGauge
        segments={[
          { key: 'sleep', status: 'watch' },
          { key: 'heart', status: 'unmeasured' },
        ]}
        label="1"
        accessibilityLabel="1 mesure à surveiller"
      />,
    );
    expect(screen.getByLabelText('1 mesure à surveiller')).toBeTruthy();
  });

  it('RangeRail puts the dot where the value is, kept inside the 76 px rail', async () => {
    expect(railDotX(0.5)).toBe(38);
    expect(railDotX(0.62)).toBeCloseTo(47.1, 1);
    expect(railDotX(0)).toBe(4);
    expect(railDotX(1)).toBe(72);
    await renderWithProviders(<RangeRail metric="oxygen" range={[0.5, 0.875]} value={0.75} accessibilityLabel="98 %" />);
    expect(screen.getByTestId('rail-dot').props.cx).toBe(57);
  });

  it('ProgressRail is a progress bar', async () => {
    await renderWithProviders(<ProgressRail metric="activity" progress={0.78} accessibilityLabel="78 % de l'objectif" />);
    expect(screen.getByRole('progressbar', { name: "78 % de l'objectif" }).props.accessibilityValue).toMatchObject({ now: 78 });
  });

  it('BarsChart: the axis starts at 6 h 30, not at 0', async () => {
    // With an axis from 0 the bars of 8 h 12 and 9 h 36 would look almost alike.
    const ceiling = 600;
    const short = barTop(492, 390, ceiling);
    const long = barTop(576, 390, ceiling);
    expect(barTop(390, 390, ceiling)).toBe(62);
    expect(short - long).toBeGreaterThan(15);
    await renderWithProviders(
      <BarsChart
        metric="sleep"
        width={350}
        axisStart={390}
        usualRange={[510, 570]}
        bars={[
          { label: 'L', value: 492 },
          { label: 'M', value: 576 },
        ]}
        accessibilityLabel="Durée de sommeil des 7 dernières nuits"
      />,
    );
    expect(screen.getByLabelText('Durée de sommeil des 7 dernières nuits')).toBeTruthy();
    const first = Number(screen.getByTestId('bar-0').props.y);
    const second = Number(screen.getByTestId('bar-1').props.y);
    expect(first - second).toBeGreaterThan(15);
  });

  it('DayChart draws a smooth curve through the points', async () => {
    expect(
      smoothPath([
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ]),
    ).toMatch(/^M0\.0 0\.0 C/);
    await renderWithProviders(
      <DayChart
        metric="heart"
        width={350}
        usualRange={[82, 95]}
        points={[
          { time: '06:00', value: 74 },
          { time: '12:30', value: 118 },
          { time: '16:40', value: 88 },
        ]}
        formatTime={(time) => time}
        accessibilityLabel="Cœur de la journée"
      />,
    );
    expect(screen.getByLabelText('Cœur de la journée')).toBeTruthy();
  });
});

describe('health components: rows, chips, header', () => {
  it('MetricRow (Nathan, oxygen): value, status and press', async () => {
    const snapshot = await snapshotOf(NATHAN_WATCH_ID);
    const onPress = jest.fn();
    await renderWithProviders(<MetricRow metric={snapshot.metrics.oxygen} divider onPress={onPress} />);
    expect(screen.getByText('98 %')).toBeTruthy();
    expect(screen.getByText('Habituel')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Oxygène/ }));
    expect(onPress).toHaveBeenCalled();
  });

  it('MetricRow (Grâce, sleep): shorter than usual; UnmeasuredRow never shows a value', async () => {
    const snapshot = await snapshotOf(GRACE_WATCH_ID);
    await renderWithProviders(
      <>
        <MetricRow metric={snapshot.metrics.sleep} divider onPress={jest.fn()} />
        <UnmeasuredRow metric={snapshot.metrics.heart} divider={false} />
      </>,
    );
    expect(screen.getByText('7 h 45')).toBeTruthy();
    expect(screen.getByText('Plus courte que d’habitude')).toBeTruthy();
    expect(screen.getByText('Non mesuré')).toBeTruthy();
    expect(screen.queryByText(/bpm/)).toBeNull();
  });

  it('MetricChips: one pill per measure, the active one selected', async () => {
    const snapshot = await snapshotOf(NATHAN_WATCH_ID);
    const onSelect = jest.fn();
    const { heart, oxygen, temperature, sleep } = snapshot.metrics;
    await renderWithProviders(<MetricChips metrics={[heart, oxygen, temperature, sleep]} active="heart" onSelect={onSelect} />);
    expect(screen.getByText('88 bpm')).toBeTruthy();
    expect(screen.getByText('36,7 °C')).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Cœur/ }).props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByRole('tab', { name: /Sommeil/ }));
    expect(onSelect).toHaveBeenCalledWith('sleep');
  });

  it('HealthTitleBar, ChildSwitcher (health) and SafetyLine', async () => {
    setMockScenario('normal');
    const nathan = await watchOf(NATHAN_WATCH_ID);
    const grace = await watchOf(GRACE_WATCH_ID);
    const onSelect = jest.fn();
    await renderWithProviders(
      <>
        <HealthTitleBar unreadCount={2} onOpenNotifications={jest.fn()} onOpenSettings={jest.fn()} />
        <ChildSwitcher variant="health" watches={[nathan, grace]} selectedId={nathan.id} onSelect={onSelect} />
        <SafetyLine watch={grace} position={undefined} zones={[]} onPress={jest.fn()} />
      </>,
    );
    expect(screen.getByText('Santé')).toBeTruthy();
    expect(screen.getByText('Montre hors ligne depuis 14 h 12')).toBeTruthy();
    expect(screen.getByText('Batterie 8 %')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: /Grâce/ }));
    expect(onSelect).toHaveBeenCalledWith(GRACE_WATCH_ID);
  });
});

describe('HealthComponentsGallery (developer menu)', () => {
  it('shows the components with the data of Nathan and Grâce', async () => {
    setMockScenario('normal');
    await renderWithProviders(<HealthComponentsGallery />);
    expect(await screen.findByText('Son cœur bat comme d’habitude')).toBeTruthy();
    expect(await screen.findByText('54 % de son objectif')).toBeTruthy();
    expect(screen.getByText('4 sur 4 dans ses habitudes')).toBeTruthy();
    expect(screen.getByText('1 mesure à surveiller')).toBeTruthy();
    expect(await screen.findByText(/^En sécurité à l’école · /)).toBeTruthy();
  });
});
