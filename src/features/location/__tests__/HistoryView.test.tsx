import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { HistoryView } from '../components/HistoryView';

describe('HistoryView', () => {
  beforeEach(() => {
    // Midday: today's trip (6:58 → 7:42) is already done. Only Date is faked.
    void jest.useFakeTimers({
      now: new Date(2026, 5, 10, 12, 0),
      doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'nextTick', 'queueMicrotask'],
    });
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("today's trip: key figures and the antenna fix in orange words", async () => {
    setMockScenario('normal');
    await renderWithProviders(<HistoryView watchId={NATHAN_WATCH_ID} onBack={jest.fn()} />);
    expect(await screen.findByText('Trajets de Nathan')).toBeTruthy();
    expect(await screen.findByText('44 min')).toBeTruthy();
    expect(screen.getByText('27')).toBeTruthy();
    expect(screen.getByText('Position approximative (antenne) · 400 m')).toBeTruthy();
    expect(screen.getByText('6 h 58')).toBeTruthy();
    expect(screen.getByText('7 h 42')).toBeTruthy();
  });

  it('a day without trip shows an empty state', async () => {
    setMockScenario('normal');
    await renderWithProviders(<HistoryView watchId={NATHAN_WATCH_ID} onBack={jest.fn()} />);
    await screen.findByText('44 min');
    // Two days ago (8 June 2026) has no trip in the mocks.
    await fireEvent.press(screen.getByRole('button', { name: /8 juin/ }));
    expect(await screen.findByText('Aucun trajet ce jour-là')).toBeTruthy();
  });
});
