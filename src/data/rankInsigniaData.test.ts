import { describe, expect, it } from 'vitest';
import { INSIGNIA_COUNTS, rankInsignia } from './rankInsigniaData';

const BAF_OFFICERS = [
  'Air Chief Marshal', 'Air Marshal', 'Air Vice Marshal', 'Air Commodore',
  'Group Captain', 'Wing Commander', 'Squadron Leader', 'Flight Lieutenant',
  'Flying Officer', 'Pilot Officer',
];

describe('rank insignia registry', () => {
  it('counts every rank once', () => {
    expect(INSIGNIA_COUNTS.total).toBe(53);
    expect(
      INSIGNIA_COUNTS.available + INSIGNIA_COUNTS.schematic +
      INSIGNIA_COUNTS.none + INSIGNIA_COUNTS.unavailable,
    ).toBe(53);
    expect(INSIGNIA_COUNTS).toMatchObject({ available: 38, schematic: 10, none: 3, unavailable: 2 });
  });

  it('shows a labelled schematic for every BAF commissioned officer, never an RAF file', () => {
    for (const name of BAF_OFFICERS) {
      const insignia = rankInsignia('Bangladesh Air Force', name);
      expect(insignia.status, name).toBe('schematic');
      expect(insignia.bands?.length, name).toBeGreaterThan(0);
      expect(insignia.pattern, name).toBeTruthy();
      expect(insignia.url, name).toBeUndefined();
      expect(insignia.note, name).toContain('not a British RAF file');
    }
  });

  it('keeps only the two Navy ranks unavailable', () => {
    expect(rankInsignia('Bangladesh Navy', 'Acting Sub Lieutenant').status).toBe('unavailable');
    expect(rankInsignia('Bangladesh Navy', 'Midshipman').status).toBe('unavailable');
  });
});
