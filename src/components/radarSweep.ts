/** Seconds for one full educational radar sweep at 1x speed. */
export const RADAR_SWEEP_PERIOD_SECONDS = 6;

/**
 * Negative CSS animation delay that makes a spot pulse roughly when the
 * rotating sweep reaches its schematic angle. Positions are percentages on
 * the broad-region panel, never geographic coordinates.
 */
export function radarSpotPulseDelaySeconds(x: number, y: number, speed: number): number {
  const safeSpeed = speed > 0 ? speed : 1;
  const period = RADAR_SWEEP_PERIOD_SECONDS / safeSpeed;
  const angle = Math.atan2(y - 49, x - 52);
  const fraction = ((angle / (Math.PI * 2)) % 1 + 1) % 1;
  return -fraction * period;
}
