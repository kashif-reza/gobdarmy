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
  /** Date of birth, ISO `YYYY-MM-DD`. localStorage only, never sent anywhere. */
  dob?: string;
  /** Legacy age-in-years from the first version; kept for graceful migration. */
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
      // Invalid stored DOB is dropped, never breaks the rest of the profile.
      dob: typeof parsed.dob === 'string' && parseDob(parsed.dob) ? parsed.dob : undefined,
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
export function situationNotes(profile: VisitorProfile, today: DateParts = todayInDhaka()): { en: string; bn: string }[] {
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
  const exactYears = profile.dob ? exactAge(profile.dob, today)?.years : undefined;
  const knownYears = exactYears ?? profile.age;
  if (!profile.dob && profile.age !== undefined) {
    notes.push({
      en: `You saved only your age (${profile.age} years) before. Add your date of birth (day, month, year) in Edit profile so your exact age can be identified against each pathway's stated age rule.`,
      bn: `আগে শুধু বয়স (${bnDigits(profile.age)} বছর) সংরক্ষণ করেছিলেন। Edit profile-এ জন্মতারিখ (দিন, মাস, বছর) যোগ করুন, যাতে প্রতিটি পথের বয়সের নিয়মের সঙ্গে আপনার সঠিক বয়স মেলানো যায়।`,
    });
  }
  if (knownYears !== undefined && knownYears < 16) {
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

/* ------------------------------------------------------------------ */
/* Date of birth + exact age (owner revision, 23 Dec 2026)            */
/* Age in years alone cannot identify eligibility near a limit, so    */
/* the profile now asks day/month/year and computes exact age         */
/* (years + months + days) as of today in Asia/Dhaka. Age fit is     */
/* judged ONLY against age rules already stated in the site careers   */
/* data, and only when the rule's as-of date is explicit — otherwise  */
/* the honest answer is "cannot confirm, check the official circular".*/
/* ------------------------------------------------------------------ */

export interface DateParts { year: number; month: number; day: number }
export interface ExactAge { years: number; months: number; days: number }

/** Today's calendar date in Asia/Dhaka, regardless of device timezone. */
export function todayInDhaka(now: Date = new Date()): DateParts {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}

export function isRealDate(p: DateParts): boolean {
  return Number.isInteger(p.year) && p.month >= 1 && p.month <= 12
    && p.day >= 1 && p.day <= daysInMonth(p.year, p.month);
}

/** Strict `YYYY-MM-DD` parse; null for anything that is not a real date. */
export function parseDob(iso: string): DateParts | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const p = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  return isRealDate(p) ? p : null;
}

export function toIsoDate(p: DateParts): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

function compareDates(a: DateParts, b: DateParts): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

/** Add months, clamping the day to the target month (31 Jan + 1mo = 28/29 Feb). */
export function addMonthsClamped(p: DateParts, months: number): DateParts {
  const total = (p.year * 12 + (p.month - 1)) + months;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return { year, month, day: Math.min(p.day, daysInMonth(year, month)) };
}

function diffDays(from: DateParts, to: DateParts): number {
  const ms = Date.UTC(to.year, to.month - 1, to.day) - Date.UTC(from.year, from.month - 1, from.day);
  return Math.round(ms / 86_400_000);
}

/**
 * Exact calendar age on `on`. Month-end birthdays clamp (born 31 Jan is
 * 1 month old on 28 Feb; born 29 Feb turns a year older on 28 Feb in
 * non-leap years). Null when `on` is before the date of birth.
 */
export function exactAge(dob: string | DateParts, on: DateParts): ExactAge | null {
  const birth = typeof dob === 'string' ? parseDob(dob) : (isRealDate(dob) ? dob : null);
  if (!birth || compareDates(on, birth) < 0) return null;
  let totalMonths = (on.year - birth.year) * 12 + (on.month - birth.month);
  if (compareDates(addMonthsClamped(birth, totalMonths), on) > 0) totalMonths -= 1;
  const anchor = addMonthsClamped(birth, totalMonths);
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: diffDays(anchor, on),
  };
}

export type DobValidation =
  | { ok: true; dob: string; age: ExactAge }
  | { ok: false; reason: 'incomplete' | 'invalid-date' | 'future' | 'too-old' };

/** Oldest plausible visitor DOB; beyond this we ask them to re-check the year. */
export const MAX_PROFILE_AGE_YEARS = 80;

export function validateDob(
  day: number | null, month: number | null, year: number | null,
  today: DateParts = todayInDhaka(),
): DobValidation {
  if (!day || !month || !year) return { ok: false, reason: 'incomplete' };
  const p = { year, month, day };
  if (!isRealDate(p)) return { ok: false, reason: 'invalid-date' };
  if (compareDates(p, today) > 0) return { ok: false, reason: 'future' };
  const age = exactAge(p, today);
  if (!age || age.years > MAX_PROFILE_AGE_YEARS) return { ok: false, reason: 'too-old' };
  return { ok: true, dob: toIsoDate(p), age };
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export function bnDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatExactAge(age: ExactAge, lang: 'en' | 'bn'): string {
  if (lang === 'bn') {
    return `${bnDigits(age.years)} বছর ${bnDigits(age.months)} মাস ${bnDigits(age.days)} দিন`;
  }
  return `${age.years} years ${age.months} months ${age.days} days`;
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

export function formatDateParts(p: DateParts, lang: 'en' | 'bn'): string {
  if (lang === 'bn') return `${bnDigits(p.day)} ${MONTHS_BN[p.month - 1]} ${bnDigits(p.year)}`;
  return `${p.day} ${MONTHS_EN[p.month - 1]} ${p.year}`;
}

/* ---------------- Age rules already stated in careers data ---------------- */

export interface AgeRule {
  minYears?: number;
  maxYears?: number;
  /** Explicit as-of date from the record, when it states one. */
  asOf?: DateParts;
  /**
   * explicit-date: as-of date is stated, so exact age can be compared.
   * entry-date-unknown / typically / unknown-basis: figures exist but the
   * date or certainty does not — never declare a fit from these alone.
   */
  basis: 'explicit-date' | 'entry-date-unknown' | 'typically' | 'unknown-basis';
  /** The exact line from the site record the rule was read from. */
  raw: string;
  /** Extra qualifier from the same line (serving personnel, relaxation…). */
  note?: string;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

/**
 * Read an age rule ONLY from text already in the verified careers record
 * (eligibility lines / ageRequirement). Most pathways deliberately state
 * no figure ("see official circular") — those return null, not a guess.
 */
export function parseAgeRule(career: CareerPathway): AgeRule | null {
  const lines = [...(career.eligibilityEducation ?? []), career.ageRequirement ?? ''];
  for (const raw of lines) {
    let m = /Age\s+(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s+years\s+as of\s+(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/i.exec(raw);
    if (m && MONTH_INDEX[m[4].toLowerCase()]) {
      const serving = /\((\d+)\s*[–-]\s*(\d+)\s+for serving personnel\)/i.exec(raw);
      return {
        minYears: Number(m[1]), maxYears: Number(m[2]),
        asOf: { day: Number(m[3]), month: MONTH_INDEX[m[4].toLowerCase()], year: Number(m[5]) },
        basis: 'explicit-date', raw,
        note: serving ? `${serving[1]}–${serving[2]} for serving personnel` : undefined,
      };
    }
    m = /Age\s+(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s+years\s+at date of entry/i.exec(raw);
    if (m) {
      const relaxed = /relaxed to\s+(\d+)\s+for the\s+([^)]+)\)/i.exec(raw);
      return {
        minYears: Number(m[1]), maxYears: Number(m[2]),
        basis: 'entry-date-unknown', raw,
        note: relaxed ? `relaxed to ${relaxed[1]} for the ${relaxed[2].trim()}` : undefined,
      };
    }
    m = /Maximum age typically up to\s+(\d+(?:\.\d+)?)\s+years/i.exec(raw);
    if (m) {
      return { maxYears: Number(m[1]), basis: 'typically', raw };
    }
    m = /Age\s+(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s+years/i.exec(raw);
    if (m) {
      return { minYears: Number(m[1]), maxYears: Number(m[2]), basis: 'unknown-basis', raw };
    }
  }
  return null;
}

export type AgeFitStatus = 'within' | 'below' | 'above' | 'cannot-confirm';

export interface AgeFit {
  status: AgeFitStatus;
  reason: 'explicit-date' | 'no-dob' | 'no-rule-in-record' | 'basis-uncertain' | 'max-boundary-wording';
  rule: AgeRule | null;
  ageToday: ExactAge | null;
  /** Exact age on the rule's as-of date, when that date is explicit. */
  ageAtAsOf?: ExactAge | null;
  /** Date the visitor reaches the stated minimum, when below it. */
  reachesMinOn?: DateParts;
}

/**
 * Age fit against the stated rule only — this is NOT an eligibility
 * declaration (education, GPA, medical, marital status and the circular
 * itself still decide). Anything uncertain returns 'cannot-confirm'.
 */
export function ageFit(
  profile: Pick<VisitorProfile, 'dob'>,
  career: CareerPathway,
  today: DateParts = todayInDhaka(),
): AgeFit {
  const rule = parseAgeRule(career);
  const birth = profile.dob ? parseDob(profile.dob) : null;
  const ageToday = birth ? exactAge(birth, today) : null;
  if (!birth) return { status: 'cannot-confirm', reason: 'no-dob', rule, ageToday };
  if (!rule) return { status: 'cannot-confirm', reason: 'no-rule-in-record', rule, ageToday };
  if (rule.basis !== 'explicit-date' || !rule.asOf) {
    return { status: 'cannot-confirm', reason: 'basis-uncertain', rule, ageToday };
  }
  const asOf = rule.asOf;
  const ageAtAsOf = exactAge(birth, asOf);
  if (rule.minYears !== undefined) {
    const minMonths = Math.round(rule.minYears * 12);
    if (Math.abs(rule.minYears * 12 - minMonths) > 1e-9) {
      return { status: 'cannot-confirm', reason: 'basis-uncertain', rule, ageToday, ageAtAsOf };
    }
    const reachesMinOn = addMonthsClamped(birth, minMonths);
    if (compareDates(asOf, reachesMinOn) < 0) {
      return { status: 'below', reason: 'explicit-date', rule, ageToday, ageAtAsOf, reachesMinOn };
    }
  }
  if (rule.maxYears !== undefined) {
    const maxDate = addMonthsClamped(birth, Math.round(rule.maxYears * 12));
    const overDate = addMonthsClamped(birth, Math.round((rule.maxYears + 1) * 12));
    if (compareDates(asOf, overDate) >= 0) {
      return { status: 'above', reason: 'explicit-date', rule, ageToday, ageAtAsOf };
    }
    if (compareDates(asOf, maxDate) > 0) {
      // Completed years still equal the maximum, but exact age is past it.
      // Circulars word this boundary differently — do not guess.
      return { status: 'cannot-confirm', reason: 'max-boundary-wording', rule, ageToday, ageAtAsOf };
    }
  }
  return { status: 'within', reason: 'explicit-date', rule, ageToday, ageAtAsOf };
}
