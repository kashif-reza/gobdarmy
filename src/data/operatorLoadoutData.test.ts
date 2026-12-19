import { describe, expect, test } from 'vitest';
import { ALL_LOADOUT_SLOTS, LOADOUT_GEAR, LOADOUT_WEAPONS, OPERATOR_ID } from './operatorLoadoutData';
import { PERSONNEL_CHARACTERS } from './personnelData';

describe('operator loadout data', () => {
  test('reference segments: 2 loadout weapons + 8 gear slots, unique ids', () => {
    expect(LOADOUT_WEAPONS).toHaveLength(2);
    expect(LOADOUT_GEAR).toHaveLength(8);
    expect(new Set(ALL_LOADOUT_SLOTS.map((s) => s.id)).size).toBe(10);
  });

  test('every slot has EN + Bangla name and note', () => {
    for (const s of ALL_LOADOUT_SLOTS) {
      expect(s.name, s.id).toBeTruthy();
      expect(s.nameBn, s.id).toBeTruthy();
      expect(s.note, s.id).toBeTruthy();
      expect(s.noteBn, s.id).toBeTruthy();
      expect(s.marker.x).toBeGreaterThanOrEqual(0);
      expect(s.marker.x).toBeLessThanOrEqual(100);
      expect(s.marker.y).toBeGreaterThanOrEqual(0);
      expect(s.marker.y).toBeLessThanOrEqual(100);
    }
  });

  test('linked 3D markers exist in the Army personnel hotspots', () => {
    const army = PERSONNEL_CHARACTERS.find((c) => c.id === 'army-soldier')!;
    const ids = new Set(army.hotspots.map((h) => h.id));
    for (const s of ALL_LOADOUT_SLOTS) {
      if (s.hotspotId) expect(ids.has(s.hotspotId), s.id).toBe(true);
    }
  });

  test('no invented weapon model/spec names; operator id labelled illustrative', () => {
    const text = JSON.stringify(ALL_LOADOUT_SLOTS);
    for (const banned of ['HK416', 'SIG SAUER', 'P320', 'GPNVG', 'AN/PRC', 'SUREFIRE', 'DF-247']) {
      expect(text).not.toContain(banned);
    }
    expect(OPERATOR_ID.label).toMatch(/not a real service number/i);
  });
});
