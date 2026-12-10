import { QueryClient } from '@tanstack/react-query';

/** One client for the app. Retries are kept low: errors must show quickly in the UI. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 30_000,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
