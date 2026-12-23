import { describe, expect, it } from 'vitest';
import { DIVISION_SHAPES, BANGLADESH_VIEWBOX } from './bangladeshMap';

describe('Bangladesh division map shapes (geoBoundaries CC0)', () => {
  it('has all 8 divisions with real boundary paths', () => {
    expect(DIVISION_SHAPES.map((d) => d.id).sort()).toEqual(
      ['barishal', 'chattogram', 'dhaka', 'khulna', 'mymensingh', 'rajshahi', 'rangpur', 'sylhet'].sort()
    );
    for (const d of DIVISION_SHAPES) {
      expect(d.path.startsWith('M')).toBe(true);
      expect(d.path.length).toBeGreaterThan(200);
      expect(d.labelX).toBeGreaterThan(0);
      expect(d.labelX).toBeLessThan(100);
    }
    expect(BANGLADESH_VIEWBOX).toBe('0 0 100 138');
  });
});
