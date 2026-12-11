import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';
import { useAppStore } from '@/store';

import { HealthAlertsView } from '../components/HealthAlertsView';
import { HealthConsentView } from '../components/HealthConsentView';
import { HealthHomeView } from '../components/HealthHomeView';
import { MetricDetailView } from '../components/MetricDetailView';
import { healthRepository } from '../repository';
import { healthAlertsFormSchema, parseThreshold } from '../schemas';

const homeProps = {
  unreadAlerts: 0,
  onOpenNotifications: jest.fn(),
  onOpenSettings: jest.fn(),
  onAddWatch: jest.fn(),
  onEnableTracking: jest.fn(),
  onOpenAlerts: jest.fn(),
  onOpenPosition: jest.fn(),
  onOpenOffline: jest.fn(),
  onOpenMetric: jest.fn(),
  onOpenActivity: jest.fn(),
  onOpenWatches: jest.fn(),
};

describe('health repository', () => {
  it('consent: recorded per child; never answered = not granted', async () => {
    setMockScenario('normal');
    await expect(healthRepository.getConsent(NATHAN_WATCH_ID)).resolves.toMatchObject({ granted: true });
    await healthRepository.setConsent(NATHAN_WATCH_ID, false);
    await expect(healthRepository.getConsent(NATHAN_WATCH_ID)).resolves.toMatchObject({ granted: false });
    await expect(healthRepository.getConsent('watch-unknown')).rejects.toMatchObject({ code: 'not_found' });
  });

  it('alerts: all off with no threshold by default; an enabled alert needs a threshold', async () => {
    setMockScenario('normal');
    const settings = await healthRepository.getAlertSettings(NATHAN_WATCH_ID);
    expect(settings.rules).toEqual({
      heartHigh: { enabled: false, threshold: null },
      temperatureHigh: { enabled: false, threshold: null },
      oxygenLow: { enabled: false, threshold: null },
    });
    await expect(
      healthRepository.saveAlertSettings({ ...settings, rules: { ...settings.rules, heartHigh: { enabled: true, threshold: null } } }),
    ).rejects.toBeTruthy();
  });

  it('data policy: health data kept 90 days', async () => {
    setMockScenario('normal');
    await expect(healthRepository.getDataPolicy()).resolves.toEqual({ retentionDays: 90 });
  });
});

describe('health alerts form schema', () => {
  const off = { enabled: false, threshold: '' };
  it('accepts a comma decimal, refuses an enabled alert without threshold or channel', () => {
    expect(parseThreshold('38,5')).toBe(38.5);
    expect(parseThreshold('abc')).toBeNull();
    const base = { heartHigh: off, temperatureHigh: off, oxygenLow: off, notification: true, sms: false };
    expect(healthAlertsFormSchema.safeParse(base).success).toBe(true);
    expect(healthAlertsFormSchema.safeParse({ ...base, heartHigh: { enabled: true, threshold: '' } }).success).toBe(false);
    expect(
      healthAlertsFormSchema.safeParse({ ...base, heartHigh: { enabled: true, threshold: '120' }, notification: false }).success,
    ).toBe(false);
  });
});

describe('HealthHomeView', () => {
  it('Nathan: heart hero, 4 sur 4, one row per measure with its value, Demo badge and note', async () => {
    setMockScenario('normal');
    useAppStore.setState({ selectedWatchId: NATHAN_WATCH_ID });
    const onOpenAlerts = jest.fn();
    const onOpenMetric = jest.fn();
    await renderWithProviders(<HealthHomeView {...homeProps} onOpenAlerts={onOpenAlerts} onOpenMetric={onOpenMetric} />);
    expect(await screen.findByText('Son cœur bat comme d’habitude')).toBeTruthy();
    expect(screen.getByLabelText('Rythme cardiaque : 88 BPM')).toBeTruthy();
    expect(screen.getByText('4 sur 4 dans ses habitudes')).toBeTruthy();
    expect(screen.getByText('98 %')).toBeTruthy();
    expect(screen.getByText('36,7 °C')).toBeTruthy();
    expect(screen.getByText('Habituelle · au poignet')).toBeTruthy();
    expect(screen.getByText('6\u00A0240 pas')).toBeTruthy();
    expect(screen.getByText('78 % de l’objectif')).toBeTruthy();
    expect(screen.getByText('9 h 10')).toBeTruthy();
    expect(screen.getByText('Démo')).toBeTruthy();
    expect(screen.getByText('Mesures indicatives, pas un avis médical.')).toBeTruthy();
    expect(screen.queryByText('Non mesuré')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /^Oxygène/ }));
    expect(onOpenMetric).toHaveBeenCalledWith('oxygen');
    await fireEvent.press(await screen.findByRole('button', { name: /Alertes santé désactivées/ }));
    expect(onOpenAlerts).toHaveBeenCalled();
  });

  it('Grâce: activity ring, short night to watch, heart / oxygen / temperature never show a value', async () => {
    setMockScenario('normal');
    useAppStore.setState({ selectedWatchId: GRACE_WATCH_ID });
    await renderWithProviders(<HealthHomeView {...homeProps} />);
    expect(await screen.findByText('54 % de son objectif')).toBeTruthy();
    expect(screen.getByText('1 mesure à surveiller')).toBeTruthy();
    expect(screen.getByText('Plus courte que d’habitude')).toBeTruthy();
    expect(screen.getByText('7 h 45')).toBeTruthy();
    expect(screen.getAllByText('Non mesuré')).toHaveLength(3);
    expect(screen.queryByText(/bpm/i)).toBeNull();
    expect(screen.queryByText(/°C/)).toBeNull();
    expect(screen.getByText('Montre hors ligne depuis 14 h 12')).toBeTruthy();
  });

  it('no consent: only an invitation, no data', async () => {
    setMockScenario('normal');
    await healthRepository.setConsent(NATHAN_WATCH_ID, false);
    const onEnableTracking = jest.fn();
    await renderWithProviders(<HealthHomeView {...homeProps} onEnableTracking={onEnableTracking} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Activer le suivi de la santé' }));
    expect(onEnableTracking).toHaveBeenCalled();
    expect(screen.queryByText('Alertes santé')).toBeNull();
  });
});

describe('MetricDetailView', () => {
  const detailProps = { onBack: jest.fn(), onOpenMetric: jest.fn(), onOpenAlerts: jest.fn() };

  it('Nathan, heart: big value, status, usual range, key point, stats and note', async () => {
    setMockScenario('normal');
    useAppStore.setState({ selectedWatchId: NATHAN_WATCH_ID });
    const onOpenMetric = jest.fn();
    await renderWithProviders(<MetricDetailView metric="heart" {...detailProps} onOpenMetric={onOpenMetric} />);
    expect(await screen.findByText('Sa plage : 82 à 95')).toBeTruthy();
    expect(screen.getByText('Habituel')).toBeTruthy();
    expect(screen.getByText('Rythme au repos stable toute la semaine. Le pic de 12 h 30, c’est la récréation.')).toBeTruthy();
    expect(screen.getByText('le plus haut, à la récréation')).toBeTruthy();
    expect(screen.getByText('Démo')).toBeTruthy();
    expect(screen.getByText('Mesures indicatives, pas un avis médical.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: /Sommeil/ }));
    expect(onOpenMetric).toHaveBeenCalledWith('sleep');
  });

  it('Nathan, sleep: night mode switch, no health alerts button', async () => {
    setMockScenario('normal');
    useAppStore.setState({ selectedWatchId: NATHAN_WATCH_ID });
    await renderWithProviders(<MetricDetailView metric="sleep" {...detailProps} />);
    expect(await screen.findByText('Sa plage : 8 h 30 à 9 h 30')).toBeTruthy();
    expect(screen.getByRole('switch', { name: 'Mode nuit de la montre' })).toBeTruthy();
    expect(screen.queryByText('Régler les alertes santé')).toBeNull();
  });

  it('Grâce, heart: not measured, no value', async () => {
    setMockScenario('normal');
    useAppStore.setState({ selectedWatchId: GRACE_WATCH_ID });
    await renderWithProviders(<MetricDetailView metric="heart" {...detailProps} />);
    expect(await screen.findByText('Cœur : non mesuré')).toBeTruthy();
    expect(screen.queryByText(/bpm/i)).toBeNull();
  });
});

describe('HealthConsentView', () => {
  it('activating needs the box ticked, then records the consent', async () => {
    setMockScenario('normal');
    await healthRepository.setConsent(NATHAN_WATCH_ID, false);
    const onDone = jest.fn();
    await renderWithProviders(<HealthConsentView watchId={NATHAN_WATCH_ID} onDone={onDone} onOpenPrivacy={jest.fn()} />);
    expect(await screen.findByText('Suivre la santé de Nathan ?')).toBeTruthy();
    expect(screen.getByText('Sans le suivi de la santé, la localisation et les alertes SOS fonctionnent normalement.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Activer le suivi de la santé' }));
    expect(screen.getByText('Cochez la case pour activer le suivi.')).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('checkbox'));
    await fireEvent.press(screen.getByRole('button', { name: 'Activer le suivi de la santé' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    await expect(healthRepository.getConsent(NATHAN_WATCH_ID)).resolves.toMatchObject({ granted: true });
  });

  it('"Later" records a refusal', async () => {
    setMockScenario('normal');
    const onDone = jest.fn();
    await renderWithProviders(<HealthConsentView watchId={NATHAN_WATCH_ID} onDone={onDone} onOpenPrivacy={jest.fn()} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Plus tard' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    await expect(healthRepository.getConsent(NATHAN_WATCH_ID)).resolves.toMatchObject({ granted: false });
  });
});

describe('HealthAlertsView', () => {
  it('three switches off, empty thresholds; saving an alert needs a threshold', async () => {
    setMockScenario('normal');
    const onSaved = jest.fn();
    await renderWithProviders(<HealthAlertsView watchId={NATHAN_WATCH_ID} onBack={jest.fn()} onSaved={onSaved} />);
    const heart = await screen.findByRole('switch', { name: 'Rythme cardiaque élevé' });
    expect(heart).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Température élevée' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Oxygène bas' })).not.toBeChecked();
    expect(screen.getByText(/Les mesures de la montre peuvent être erronées/)).toBeTruthy();

    await fireEvent(heart, 'valueChange', true);
    await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Entrez votre seuil.')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Seuil pour Rythme cardiaque élevé, en bpm'), '130');
    await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    await expect(healthRepository.getAlertSettings(NATHAN_WATCH_ID)).resolves.toMatchObject({
      rules: { heartHigh: { enabled: true, threshold: 130 } },
    });
  });

  it("Grâce's watch: heart, temperature and oxygen alerts unavailable", async () => {
    setMockScenario('normal');
    useAppStore.setState({ selectedWatchId: GRACE_WATCH_ID });
    await renderWithProviders(<HealthAlertsView watchId={GRACE_WATCH_ID} onBack={jest.fn()} onSaved={jest.fn()} />);
    expect(await screen.findByRole('switch', { name: 'Rythme cardiaque élevé' })).toBeDisabled();
    expect(screen.getAllByText('La montre de Grâce ne mesure pas cette valeur.')).toHaveLength(3);
    expect(screen.queryByLabelText('Seuil pour Rythme cardiaque élevé, en bpm')).toBeNull();
  });
});
