import type { CareerPathway } from '../types/tactical';

/**
 * Visitor profile (owner-approved 23 Dec 2026): NO login, NO account,
 * NO server. Everything lives in this browser's localStorage only and
 * can be edited or deleted by the visitor at any time.
 */
export type DreamForce = 'army' | 'navy' | 'air-force' | 'undecided';
export type DreamPath = 'officer' | 'soldier' | 'undecided';
export type EducationLevel = 'ssc' | 'hsc' | 'degree' | 'other';

export interface VisitorProfile {
  name: string;
  age?: number;
  education: EducationLevel;
  gpa?: number;
  heightCm?: number;
  weightKg?: number;
  dreamForce: DreamForce;
  dreamPath: DreamPath;
  savedAt: string;
}

export const PROFILE_KEY = 'gobdarmy_profile_v1';
export const PROFILE_DISMISSED_KEY = 'gobdarmy_profile_dismissed_at';
/** After closing the pop-up, do not ask again for this long. */
export const PROFILE_REMIND_AFTER_DAYS = 14;

export function loadProfile(storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): VisitorProfile | null {
  try {
    const raw = storage?.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorProfile>;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.name.trim()) return null;
    return {
      name: parsed.name.trim(),
      age: numOrUndef(parsed.age),
      education: (['ssc', 'hsc', 'degree', 'other'] as const).includes(parsed.education as EducationLevel)
        ? (parsed.education as EducationLevel) : 'other',
      gpa: numOrUndef(parsed.gpa),
      heightCm: numOrUndef(parsed.heightCm),
      weightKg: numOrUndef(parsed.weightKg),
      dreamForce: (['army', 'navy', 'air-force', 'undecided'] as const).includes(parsed.dreamForce as DreamForce)
        ? (parsed.dreamForce as DreamForce) : 'undecided',
      dreamPath: (['officer', 'soldier', 'undecided'] as const).includes(parsed.dreamPath as DreamPath)
        ? (parsed.dreamPath as DreamPath) : 'undecided',
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : '',
    };
  } catch {
    return null;
  }
}

export function saveProfile(profile: VisitorProfile, storage: Pick<Storage, 'setItem'> | undefined = safeStorage()): void {
  try { storage?.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* private mode: advice still shows this visit */ }
}

export function deleteProfile(storage: Pick<Storage, 'removeItem'> | undefined = safeStorage()): void {
  try { storage?.removeItem(PROFILE_KEY); } catch { /* ignore */ }
}

export function shouldAskProfile(
  now: number,
  storage: Pick<Storage, 'getItem'> | undefined = safeStorage(),
): boolean {
  if (loadProfile(storage)) return false;
  try {
    const dismissed = Number(storage?.getItem(PROFILE_DISMISSED_KEY));
    if (Number.isFinite(dismissed) && dismissed > 0) {
      return now - dismissed >= PROFILE_REMIND_AFTER_DAYS * 24 * 60 * 60 * 1000;
    }
  } catch { /* fall through */ }
  return true;
}

function numOrUndef(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function safeStorage(): Storage | undefined {
  try { return typeof window !== 'undefined' ? window.localStorage : undefined; } catch { return undefined; }
}

const FORCE_MATCH: Record<DreamForce, string | null> = {
  army: 'Bangladesh Army',
  navy: 'Bangladesh Navy',
  'air-force': 'Bangladesh Air Force',
  undecided: null,
};

/**
 * Advice matching uses ONLY the verified pathway records already on the
 * site (force, category, status, circular label, eligibility lines).
 * It never declares the visitor eligible or ineligible — exact rules
 * change per circular, so the official circular stays the authority.
 */
export function matchCareers(profile: VisitorProfile, careers: CareerPathway[]): CareerPathway[] {
  const force = FORCE_MATCH[profile.dreamForce];
  return careers
    .filter((c) => !force || c.force === force)
    .filter((c) => {
      if (profile.dreamPath === 'officer') return c.category === 'Commissioned Officer' || c.category === 'Specialist Entry';
      if (profile.dreamPath === 'soldier') return c.category === 'Soldier / Sailor / Airman';
      return true;
    })
    .sort((a, b) => statusRank(a.status) - statusRank(b.status));
}

function statusRank(status: CareerPathway['status']): number {
  return status === 'open' ? 0 : status === 'check-portal' ? 1 : 2;
}

/** Honest situation notes derived from the visitor's own answers. */
export function situationNotes(profile: VisitorProfile): { en: string; bn: string }[] {
  const notes: { en: string; bn: string }[] = [];
  if (profile.dreamPath === 'officer' && profile.education === 'ssc') {
    notes.push({
      en: 'Officer cadet pathways on this site list HSC / A-Level in their eligibility — finishing HSC strongly is your next step. Exact GPA and subject rules are in each official circular.',
      bn: 'এই সাইটের অফিসার ক্যাডেট পথগুলোতে যোগ্যতা হিসেবে HSC / A-Level আছে — ভালোভাবে HSC শেষ করাই আপনার পরের ধাপ। সঠিক GPA ও বিষয়ের নিয়ম প্রতিটি অফিসিয়াল বিজ্ঞপ্তিতে থাকে।',
    });
  }
  if (profile.dreamPath === 'officer' && profile.education === 'degree') {
    notes.push({
      en: 'With a degree, also look at Direct Entry / Short Service specialist pathways — they open by batch, so watch the official portal.',
      bn: 'ডিগ্রি থাকলে Direct Entry / Short Service বিশেষজ্ঞ পথগুলোও দেখুন — ব্যাচ অনুযায়ী খোলে, তাই অফিসিয়াল পোর্টালে নজর রাখুন।',
    });
  }
  if (profile.age !== undefined && profile.age < 16) {
    notes.push({
      en: 'You are early — use this time to learn the forces, keep studies strong and build fitness gradually. Age limits are fixed in each circular.',
      bn: 'আপনি এখনো আগেভাগে আছেন — এই সময়ে বাহিনীগুলোকে জানুন, পড়াশোনা শক্ত রাখুন, ধীরে ধীরে ফিটনেস গড়ুন। বয়সসীমা প্রতিটি বিজ্ঞপ্তিতে নির্ধারিত থাকে।',
    });
  }
  if (profile.heightCm === undefined && profile.weightKg === undefined) {
    notes.push({
      en: 'Height/weight standards differ by pathway and circular — they are shown on each career card; measure yourself before applying.',
      bn: 'উচ্চতা/ওজনের মান পথ ও বিজ্ঞপ্তি অনুযায়ী আলাদা — প্রতিটি ক্যারিয়ার কার্ডে দেওয়া আছে; আবেদনের আগে নিজে মেপে নিন।',
    });
  }
  return notes;
}
