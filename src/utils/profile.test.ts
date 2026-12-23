import { describe, expect, it } from 'vitest';
import { CAREER_DATA } from '../data/defenseData';
import {
  VisitorProfile, loadProfile, saveProfile, deleteProfile,
  shouldAskProfile, matchCareers, situationNotes, PROFILE_KEY, PROFILE_DISMISSED_KEY,
} from './profile';

function memStore(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
    map,
  };
}

const base: VisitorProfile = {
  name: 'Rahim', age: 18, education: 'hsc', gpa: 4.8,
  dreamForce: 'navy', dreamPath: 'officer', savedAt: '2026-12-23T00:00:00.000Z',
};

describe('visitor profile — localStorage only, no login', () => {
  it('saves, loads and deletes on this device only', () => {
    const store = memStore();
    saveProfile(base, store);
    expect(store.map.has(PROFILE_KEY)).toBe(true);
    expect(loadProfile(store)?.name).toBe('Rahim');
    deleteProfile(store);
    expect(loadProfile(store)).toBeNull();
  });

  it('rejects corrupt or nameless stored data', () => {
    expect(loadProfile(memStore({ [PROFILE_KEY]: '{broken' }))).toBeNull();
    expect(loadProfile(memStore({ [PROFILE_KEY]: JSON.stringify({ age: 18 }) }))).toBeNull();
  });

  it('never asks again once a profile exists, and does not nag after dismissal', () => {
    const now = Date.now();
    const withProfile = memStore({ [PROFILE_KEY]: JSON.stringify(base) });
    expect(shouldAskProfile(now, withProfile)).toBe(false);
    const dismissed = memStore({ [PROFILE_DISMISSED_KEY]: String(now) });
    expect(shouldAskProfile(now, dismissed)).toBe(false);
    expect(shouldAskProfile(now + 15 * 24 * 60 * 60 * 1000, dismissed)).toBe(true);
    expect(shouldAskProfile(now, memStore())).toBe(true);
  });

  it('matches only the dream force/path, open circulars first', () => {
    const matched = matchCareers(base, CAREER_DATA);
    expect(matched.length).toBeGreaterThan(0);
    expect(matched.every((c) => c.force === 'Bangladesh Navy')).toBe(true);
    expect(matched[0].id).toBe('career-bna-officer-cadet');
    expect(matched[0].status).toBe('open');

    const soldier = matchCareers({ ...base, dreamForce: 'army', dreamPath: 'soldier' }, CAREER_DATA);
    expect(soldier.map((c) => c.id)).toEqual(['career-army-sainik']);
    expect(soldier[0].status).toBe('open');
  });

  it('gives honest situation notes without declaring eligibility', () => {
    const notes = situationNotes({ ...base, education: 'ssc' });
    expect(notes.some((n) => n.en.includes('HSC'))).toBe(true);
    const all = notes.map((n) => n.en).join(' ').toLowerCase();
    expect(all).not.toContain('you are eligible');
    expect(all).not.toContain('you are not eligible');
  });
});
