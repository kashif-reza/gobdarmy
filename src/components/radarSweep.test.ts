import { describe, expect, it } from 'vitest';
import { RADAR_SWEEP_PERIOD_SECONDS, radarSpotPulseDelaySeconds } from './radarSweep';

describe('educational radar sweep timing', () => {
  it('keeps every spot pulse inside one sweep period', () => {
    for (const [x, y] of [[52, 49], [80, 29], [26, 65], [30, 13], [50, 88]]) {
      const delay = radarSpotPulseDelaySeconds(x, y, 1);
      expect(delay).toBeLessThanOrEqual(0);
      expect(delay).toBeGreaterThan(-RADAR_SWEEP_PERIOD_SECONDS);
    }
  });

  it('scales the pulse period with sweep speed', () => {
    const slow = radarSpotPulseDelaySeconds(52, 90, 0.5);
    const fast = radarSpotPulseDelaySeconds(52, 90, 2);
    expect(Math.abs(slow)).toBeGreaterThan(Math.abs(fast));
    expect(radarSpotPulseDelaySeconds(52, 90, 0)).toBeLessThanOrEqual(0);
  });
});
