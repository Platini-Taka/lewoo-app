import { describe, expect, it } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { GRACE_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { useAppStore } from '@/store';

import { useSelectedWatch } from '../hooks';

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useSelectedWatch', () => {
  it('shows the first watch, then the one selected in the store', async () => {
    setMockScenario('normal');
    const { result } = await renderHook(() => useSelectedWatch(), { wrapper });

    await waitFor(() => expect(result.current.watch?.childName).toBe('Nathan'));

    await act(async () => {
      useAppStore.getState().selectWatch(GRACE_WATCH_ID);
    });
    expect(result.current.watch?.childName).toBe('Grâce');
  });

  it('empty scenario: isEmpty, no watch', async () => {
    setMockScenario('empty');
    const { result } = await renderHook(() => useSelectedWatch(), { wrapper });

    await waitFor(() => expect(result.current.isEmpty).toBe(true));
    expect(result.current.watch).toBeUndefined();
  });

  it('error scenario: isError', async () => {
    setMockScenario('error');
    const { result } = await renderHook(() => useSelectedWatch(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
