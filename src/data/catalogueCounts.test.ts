import { describe, expect, test } from 'vitest';
import { BADGES_DATA, EQUIPMENT_DATA, POSTS_ROLES_DATA, RANKS_DATA } from './defenseData';
import { UNIFORMS_DATA } from './uniformsData';
import { ARCHIVAL_EXHIBITS } from './archivalData';
import { equipmentFields } from '../utils/equipmentFields';

// Regression guard: catalogue counts verified in T1 production audit (18 Dec 2026).
// A count change must be deliberate and updated here with its source.
describe('catalogue counts (no repetition, each item once)', () => {
  test('equipment 148 unique ids', () => {
    expect(EQUIPMENT_DATA).toHaveLength(148);
    expect(new Set(EQUIPMENT_DATA.map((i) => i.id)).size).toBe(148);
  });
  test('J-10CE is ordered, not in service, with representative credited photo', () => {
    const j10 = EQUIPMENT_DATA.find((i) => i.id === 'equip-j10ce');
    expect(j10).toBeDefined();
    expect(equipmentFields(j10!).status).toBe('ordered');
    expect(j10!.nativeName).toBe('চেংদু জে-১০সিই');
    expect(j10!.description).toContain('not yet in BAF service');
    expect(j10!.descriptionBn).toContain('এখনো বাংলাদেশ বিমান বাহিনীর সেবায় যোগ দেয়নি');
    expect(j10!.photoKind).toBe('representative');
    expect(j10!.photoCredit).toContain('Z3144228, CC0 1.0');
    expect(j10!.photoCredit).toContain('Pakistan Air Force aircraft, not Bangladesh Air Force');
    expect(j10!.lastVerified).toBe('2026-12-30');
    expect(j10!.sourceUrls?.length).toBeGreaterThanOrEqual(4);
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
