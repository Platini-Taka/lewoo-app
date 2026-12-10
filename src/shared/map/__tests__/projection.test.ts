import { describe, expect, it } from '@jest/globals';

import { fitRegion, panCenter, project } from '../projection';

const center = { latitude: 4.05, longitude: 9.7 };

describe('map projection', () => {
  it('panCenter: dragging right and down moves the centre west and north', () => {
    const moved = panCenter(center, 100, 50, 15);
    expect(moved.longitude).toBeLessThan(center.longitude);
    expect(moved.latitude).toBeGreaterThan(center.latitude);
    // The old centre is now drawn 100 px right, 50 px down of the middle.
    const point = project(center, moved, 15, 400, 300);
    expect(point.x).toBeCloseTo(300, 0);
    expect(point.y).toBeCloseTo(200, 0);
  });

  it('fitRegion: every point fits inside the padded frame', () => {
    const points = [
      { latitude: 4.04, longitude: 9.69 },
      { latitude: 4.06, longitude: 9.71 },
      { latitude: 4.05, longitude: 9.7 },
    ];
    const region = fitRegion(points, 360, 240);
    for (const point of points) {
      const { x, y } = project(point, region.center, region.zoom, 360, 240);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(360);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(240);
    }
  });
});
