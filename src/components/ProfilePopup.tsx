import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, UserRound, ShieldCheck, Pencil, Trash2, ExternalLink, Compass } from 'lucide-react';
import { useLang, t } from '../utils/i18n';
import { useShowcase } from '../context/ShowcaseContext';
import { ModalShell } from './ModalShell';
import {
  VisitorProfile, DreamForce, DreamPath, EducationLevel,
  PROFILE_DISMISSED_KEY, loadProfile, saveProfile, deleteProfile,
  shouldAskProfile, matchCareers, situationNotes,
  todayInDhaka, validateDob, parseDob, exactAge, ageFit, AgeFit,
  formatExactAge, formatDateParts, bnDigits, MAX_PROFILE_AGE_YEARS,
} from '../utils/profile';

/**
 * Visitor profile pop-up (owner-approved 23 Dec 2026).
 * No login, no account, no server — answers stay in this browser
 * (localStorage) and power honest, situation-based advice from the
 * verified careers data already on the site. Appears once after some
 * scrolling or ~45 seconds, never instantly, easy to close, and does
 * not nag again after dismissal (see PROFILE_REMIND_AFTER_DAYS).
 */
const TRIGGER_MS = 45_000;
const TRIGGER_SCROLL_PX = 1400;

type Step = 0 | 1 | 2 | 3; // 3 = advice result

export const ProfilePopup: React.FC = () => {
  const lang = useLang();
  const { careers, setActiveView } = useShowcase();
  const [profile, setProfile] = useState<VisitorProfile | null>(() => loadProfile());
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const askedRef = useRef(false);

  // Draft answers
  const [name, setName] = useState('');
  const [dobDay, setDobDay] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobYear, setDobYear] = useState('');
  const [legacyAge, setLegacyAge] = useState<number | undefined>(undefined);
  const today = useMemo(() => todayInDhaka(), []);
  const dobCheck = useMemo(
    () => validateDob(numOrNull(dobDay), numOrNull(dobMonth), numOrNull(dobYear), today),
    [dobDay, dobMonth, dobYear, today],
  );
  const [education, setEducation] = useState<EducationLevel>('hsc');
  const [gpa, setGpa] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [dreamForce, setDreamForce] = useState<DreamForce>('undecided');
  const [dreamPath, setDreamPath] = useState<DreamPath>('undecided');

  useEffect(() => {
    if (!shouldAskProfile(Date.now())) return;
    const fire = () => {
      if (askedRef.current) return;
      askedRef.current = true;
      setOpen(true);
    };
    const timer = window.setTimeout(fire, TRIGGER_MS);
    const main = document.getElementById('app-main');
    const onScroll = () => {
      const y = Math.max(main?.scrollTop ?? 0, window.scrollY);
      if (y > TRIGGER_SCROLL_PX) fire();
    };
    main?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      main?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const close = (rememberDismissal: boolean) => {
    setOpen(false);
    if (rememberDismissal && !profile) {
      try { window.localStorage.setItem(PROFILE_DISMISSED_KEY, String(Date.now())); } catch { /* ignore */ }
    }
  };

  const populateDraft = (p: VisitorProfile) => {
    setName(p.name);
    const dob = p.dob ? parseDob(p.dob) : null;
    setDobDay(dob ? String(dob.day) : '');
    setDobMonth(dob ? String(dob.month) : '');
    setDobYear(dob ? String(dob.year) : '');
    setLegacyAge(!dob ? p.age : undefined);
    setEducation(p.education); setGpa(p.gpa ? String(p.gpa) : '');
    setHeightCm(p.heightCm ? String(p.heightCm) : '');
    setWeightKg(p.weightKg ? String(p.weightKg) : '');
    setDreamForce(p.dreamForce); setDreamPath(p.dreamPath);
  };

  const openEditor = () => {
    if (profile) {
      populateDraft(profile);
      setStep(3);
    } else {
      setStep(0);
    }
    setOpen(true);
  };

  const finish = () => {
    if (!dobCheck.ok) { setStep(0); return; }
    const next: VisitorProfile = {
      name: name.trim(),
      dob: dobCheck.dob,
      // Keep age-in-years too, so an older cached version still reads it.
      age: dobCheck.age.years, education, gpa: num(gpa),
      heightCm: num(heightCm), weightKg: num(weightKg),
      dreamForce, dreamPath, savedAt: new Date().toISOString(),
    };
    saveProfile(next);
    setProfile(next);
    setStep(3);
  };

  const remove = () => {
    deleteProfile();
    setProfile(null);
    setStep(0);
    setOpen(false);
    try { window.localStorage.setItem(PROFILE_DISMISSED_KEY, String(Date.now())); } catch { /* ignore */ }
  };

  const matched = useMemo(() => (profile ? matchCareers(profile, careers) : []), [profile, careers]);
  const notes = useMemo(() => (profile ? situationNotes(profile, today) : []), [profile, today]);
  const profileAge = useMemo(
    () => (profile?.dob ? exactAge(profile.dob, today) : null),
    [profile, today],
  );

  const chip = (active: boolean) =>
    `min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold cursor-pointer transition-colors ${
      active
        ? 'border-[#c5a059] bg-[#c5a059]/15 text-[#e8cf9a]'
        : 'border-stone-700 bg-stone-900/60 text-stone-300 hover:border-stone-500'
    }`;
  const inputCls = 'w-full min-h-11 rounded-xl border border-stone-700 bg-stone-950/70 px-3 py-2 text-base text-stone-100 outline-none focus:border-[#c5a059]';
  const labelCls = 'block text-xs font-semibold uppercase tracking-wide text-stone-400 mb-1';

  return (
    <>
      {/* Small returning-visitor chip — beside, never replacing, existing UI */}
      {!open && (
        <button
          onClick={openEditor}
          className="fixed bottom-20 left-3 xl:bottom-5 sm:left-5 z-40 flex min-h-11 items-center gap-2 rounded-full border border-[#c5a059]/50 bg-[#070b09]/95 px-4 py-2 text-sm font-semibold text-[#e8cf9a] shadow-xl shadow-black/60 cursor-pointer"
          aria-label={t(lang, profile ? `My profile — ${profile.name}` : 'Create my profile for personal advice', profile ? `আমার প্রোফাইল — ${profile.name}` : 'ব্যক্তিগত পরামর্শের জন্য প্রোফাইল তৈরি করুন')}
        >
          <UserRound size={18} aria-hidden />
          {profile ? t(lang, `Hi, ${firstName(profile.name)}`, `হ্যালো, ${firstName(profile.name)}`) : t(lang, 'My profile', 'আমার প্রোফাইল')}
        </button>
      )}

      {open && (
        <ModalShell onClose={() => close(true)} label={t(lang, 'Your profile for personal advice', 'ব্যক্তিগত পরামর্শের জন্য আপনার প্রোফাইল')}>
          <div className="keep-dark relative w-[min(94vw,560px)] max-h-[92dvh] overflow-y-auto rounded-2xl border border-[#c5a059]/40 bg-[#0a100d] p-5 text-stone-100 shadow-2xl shadow-black/80">
            <button
              data-modal-close
              onClick={() => close(true)}
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-stone-700 text-stone-300 cursor-pointer"
              aria-label={t(lang, 'Close', 'বন্ধ করুন')}
            >
              <X size={20} aria-hidden />
            </button>

            {step < 3 && (
              <>
                <p className="text-xs font-bold uppercase tracking-widest text-[#c5a059]">
                  {t(lang, `Step ${step + 1} of 3 · No login`, `ধাপ ${step + 1} / ৩ · লগইন নেই`)}
                </p>
                <h2 className="mt-1 pr-12 text-xl font-bold">
                  {t(lang, 'Tell us a little — get advice for your situation', 'একটু বলুন — আপনার অবস্থা অনুযায়ী পরামর্শ পান')}
                </h2>
                <p className="mt-2 flex items-start gap-2 text-sm text-stone-400">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                  {t(lang,
                    'Your data — including your date of birth — stays on your phone (browser storage only). No login, no account, nothing is sent to a server. Edit or delete it anytime.',
                    'আপনার তথ্য — জন্মতারিখসহ — আপনার ফোনেই থাকে (শুধু ব্রাউজার স্টোরেজ)। লগইন নেই, অ্যাকাউন্ট নেই, সার্ভারে কিছু পাঠানো হয় না। যেকোনো সময় বদলাতে বা মুছতে পারবেন।')}
                </p>
                <div className="mt-3 flex gap-1.5" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[#c5a059]' : 'bg-stone-800'}`} />
                  ))}
                </div>
              </>
            )}

            {step === 0 && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className={labelCls} htmlFor="profile-name">{t(lang, 'Your name', 'আপনার নাম')}</label>
                  <input id="profile-name" data-autofocus className={inputCls} value={name}
                    onChange={(e) => setName(e.target.value)} maxLength={40}
                    placeholder={t(lang, 'e.g. Rahim', 'যেমন: রহিম')} autoComplete="given-name" />
                </div>
                <fieldset>
                  <legend className={labelCls}>
                    {t(lang, 'Date of birth — so your exact age can be identified', 'জন্মতারিখ — যাতে আপনার সঠিক বয়স জানা যায়')}
                  </legend>
                  {legacyAge !== undefined && (
                    <p className="mb-2 rounded-xl border border-amber-900/70 bg-amber-950/40 px-3 py-2 text-sm text-amber-200">
                      {t(lang,
                        `You saved only your age (${legacyAge} years) before. Please complete your date of birth — day, month and year.`,
                        `আগে শুধু বয়স (${bnDigits(legacyAge)} বছর) সংরক্ষণ করেছিলেন। অনুগ্রহ করে জন্মতারিখ সম্পূর্ণ করুন — দিন, মাস ও বছর।`)}
                    </p>
                  )}
                  <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2">
                    <div>
                      <label className={labelCls} htmlFor="profile-dob-day">{t(lang, 'Day', 'দিন')}</label>
                      <select id="profile-dob-day" className={inputCls} value={dobDay}
                        aria-invalid={dobCheck.ok ? undefined : true}
                        aria-describedby="profile-dob-feedback"
                        onChange={(e) => setDobDay(e.target.value)}>
                        <option value="">{t(lang, 'Day', 'দিন')}</option>
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>{lang === 'bn' ? bnDigits(d) : d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="profile-dob-month">{t(lang, 'Month', 'মাস')}</label>
                      <select id="profile-dob-month" className={inputCls} value={dobMonth}
                        aria-invalid={dobCheck.ok ? undefined : true}
                        aria-describedby="profile-dob-feedback"
                        onChange={(e) => setDobMonth(e.target.value)}>
                        <option value="">{t(lang, 'Month', 'মাস')}</option>
                        {MONTH_NAMES[lang].map((label, i) => (
                          <option key={label} value={i + 1}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="profile-dob-year">{t(lang, 'Year', 'বছর')}</label>
                      <select id="profile-dob-year" className={inputCls} value={dobYear}
                        aria-invalid={dobCheck.ok ? undefined : true}
                        aria-describedby="profile-dob-feedback"
                        onChange={(e) => setDobYear(e.target.value)}>
                        <option value="">{t(lang, 'Year', 'বছর')}</option>
                        {Array.from({ length: MAX_PROFILE_AGE_YEARS + 1 }, (_, i) => today.year - i).map((y) => (
                          <option key={y} value={y}>{lang === 'bn' ? bnDigits(y) : y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p id="profile-dob-feedback" aria-live="polite" className={`mt-2 text-sm ${dobCheck.ok ? 'text-emerald-300' : 'text-amber-200'}`}>
                    {dobCheck.ok
                      ? t(lang,
                          `Your exact age today (${formatDateParts(today, 'en')}, Dhaka): ${formatExactAge(dobCheck.age, 'en')}.`,
                          `আজ (${formatDateParts(today, 'bn')}, ঢাকা) আপনার সঠিক বয়স: ${formatExactAge(dobCheck.age, 'bn')}।`)
                      : dobErrorText(lang, dobCheck.reason)}
                  </p>
                </fieldset>
              </div>
            )}

            {step === 1 && (
              <div className="mt-4 space-y-4">
                <div>
                  <span className={labelCls}>{t(lang, 'Education', 'শিক্ষা')}</span>
                  <div className="flex flex-wrap gap-2">
                    {([['ssc', 'SSC'], ['hsc', 'HSC'], ['degree', t(lang, 'Degree', 'ডিগ্রি')], ['other', t(lang, 'Other', 'অন্যান্য')]] as [EducationLevel, string][]).map(([v, label]) => (
                      <button key={v} className={chip(education === v)} onClick={() => setEducation(v)} aria-pressed={education === v}>{label}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls} htmlFor="profile-gpa">GPA</label>
                    <input id="profile-gpa" className={inputCls} value={gpa} inputMode="decimal"
                      onChange={(e) => setGpa(e.target.value.replace(/[^0-9.]/g, '').slice(0, 4))} placeholder="4.50" />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="profile-height">{t(lang, 'Height cm (optional)', 'উচ্চতা সেমি (ঐচ্ছিক)')}</label>
                    <input id="profile-height" className={inputCls} value={heightCm} inputMode="numeric"
                      onChange={(e) => setHeightCm(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} placeholder="170" />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="profile-weight">{t(lang, 'Weight kg (optional)', 'ওজন কেজি (ঐচ্ছিক)')}</label>
                    <input id="profile-weight" className={inputCls} value={weightKg} inputMode="numeric"
                      onChange={(e) => setWeightKg(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} placeholder="62" />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mt-4 space-y-4">
                <div>
                  <span className={labelCls}>{t(lang, 'Which force do you dream of?', 'কোন বাহিনীর স্বপ্ন দেখেন?')}</span>
                  <div className="flex flex-wrap gap-2">
                    {([['army', t(lang, 'Army', 'সেনাবাহিনী')], ['navy', t(lang, 'Navy', 'নৌবাহিনী')], ['air-force', t(lang, 'Air Force', 'বিমান বাহিনী')], ['undecided', t(lang, 'Not decided', 'ঠিক করিনি')]] as [DreamForce, string][]).map(([v, label]) => (
                      <button key={v} className={chip(dreamForce === v)} onClick={() => setDreamForce(v)} aria-pressed={dreamForce === v}>{label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className={labelCls}>{t(lang, 'Which path?', 'কোন পথ?')}</span>
                  <div className="flex flex-wrap gap-2">
                    {([['officer', t(lang, 'Officer', 'অফিসার')], ['soldier', t(lang, 'Soldier / Sailor / Airman', 'সৈনিক / নাবিক / এয়ারম্যান')], ['undecided', t(lang, 'Not decided', 'ঠিক করিনি')]] as [DreamPath, string][]).map(([v, label]) => (
                      <button key={v} className={chip(dreamPath === v)} onClick={() => setDreamPath(v)} aria-pressed={dreamPath === v}>{label}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step < 3 && (
              <div className="mt-6 flex items-center justify-between gap-3">
                <button className="min-h-11 px-3 text-sm font-semibold text-stone-400 cursor-pointer"
                  onClick={() => (step === 0 ? close(true) : setStep((step - 1) as Step))}>
                  {step === 0 ? t(lang, 'Not now', 'এখন নয়') : t(lang, 'Back', 'পেছনে')}
                </button>
                <button
                  className="min-h-11 rounded-xl bg-[#c5a059] px-6 py-2 text-sm font-bold text-[#171207] disabled:opacity-40 cursor-pointer"
                  disabled={step === 0 && (!name.trim() || !dobCheck.ok)}
                  onClick={() => (step === 2 ? finish() : setStep((step + 1) as Step))}
                >
                  {step === 2 ? t(lang, 'Show my advice', 'আমার পরামর্শ দেখান') : t(lang, 'Next', 'পরের')}
                </button>
              </div>
            )}

            {step === 3 && profile && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#c5a059]">
                  {t(lang, 'Your personal advice · saved on this phone only', 'আপনার ব্যক্তিগত পরামর্শ · শুধু এই ফোনে সংরক্ষিত')}
                </p>
                <h2 className="mt-1 pr-12 text-xl font-bold">
                  {t(lang, `Assalamu alaikum, ${profile.name}`, `আসসালামু আলাইকুম, ${profile.name}`)}
                </h2>

                {profileAge && profile.dob ? (
                  <p className="mt-3 rounded-xl border border-[#c5a059]/40 bg-[#c5a059]/10 px-3 py-2 text-sm text-stone-200">
                    {t(lang,
                      `Your exact age today (${formatDateParts(today, 'en')}, Dhaka): ${formatExactAge(profileAge, 'en')} — born ${formatDateParts(parseDob(profile.dob)!, 'en')}. Age fit below uses this exact age against each pathway's stated age rule.`,
                      `আজ (${formatDateParts(today, 'bn')}, ঢাকা) আপনার সঠিক বয়স: ${formatExactAge(profileAge, 'bn')} — জন্ম ${formatDateParts(parseDob(profile.dob)!, 'bn')}। নিচের বয়স-মিল এই সঠিক বয়স দিয়েই প্রতিটি পথের উল্লিখিত বয়সের নিয়মের সঙ্গে মেলানো হয়েছে।`)}
                  </p>
                ) : (
                  <div className="mt-3 rounded-xl border border-amber-900/70 bg-amber-950/40 px-3 py-2 text-sm text-amber-200">
                    <p>{t(lang,
                      'Your saved profile has no date of birth yet, so exact age fit cannot be identified. Complete it to see how your exact age compares with each stated age rule.',
                      'আপনার সংরক্ষিত প্রোফাইলে এখনো জন্মতারিখ নেই, তাই সঠিক বয়সের মিল জানা যাচ্ছে না। সম্পূর্ণ করুন, তাহলে প্রতিটি উল্লিখিত বয়সের নিয়মের সঙ্গে আপনার সঠিক বয়স মেলানো যাবে।')}</p>
                    <button className="mt-2 min-h-11 rounded-xl bg-[#c5a059] px-4 py-2 text-sm font-bold text-[#171207] cursor-pointer"
                      onClick={() => { populateDraft(profile); setStep(0); }}>
                      {t(lang, 'Add my date of birth', 'আমার জন্মতারিখ যোগ করুন')}
                    </button>
                  </div>
                )}

                {notes.map((n, i) => (
                  <p key={i} className="mt-3 rounded-xl border border-stone-800 bg-stone-900/50 px-3 py-2 text-sm text-stone-300">
                    {t(lang, n.en, n.bn)}
                  </p>
                ))}

                <h3 className="mt-4 text-sm font-bold uppercase tracking-wide text-stone-300">
                  {t(lang, 'Pathways for your dream — honest status', 'আপনার স্বপ্নের পথ — সৎ অবস্থা')}
                </h3>
                <ul className="mt-2 space-y-2">
                  {matched.map((c) => (
                    <li key={c.id} className="rounded-xl border border-stone-800 bg-stone-900/50 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-stone-100">{c.title}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${statusCls(c.status)}`}>
                          {statusLabel(lang, c.status)}
                        </span>
                      </div>
                      {c.circularLabel && <p className="mt-1 text-xs text-stone-400">{c.circularLabel}</p>}
                      <p className="mt-1 text-xs text-stone-500">
                        {t(lang, 'Eligibility (from site record): ', 'যোগ্যতা (সাইটের রেকর্ড থেকে): ')}{c.eligibilityEducation[0]}
                      </p>
                      <AgeFitBlock lang={lang} fit={ageFit(profile, c, today)} today={today}
                        source={c.source} lastVerified={c.lastVerified} />
                      <a href={c.officialPortalUrl} target="_blank" rel="noopener noreferrer"
                        className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#e8cf9a]">
                        {t(lang, 'Official portal — watch this circular', 'অফিসিয়াল পোর্টাল — এই বিজ্ঞপ্তিতে নজর রাখুন')}
                        <ExternalLink size={14} aria-hidden />
                      </a>
                    </li>
                  ))}
                  {matched.length === 0 && (
                    <li className="text-sm text-stone-400">
                      {t(lang, 'No pathway matches that exact combination yet — explore all careers.', 'এই নির্দিষ্ট সমন্বয়ের পথ এখনো নেই — সব ক্যারিয়ার দেখুন।')}
                    </li>
                  )}
                </ul>
                <p className="mt-2 text-xs text-stone-500">
                  {t(lang,
                    'Open application windows re-checked 23 Dec 2026 (BNA Officer Cadet to 7 Jan 2027, 96 BAFA to 6 Apr 2027, Sainik to 31 Jan 2027). Exact age/GPA/height rules change per circular — the official circular is the final authority, not this advice.',
                    'খোলা আবেদনের সময় ২৩ ডিসেম্বর ২০২৬ আবার যাচাই করা (BNA অফিসার ক্যাডেট ৭ জানুয়ারি ২০২৭, 96 BAFA ৬ এপ্রিল ২০২৭, সৈনিক ৩১ জানুয়ারি ২০২৭ পর্যন্ত)। সঠিক বয়স/GPA/উচ্চতার নিয়ম বিজ্ঞপ্তি অনুযায়ী বদলায় — অফিসিয়াল বিজ্ঞপ্তিই চূড়ান্ত, এই পরামর্শ নয়।')}
                </p>

                <h3 className="mt-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-stone-300">
                  <Compass size={16} aria-hidden /> {t(lang, 'Recommended next steps', 'প্রস্তাবিত পরের ধাপ')}
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className={chip(false)} onClick={() => { close(false); setActiveView('careers'); }}>
                    {t(lang, 'Careers & circulars', 'ক্যারিয়ার ও বিজ্ঞপ্তি')}
                  </button>
                  <button className={chip(false)} onClick={() => { close(false); setActiveView('explore'); }}>
                    {t(lang, 'Explore the forces', 'বাহিনীগুলো জানুন')}
                  </button>
                  <button className={chip(false)} onClick={() => { close(false); setActiveView('ranks'); }}>
                    {t(lang, 'Ranks', 'পদমর্যাদা')}
                  </button>
                  {profile.dreamPath === 'officer' && (
                    <a className={chip(false) + ' inline-flex items-center'} href="https://issbbro-three.vercel.app/" target="_blank" rel="noopener noreferrer">
                      {t(lang, 'Prepare with ISSB Bro', 'ISSB Bro দিয়ে প্রস্তুতি নিন')}
                    </a>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-stone-800 pt-4">
                  <button className="flex min-h-11 items-center gap-2 rounded-xl border border-stone-700 px-4 py-2 text-sm font-semibold cursor-pointer"
                    onClick={() => { populateDraft(profile); setStep(0); }}>
                    <Pencil size={16} aria-hidden /> {t(lang, 'Edit profile', 'প্রোফাইল বদলান')}
                  </button>
                  <button className="flex min-h-11 items-center gap-2 rounded-xl border border-red-900 px-4 py-2 text-sm font-semibold text-red-300 cursor-pointer"
                    onClick={remove}>
                    <Trash2 size={16} aria-hidden /> {t(lang, 'Delete my data', 'আমার তথ্য মুছুন')}
                  </button>
                  <button className="min-h-11 rounded-xl bg-[#c5a059] px-6 py-2 text-sm font-bold text-[#171207] cursor-pointer"
                    onClick={() => close(false)}>
                    {t(lang, 'Done', 'সম্পন্ন')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </ModalShell>
      )}
    </>
  );
};

function num(v: string): number | undefined {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}
function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
function statusCls(status: string | undefined): string {
  if (status === 'open') return 'bg-emerald-900/70 text-emerald-200';
  if (status === 'check-portal') return 'bg-amber-900/70 text-amber-200';
  return 'bg-stone-800 text-stone-400';
}
function statusLabel(lang: 'en' | 'bn', status: string | undefined): string {
  if (status === 'open') return t(lang, 'Open now', 'এখন খোলা');
  if (status === 'check-portal') return t(lang, 'Check portal', 'পোর্টালে দেখুন');
  return t(lang, 'Closed — watch next', 'বন্ধ — পরেরটিতে নজর রাখুন');
}

const MONTH_NAMES: Record<'en' | 'bn', string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
};

function numOrNull(v: string): number | null {
  const n = Number(v);
  return v !== '' && Number.isFinite(n) ? n : null;
}

function dobErrorText(lang: 'en' | 'bn', reason: 'incomplete' | 'invalid-date' | 'future' | 'too-old'): string {
  switch (reason) {
    case 'invalid-date':
      return t(lang, 'That date does not exist — please check the day and month (for example, February has no 30th).',
        'এই তারিখটির অস্তিত্ব নেই — দিন ও মাস যাচাই করুন (যেমন ফেব্রুয়ারিতে ৩০ তারিখ নেই)।');
    case 'future':
      return t(lang, 'Date of birth cannot be in the future — please check it.',
        'জন্মতারিখ ভবিষ্যতে হতে পারে না — অনুগ্রহ করে যাচাই করুন।');
    case 'too-old':
      return t(lang, 'That year looks too far back — please check your birth year.',
        'এই বছরটি অনেক পেছনে মনে হচ্ছে — জন্মবছর যাচাই করুন।');
    default:
      return t(lang, 'Choose your birth day, month and year — age in years alone cannot show how close you are to an age limit.',
        'জন্মের দিন, মাস ও বছর বেছে নিন — শুধু বছরে বয়স দিয়ে বয়সসীমার কত কাছে আছেন তা বোঝা যায় না।');
  }
}

/**
 * Per-pathway age fit. Only an explicit as-of date in the site record can
 * produce within/below/above; every other case says "cannot confirm"
 * plainly and points to the official circular. Never an eligibility verdict.
 */
function AgeFitBlock({ lang, fit, today, source, lastVerified }: {
  lang: 'en' | 'bn';
  fit: AgeFit;
  today: { year: number; month: number; day: number };
  source?: string;
  lastVerified?: string;
}) {
  const rule = fit.rule;
  const badgeCls =
    fit.status === 'within' ? 'bg-emerald-900/70 text-emerald-200'
    : fit.status === 'below' ? 'bg-sky-900/70 text-sky-200'
    : fit.status === 'above' ? 'bg-red-900/70 text-red-200'
    : 'bg-amber-900/70 text-amber-200';
  const badge =
    fit.status === 'within' ? t(lang, 'Age: within stated range', 'বয়স: উল্লিখিত সীমার মধ্যে')
    : fit.status === 'below' ? t(lang, 'Age: below stated minimum', 'বয়স: উল্লিখিত সর্বনিম্নের নিচে')
    : fit.status === 'above' ? t(lang, 'Age: above stated maximum', 'বয়স: উল্লিখিত সর্বোচ্চের উপরে')
    : t(lang, 'Age: cannot confirm — check circular', 'বয়স: নিশ্চিত করা যাচ্ছে না — বিজ্ঞপ্তি দেখুন');

  const num = (n: number) => (lang === 'bn' ? bnDigits(n) : String(n));
  const range = rule
    ? rule.minYears !== undefined && rule.maxYears !== undefined
      ? t(lang, `${rule.minYears}–${rule.maxYears} years`, `${num(rule.minYears)}–${num(rule.maxYears)} বছর`)
      : rule.maxYears !== undefined
        ? t(lang, `maximum ${rule.maxYears} years`, `সর্বোচ্চ ${num(rule.maxYears)} বছর`)
        : t(lang, `minimum ${rule.minYears} years`, `সর্বনিম্ন ${num(rule.minYears ?? 0)} বছর`)
    : null;

  const lines: string[] = [];
  if (!rule) {
    lines.push(t(lang,
      'No age figure is stated in this site record — the exact age rule is only in the official circular.',
      'এই সাইটের রেকর্ডে বয়সের কোনো সংখ্যা উল্লেখ নেই — সঠিক বয়সের নিয়ম শুধু অফিসিয়াল বিজ্ঞপ্তিতেই আছে।'));
  } else if (rule.basis === 'explicit-date' && rule.asOf) {
    lines.push(t(lang,
      `Stated age rule: ${range} as of ${formatDateParts(rule.asOf, 'en')}${rule.note ? ` (${rule.note})` : ''}.`,
      `উল্লিখিত বয়সের নিয়ম: ${formatDateParts(rule.asOf, 'bn')} তারিখে ${range}${rule.note ? ` (${rule.note})` : ''}।`));
    if (fit.ageAtAsOf) {
      lines.push(t(lang,
        `Your exact age on that date: ${formatExactAge(fit.ageAtAsOf, 'en')}.`,
        `ওই তারিখে আপনার সঠিক বয়স: ${formatExactAge(fit.ageAtAsOf, 'bn')}।`));
    }
    if (fit.status === 'below' && fit.reachesMinOn) {
      lines.push(t(lang,
        `You reach the stated minimum on ${formatDateParts(fit.reachesMinOn, 'en')}.`,
        `উল্লিখিত সর্বনিম্ন বয়সে পৌঁছাবেন ${formatDateParts(fit.reachesMinOn, 'bn')} তারিখে।`));
    }
    if (fit.reason === 'max-boundary-wording') {
      lines.push(t(lang,
        'Your completed years equal the stated maximum but your exact age is past it — circulars word this boundary differently, so check the official circular wording.',
        'আপনার পূর্ণ বছর উল্লিখিত সর্বোচ্চের সমান, কিন্তু সঠিক বয়স তার বেশি — বিজ্ঞপ্তিতে এই সীমার ভাষা ভিন্ন হতে পারে, তাই অফিসিয়াল বিজ্ঞপ্তির ভাষা দেখুন।'));
    }
  } else {
    const basisText =
      rule.basis === 'entry-date-unknown'
        ? t(lang, 'at date of entry — that date is not in the site record', 'প্রবেশের তারিখে — সেই তারিখ সাইটের রেকর্ডে নেই')
        : rule.basis === 'typically'
          ? t(lang, '“typically”, on date of enrollment — not a fixed rule', '“সাধারণত”, তালিকাভুক্তির তারিখে — নির্দিষ্ট নিয়ম নয়')
          : t(lang, 'with no as-of date in the site record', 'সাইটের রেকর্ডে কোনো হিসাবের তারিখ ছাড়া');
    lines.push(t(lang,
      `Stated age rule: ${range} ${basisText}${rule.note ? ` (${rule.note})` : ''}. So a fit cannot be confirmed from today alone — check the official circular.`,
      `উল্লিখিত বয়সের নিয়ম: ${range}, ${basisText}${rule.note ? ` (${rule.note})` : ''}। তাই শুধু আজকের বয়স দিয়ে মিল নিশ্চিত করা যায় না — অফিসিয়াল বিজ্ঞপ্তি দেখুন।`));
  }
  if (fit.ageToday) {
    lines.push(t(lang,
      `Your exact age today (${formatDateParts(today, 'en')}, Dhaka): ${formatExactAge(fit.ageToday, 'en')}.`,
      `আজ (${formatDateParts(today, 'bn')}, ঢাকা) আপনার সঠিক বয়স: ${formatExactAge(fit.ageToday, 'bn')}।`));
  } else if (fit.reason === 'no-dob') {
    lines.push(t(lang,
      'Add your date of birth (Edit profile) to identify your exact age against this rule.',
      'এই নিয়মের সঙ্গে সঠিক বয়স মেলাতে জন্মতারিখ যোগ করুন (প্রোফাইল বদলান)।'));
  }

  return (
    <div className="mt-2 rounded-lg border border-stone-800 bg-stone-950/50 px-2.5 py-2">
      <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeCls}`}>{badge}</span>
      {lines.map((line, i) => (
        <p key={i} className="mt-1 text-xs text-stone-400">{line}</p>
      ))}
      {(source || lastVerified) && (
        <p className="mt-1 text-[11px] text-stone-500">
          {t(lang, 'Age rule source: ', 'বয়সের নিয়মের উৎস: ')}{source}
          {lastVerified ? t(lang, ` · last verified ${lastVerified}`, ` · শেষ যাচাই ${bnDigits(lastVerified)}`) : ''}
        </p>
      )}
    </div>
  );
}
