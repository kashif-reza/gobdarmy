import { describe, expect, it } from 'vitest';
import { INSTITUTIONS } from './institutionsData';

const FORBIDDEN_KEYS = ['lat', 'lng', 'latitude', 'longitude', 'coordinates', 'address', 'readiness', 'qra'];
const REGIONS = ['dhaka', 'chattogram', 'khulna', 'rajshahi', 'rangpur', 'sylhet', 'barishal', 'mymensingh', 'nationwide-online'];
const SERVICES = ['army', 'navy', 'air-force', 'joint', 'independent-organisation'];
const CATEGORIES = ['education-training', 'issb-selection', 'medical-welfare', 'museum-heritage', 'recruitment', 'cantonment-presence'];

describe('institutions infrastructure dataset safety', () => {
  it('has 125 unique records across services and categories', () => {
    expect(INSTITUTIONS).toHaveLength(125);
    expect(new Set(INSTITUTIONS.map((r) => r.id)).size).toBe(125);
    for (const s of ['army', 'navy', 'air-force', 'joint']) {
      expect(INSTITUTIONS.some((r) => r.service === s)).toBe(true);
    }
    for (const c of CATEGORIES) {
      expect(INSTITUTIONS.some((r) => r.category === c)).toBe(true);
    }
  });

  it('never exposes precise location or readiness fields', () => {
    for (const r of INSTITUTIONS) {
      for (const k of FORBIDDEN_KEYS) expect(r).not.toHaveProperty(k);
      expect(REGIONS).toContain(r.region);
      expect(SERVICES).toContain(r.service);
      expect(CATEGORIES).toContain(r.category);
      expect(JSON.stringify(r)).not.toMatch(/\b\d{2}\.\d{3,}\s*,\s*\d{2}\.\d{3,}\b/);
    }
  });

  it('every record has traceable https sources and Bangla text', () => {
    for (const r of INSTITUTIONS) {
      expect(r.sourceReferences.length).toBeGreaterThan(0);
      expect(r.sourceReferences.every((s) => s.url.startsWith('https://'))).toBe(true);
      if (r.officialWebsite) expect(r.officialWebsite.startsWith('https://')).toBe(true);
      expect(r.nameBn.length).toBeGreaterThan(0);
      expect(r.shortDescriptionBn.length).toBeGreaterThan(0);
      expect(r.lastVerifiedAt).toBe('2026-12-19');
    }
  });

  it('next tier: nursing, BAIUST, individual CMHs, Shaheen/BN, cadet colleges, cantonments', () => {
    const ids = new Set(INSTITUTIONS.map((r) => r.id));
    for (const id of ['anc-cumilla','anc-rangpur','baiust','cmh-chattogram','cmh-bhatiary','baf-shaheen-dhaka','baf-shaheen-english-medium','bn-college-dhaka','bn-college-patuakhali','cadet-college-faujdarhat','cadet-college-joypurhat-girls','cantonment-dhaka','cantonment-ramu']) {
      expect(ids.has(id)).toBe(true);
    }
    expect(INSTITUTIONS.filter((r) => r.id.startsWith('cmh-'))).toHaveLength(20); // Dhaka + 19 DGMS-listed
    expect(INSTITUTIONS.filter((r) => r.id.startsWith('cadet-college-'))).toHaveLength(12);
    expect(INSTITUTIONS.filter((r) => r.id.startsWith('cantonment-'))).toHaveLength(26);
    expect(ids.has('cadet-colleges')).toBe(false); // grouped record split, no repetition
    expect(ids.has('cantonment-network')).toBe(false);
  });

  it('demonstrates unknown public accessibility honestly', () => {
    expect(INSTITUTIONS.some((r) => r.publicAccessibility === 'unknown')).toBe(true);
    expect(INSTITUTIONS.find((r) => r.id === 'issb')?.category).toBe('issb-selection');
    expect(INSTITUTIONS.filter((r) => r.publicAccessibility === 'publicly-accessible')).toHaveLength(1);
  });
});
