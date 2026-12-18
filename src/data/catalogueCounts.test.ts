import { describe, expect, test } from 'vitest';
import { BADGES_DATA, EQUIPMENT_DATA, POSTS_ROLES_DATA, RANKS_DATA } from './defenseData';
import { UNIFORMS_DATA } from './uniformsData';
import { ARCHIVAL_EXHIBITS } from './archivalData';

// Regression guard: catalogue counts verified in T1 production audit (18 Dec 2026).
// A count change must be deliberate and updated here with its source.
describe('catalogue counts (no repetition, each item once)', () => {
  test('equipment 147 unique ids', () => {
    expect(EQUIPMENT_DATA).toHaveLength(147);
    expect(new Set(EQUIPMENT_DATA.map((i) => i.id)).size).toBe(147);
  });
  test('ranks 53 unique ids', () => {
    expect(RANKS_DATA).toHaveLength(53);
    expect(new Set(RANKS_DATA.map((i) => i.id)).size).toBe(53);
  });
  test('uniforms 23, badges 41, posts 33, museum 28 — unique ids', () => {
    for (const [data, n] of [[UNIFORMS_DATA,23],[BADGES_DATA,41],[POSTS_ROLES_DATA,33],[ARCHIVAL_EXHIBITS,28]] as const) {
      expect(data).toHaveLength(n);
      expect(new Set(data.map((i) => i.id)).size).toBe(n);
    }
  });
});
