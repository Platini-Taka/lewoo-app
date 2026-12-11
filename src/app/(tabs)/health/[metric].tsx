import { router, useLocalSearchParams } from 'expo-router';

import { MetricDetailView, type DetailMetric } from '@/features/health';

const DETAIL_METRICS: readonly DetailMetric[] = ['heart', 'oxygen', 'temperature', 'sleep'];

function isDetailMetric(value: unknown): value is DetailMetric {
  return typeof value === 'string' && (DETAIL_METRICS as readonly string[]).includes(value);
}

/** /health/heart, /health/oxygen, /health/temperature, /health/sleep. */
export default function HealthMetricScreen() {
  const params = useLocalSearchParams<{ metric: string }>();
  const metric = isDetailMetric(params.metric) ? params.metric : 'heart';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/health'));

  return (
    <MetricDetailView
      metric={metric}
      onBack={back}
      onOpenMetric={(next) => router.replace({ pathname: '/health/[metric]', params: { metric: next } })}
      onOpenAlerts={() => router.push('/health/alerts')}
    />
  );
}
