import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';
import { useAppStore } from '@/store';

import { HealthAlertsView } from '../components/HealthAlertsView';
import { HealthConsentView } from '../components/HealthConsentView';
import { HealthHomeView } from '../components/HealthHomeView';
import { healthRepository } from '../repository';
import { healthAlertsFormSchema, parseThreshold } from '../schemas';

const homeProps = {
  unreadAlerts: 0,
  onOpenNotifications: jest.fn(),
  onOpenSettings: jest.fn(),
  onAddWatch: jest.fn(),
  onEnableTracking: jest.fn(),
  onOpenAlerts: jest.fn(),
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
  it('consent given: what the watch measures and the health alerts row', async () => {
    setMockScenario('normal');
    const onOpenAlerts = jest.fn();
    await renderWithProviders(<HealthHomeView {...homeProps} onOpenAlerts={onOpenAlerts} />);
    expect(await screen.findByText('Suivi de la santé activé pour Nathan')).toBeTruthy();
    expect(screen.getByText('Mesures indicatives, pas un avis médical.')).toBeTruthy();
    await fireEvent.press(await screen.findByRole('button', { name: /Alertes santé/ }));
    expect(onOpenAlerts).toHaveBeenCalled();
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

    await fireEvent.changeText(screen.getByLabelText('Seuil choisi par vous (bpm)'), '130');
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
    expect(screen.queryByLabelText('Seuil choisi par vous (bpm)')).toBeNull();
  });
});
