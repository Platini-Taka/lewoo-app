import { useTranslation } from 'react-i18next';

import { EmptyState, ErrorState, LoadingState } from '@/shared/ui';

import { useWatches } from '../hooks';

/**
 * Body of a watch screen opened without a watch id: the watch list is still loading, failed,
 * or holds no watch. Without it, such a screen would wait forever on a query that never runs.
 */
export function MissingWatchState() {
  const { t } = useTranslation();
  const watches = useWatches();
  if (watches.isError) return <ErrorState onRetry={() => void watches.refetch()} />;
  if (watches.isPending) return <LoadingState />;
  return <EmptyState title={t('offline.noWatch')} icon="watch-outline" />;
}
