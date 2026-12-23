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

import {
  exactAge, validateDob, parseDob, todayInDhaka, parseAgeRule, ageFit,
} from './profile';
import { CAREER_DEPTH } from '../data/careerDepth';

const TODAY = { year: 2026, month: 12, day: 23 };
const careerById = (id: string) => {
  const c = CAREER_DATA.find((x) => x.id === id)!;
  return { ...c, ...CAREER_DEPTH[c.id], lastVerified: '2026-12-15' };
};

describe('date of birth + exact age', () => {
  it('computes exact years/months/days, including the birthday edge', () => {
    expect(exactAge('2008-12-23', TODAY)).toEqual({ years: 18, months: 0, days: 0 });
    expect(exactAge('2008-12-24', TODAY)).toEqual({ years: 17, months: 11, days: 29 });
    expect(exactAge('2008-06-15', TODAY)).toEqual({ years: 18, months: 6, days: 8 });
    expect(exactAge('2026-12-24', TODAY)).toBeNull();
  });

  it('handles leap-day and month-end birthdays', () => {
    expect(exactAge('2000-02-29', { year: 2024, month: 2, day: 29 })).toEqual({ years: 24, months: 0, days: 0 });
    expect(exactAge('2000-02-29', { year: 2023, month: 2, day: 28 })).toEqual({ years: 23, months: 0, days: 0 });
    expect(exactAge('2000-02-29', { year: 2023, month: 2, day: 27 })).toEqual({ years: 22, months: 11, days: 29 });
    expect(exactAge('2026-01-31', { year: 2026, month: 2, day: 28 })).toEqual({ years: 0, months: 1, days: 0 });
  });

  it('validates real dates only: no 30 Feb, no future, no implausible year', () => {
    expect(validateDob(30, 2, 2008, TODAY)).toEqual({ ok: false, reason: 'invalid-date' });
    expect(validateDob(29, 2, 2007, TODAY)).toEqual({ ok: false, reason: 'invalid-date' });
    expect(validateDob(29, 2, 2008, TODAY).ok).toBe(true);
    expect(validateDob(24, 12, 2026, TODAY)).toEqual({ ok: false, reason: 'future' });
    expect(validateDob(1, 1, 1900, TODAY)).toEqual({ ok: false, reason: 'too-old' });
    expect(validateDob(null, 6, 2008, TODAY)).toEqual({ ok: false, reason: 'incomplete' });
    expect(parseDob('2008-13-01')).toBeNull();
    expect(parseDob('15-06-2008')).toBeNull();
  });

  it('today is the Asia/Dhaka calendar date', () => {
    // 2026-12-23T20:00Z is already 24 Dec in Dhaka (UTC+6).
    expect(todayInDhaka(new Date('2026-12-23T20:00:00Z'))).toEqual({ year: 2026, month: 12, day: 24 });
    expect(todayInDhaka(new Date('2026-12-23T10:00:00Z'))).toEqual(TODAY);
  });

  it('migrates an old age-only profile gracefully and drops a corrupt DOB', () => {
    const legacy = loadProfile(memStore({ [PROFILE_KEY]: JSON.stringify(base) }));
    expect(legacy?.age).toBe(18);
    expect(legacy?.dob).toBeUndefined();
    expect(situationNotes(legacy!, TODAY).some((n) => n.en.includes('date of birth'))).toBe(true);

    const corrupt = loadProfile(memStore({
      [PROFILE_KEY]: JSON.stringify({ ...base, dob: '2008-02-30' }),
    }));
    expect(corrupt?.name).toBe('Rahim');
    expect(corrupt?.dob).toBeUndefined();

    const withDob = loadProfile(memStore({
      [PROFILE_KEY]: JSON.stringify({ ...base, dob: '2008-06-15' }),
    }));
    expect(withDob?.dob).toBe('2008-06-15');
  });
});

describe('age fit against stated careers rules only', () => {
  it('parses only rules actually stated in the site record', () => {
    const bna = parseAgeRule(careerById('career-bna-officer-cadet'));
    expect(bna).toMatchObject({ minYears: 16.5, maxYears: 21, basis: 'explicit-date' });
    expect(bna?.asOf).toEqual({ year: 2027, month: 7, day: 1 });
    expect(bna?.note).toContain('serving personnel');

    const bma = parseAgeRule(careerById('career-bma-long-course'));
    expect(bma).toMatchObject({ minYears: 16.5, maxYears: 21, basis: 'entry-date-unknown' });
    expect(bma?.note).toContain('relaxed to 23');

    expect(parseAgeRule(careerById('career-short-service-specialist')))
      .toMatchObject({ maxYears: 28, basis: 'typically' });

    // Pathways that deliberately state no figure must not invent one.
    for (const id of ['career-bafa-officer-cadet', 'career-baf-airmen', 'career-baf-modc',
      'career-navy-sailor-modc', 'career-navy-direct-entry-officer', 'career-army-sainik']) {
      expect(parseAgeRule(careerById(id)), id).toBeNull();
    }
  });

  it('BNA explicit as-of date: within / below / above by exact age', () => {
    const bna = careerById('career-bna-officer-cadet');
    // Born 15 Jun 2008 → 19y 0m 16d on 1 Jul 2027: inside 16.5–21.
    const within = ageFit({ dob: '2008-06-15' }, bna, TODAY);
    expect(within.status).toBe('within');
    expect(within.ageAtAsOf).toEqual({ years: 19, months: 0, days: 16 });
    expect(within.ageToday).toEqual({ years: 18, months: 6, days: 8 });

    // Born 2 Jan 2011 → 16y ~6m minus a day on 1 Jul 2027: below 16.5.
    const below = ageFit({ dob: '2011-01-02' }, bna, TODAY);
    expect(below.status).toBe('below');
    expect(below.reachesMinOn).toEqual({ year: 2027, month: 7, day: 2 });

    // Exactly 16.5 on the as-of date is within, not below.
    expect(ageFit({ dob: '2011-01-01' }, bna, TODAY).status).toBe('within');
    // Born 1 Jul 2005 → 22 exactly on as-of date: above.
    expect(ageFit({ dob: '2005-07-01' }, bna, TODAY).status).toBe('above');
  });

  it('maximum boundary wording is uncertain, never guessed', () => {
    const bna = careerById('career-bna-officer-cadet');
    // 21y 1d on 1 Jul 2027: completed years = 21, exact age past 21.
    const edge = ageFit({ dob: '2006-06-30' }, bna, TODAY);
    expect(edge.status).toBe('cannot-confirm');
    expect(edge.reason).toBe('max-boundary-wording');
    // Exactly 21 on the as-of date is within.
    expect(ageFit({ dob: '2006-07-01' }, bna, TODAY).status).toBe('within');
  });

  it('uncertain basis or missing rule/DOB always cannot-confirm', () => {
    const dob = { dob: '2008-06-15' };
    for (const id of ['career-bma-long-course', 'career-short-service-specialist']) {
      const fit = ageFit(dob, careerById(id), TODAY);
      expect(fit.status, id).toBe('cannot-confirm');
      expect(fit.reason, id).toBe('basis-uncertain');
      expect(fit.rule, id).not.toBeNull(); // stated range still shown
      expect(fit.ageToday).toEqual({ years: 18, months: 6, days: 8 });
    }
    const noRule = ageFit(dob, careerById('career-army-sainik'), TODAY);
    expect(noRule).toMatchObject({ status: 'cannot-confirm', reason: 'no-rule-in-record', rule: null });

    const noDob = ageFit({}, careerById('career-bna-officer-cadet'), TODAY);
    expect(noDob).toMatchObject({ status: 'cannot-confirm', reason: 'no-dob' });
    expect(noDob.rule?.minYears).toBe(16.5);
  });
});
