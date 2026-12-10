import { router } from 'expo-router';

import type { PositionView } from './components/PositionSwitch';

/**
 * Position tab switch: map, trips and zones share one stack under the Position tab.
 * From the map the other views are pushed (Back returns to the map); between trips and
 * zones the view is replaced; "Map" goes back to the map.
 */
export function openPositionView(view: PositionView, from: PositionView): void {
  if (view === from) return;
  if (view === 'map') {
    router.dismissTo('/position');
    return;
  }
  const pathname = view === 'history' ? '/position/history' : '/position/zones';
  if (from === 'map') router.push(pathname);
  else router.replace(pathname);
}
