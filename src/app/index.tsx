import { LoadingState } from '@/shared/ui';

// Entry route: the root layout redirects to welcome, the reached onboarding step or the map (see features/auth/routing.ts).
export default function IndexScreen() {
  return <LoadingState />;
}
