import { describe, expect, test } from 'vitest';
import { CAPABILITIES_DATA, CAREER_DATA, EQUIPMENT_DATA } from './defenseData';
import { SIMULATOR_QUESTIONS } from './simulatorData';
import { SERVICE_GUIDES } from './serviceGuidesData';

// GBA-VISUAL-IMPL-001 guard: no uncredited local/generated imagery may return.
// Every image in these collections must carry a credit; local /src/assets
// generated JPGs and "Showcase Archive Asset" placeholders are banned.
const BANNED = [/\/src\/assets\/images\//, /Showcase Archive Asset/];

describe('image credits (GBA-VISUAL-IMPL-001)', () => {
  test('careers/capabilities/simulator images all carry credits', () => {
    for (const c of CAREER_DATA) if (c.image) expect(c.imageCredit, c.id).toBeTruthy();
    for (const c of CAPABILITIES_DATA) if (c.image) expect(c.imageCredit, c.id).toBeTruthy();
    for (const q of SIMULATOR_QUESTIONS) if (q.image) expect(q.imageCredit, q.id).toBeTruthy();
  });
  test('no banned generated-image references', () => {
    const urls = [
      ...CAREER_DATA.map((c) => c.image ?? ''),
      ...CAPABILITIES_DATA.map((c) => c.image ?? ''),
      ...SIMULATOR_QUESTIONS.map((q) => q.image ?? ''),
      ...EQUIPMENT_DATA.map((e) => e.image ?? ''),
    ];
    for (const u of urls) for (const b of BANNED) expect(u).not.toMatch(b);
    const guideCredits = JSON.stringify(SERVICE_GUIDES);
    expect(guideCredits).not.toMatch(/Showcase Archive Asset/);
    expect(guideCredits).not.toMatch(/\/src\/assets\/images\//);
  });
});
