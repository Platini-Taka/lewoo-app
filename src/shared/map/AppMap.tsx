import { AppMapPlaceholder } from './AppMap.placeholder';
import type { AppMapProps } from './types';

/**
 * Single entry point for maps. Screens always render <AppMap>, never a map library.
 * To plug a real map later, implement AppMapProps with it here: no screen changes.
 */
export function AppMap(props: AppMapProps) {
  return <AppMapPlaceholder {...props} />;
}
