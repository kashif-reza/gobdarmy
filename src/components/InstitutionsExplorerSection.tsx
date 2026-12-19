import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Search, MapPin, ExternalLink, ShieldCheck, Landmark, Pause, Play, RotateCcw, Crosshair } from 'lucide-react';
import { RADAR_SWEEP_PERIOD_SECONDS, radarSpotPulseDelaySeconds } from './radarSweep';

const InfrastructureRadarCanvas = lazy(() => import('./InfrastructureRadarCanvas'));
import { useLang, t } from '../utils/i18n';
import {
  INSTITUTIONS,
  type InstitutionRecord,
  type InstitutionService,
  type InstitutionCategory,
  type BroadRegion,
} from '../data/institutionsData';

/**
 * Bangladesh Armed Forces infrastructure explorer in the dashboard radar
 * box: a continuously sweeping educational 3D radar with every institution
 * spot clickable. Spots are clustered by broad division/area only and are
 * NOT precise locations. Not a facility locator, not live tracking.
 */

const SERVICES: { id: InstitutionService | 'all'; en: string; bn: string }[] = [
  { id: 'all', en: 'All', bn: 'সব' },
  { id: 'army', en: 'Army', bn: 'সেনাবাহিনী' },
  { id: 'navy', en: 'Navy', bn: 'নৌবাহিনী' },
  { id: 'air-force', en: 'Air Force', bn: 'বিমান বাহিনী' },
  { id: 'joint', en: 'Joint', bn: 'যৌথ' },
];

const CATEGORIES: { id: InstitutionCategory | 'all'; en: string; bn: string }[] = [
  { id: 'all', en: 'All categories', bn: 'সব বিভাগ' },
  { id: 'education-training', en: 'Education & Training', bn: 'শিক্ষা ও প্রশিক্ষণ' },
  { id: 'issb-selection', en: 'ISSB Selection', bn: 'ISSB নির্বাচন' },
  { id: 'medical-welfare', en: 'Medical & Welfare', bn: 'চিকিৎসা ও কল্যাণ' },
  { id: 'museum-heritage', en: 'Museum & Heritage', bn: 'জাদুঘর ও ঐতিহ্য' },
  { id: 'recruitment', en: 'Recruitment', bn: 'নিয়োগ' },
  { id: 'cantonment-presence', en: 'Cantonment & Presence', bn: 'সেনানিবাস ও উপস্থিতি' },
];

/** Schematic anchors (% of panel) — broad division position only. */
const REGIONS: { id: BroadRegion; en: string; bn: string; x: number; y: number }[] = [
  { id: 'rangpur', en: 'Rangpur', bn: 'রংপুর', x: 25, y: 16 },
  { id: 'rajshahi', en: 'Rajshahi', bn: 'রাজশাহী', x: 26, y: 36 },
  { id: 'mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ', x: 60, y: 23 },
  { id: 'sylhet', en: 'Sylhet', bn: 'সিলেট', x: 80, y: 29 },
  { id: 'dhaka', en: 'Dhaka', bn: 'ঢাকা', x: 52, y: 49 },
  { id: 'khulna', en: 'Khulna', bn: 'খুলনা', x: 28, y: 65 },
  { id: 'barishal', en: 'Barishal', bn: 'বরিশাল', x: 52, y: 74 },
  { id: 'chattogram', en: 'Chattogram', bn: 'চট্টগ্রাম', x: 80, y: 66 },
  { id: 'nationwide-online', en: 'Nationwide / Online', bn: 'সারাদেশ / অনলাইন', x: 50, y: 88 },
];

const ACCESS_LABEL: Record<InstitutionRecord['publicAccessibility'], { en: string; bn: string }> = {
  'publicly-accessible': { en: 'Publicly accessible', bn: 'জনসাধারণের জন্য উন্মুক্ত' },
  restricted: { en: 'Restricted', bn: 'সীমাবদ্ধ প্রবেশ' },
  'appointment-required': { en: 'By call-up / appointment', bn: 'ডাক/অ্যাপয়েন্টমেন্ট অনুযায়ী' },
  unknown: { en: 'Public access unknown', bn: 'জনপ্রবেশ অজানা' },
  'not-applicable': { en: 'Online service', bn: 'অনলাইন সেবা' },
};

const SERVICE_DOT: Record<string, string> = {
  army: 'bg-emerald-400',
  navy: 'bg-sky-400',
  'air-force': 'bg-violet-400',
  joint: 'bg-amber-300',
};

const chip = (active: boolean) =>
  `min-h-11 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] ${
    active
      ? 'bg-[#c5a059] text-stone-950 border-[#c5a059]'
      : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-[#c5a059]/60 hover:text-white'
  }`;

const PAGE = 12;

export const InstitutionsExplorerSection: React.FC = () => {
  const lang = useLang();
  const [query, setQuery] = useState('');
  const [service, setService] = useState<InstitutionService | 'all'>('all');
  const [category, setCategory] = useState<InstitutionCategory | 'all'>('all');
  const [region, setRegion] = useState<BroadRegion | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>('issb');
  const [shown, setShown] = useState(PAGE);
  const detailRef = useRef<HTMLDivElement>(null);
  const radarRef = useRef<HTMLDivElement>(null);
  const [radarInView, setRadarInView] = useState(true);
  const [sweepPaused, setSweepPaused] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [sweepSpeed, setSweepSpeed] = useState(1);
  const [resetSignal, setResetSignal] = useState(0);

  // Pause the sweep (canvas + spot pulses) while the box is off-screen.
  useEffect(() => {
    const el = radarRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setRadarInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INSTITUTIONS.filter((r) => {
      if (service !== 'all' && r.service !== service) return false;
      if (category !== 'all' && r.category !== category) return false;
      if (region !== 'all' && r.region !== region) return false;
      if (!q) return true;
      const hay = [r.officialName, r.nameBn, ...r.alternativeNames, r.shortDescription, r.shortDescriptionBn, r.districtOrBroadArea ?? '']
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [query, service, category, region]);

  useEffect(() => setShown(PAGE), [query, service, category, region]);

  const selected = INSTITUTIONS.find((r) => r.id === selectedId) ?? filtered[0] ?? INSTITUTIONS[0];
  const regionLabel = (id: BroadRegion) => REGIONS.find((x) => x.id === id);
  const serviceLabel = (id: string) => SERVICES.find((s) => s.id === id);
  const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id);

  /** Deterministic cluster offsets around each broad-region anchor. */
  const spots = useMemo(() => {
    const perRegion = new Map<string, number>();
    return filtered.map((r) => {
      const i = perRegion.get(r.region) ?? 0;
      perRegion.set(r.region, i + 1);
      const anchor = REGIONS.find((x) => x.id === r.region) ?? REGIONS[4];
      const angle = i * 2.39996; // golden angle spread
      const radius = i === 0 ? 0 : Math.min(14, 2.4 * Math.sqrt(i)); // tight cluster: 125 spots, densest region 38
      return {
        record: r,
        x: Math.min(96, Math.max(4, anchor.x + Math.cos(angle) * radius)),
        y: Math.min(97, Math.max(3, anchor.y + Math.sin(angle) * radius * 0.9)),
      };
    });
  }, [filtered]);

  const selectFromCard = (id: string) => {
    setSelectedId(id);
    requestAnimationFrame(() =>
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4">
      <section
        id="institutions-explorer"
        aria-label={t(lang, 'Bangladesh Armed Forces infrastructure explorer', 'বাংলাদেশ সশস্ত্র বাহিনীর অবকাঠামো এক্সপ্লোরার')}
        className="rounded-3xl border border-emerald-900/70 bg-gradient-to-b from-[#0c1610] to-[#070b09] shadow-2xl p-4 sm:p-6 space-y-5"
      >
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-950 border border-amber-700/70 px-3 py-1 text-[11px] font-bold text-amber-200">
              ⚠ {t(lang, 'Under update — dataset incomplete, will be completed', 'আপডেট চলছে — তথ্যভাণ্ডার অসম্পূর্ণ, সম্পূর্ণ করা হবে')}
            </span>
            <span className="text-[11px] font-mono text-stone-500">
              {INSTITUTIONS.length} {t(lang, 'publicly documented institutions', 'টি প্রকাশ্যে নথিভুক্ত প্রতিষ্ঠান')}
            </span>
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold text-stone-100 leading-tight">
            {t(lang, 'Armed Forces Infrastructure Explorer', 'সশস্ত্র বাহিনীর অবকাঠামো এক্সপ্লোরার')}
          </h2>
          <p className="text-sm text-stone-400 max-w-3xl leading-relaxed">
            {t(
              lang,
              'Academies, training schools, ISSB, medical institutions, museum, cantonments and recruitment — the educational radar sweep continuously covers the schematic Bangladesh box; tap any spot or a card below. Broad division/area only: spots are not precise locations, and this is not a facility locator or live tracking.',
              'একাডেমি, প্রশিক্ষণ স্কুল, ISSB, চিকিৎসা প্রতিষ্ঠান, জাদুঘর, সেনানিবাস ও নিয়োগ — শিক্ষামূলক রাডার সুইপ নকশাগত বাংলাদেশ বাক্সটি ক্রমাগত ঢেকে ঘোরে; যেকোনো বিন্দুতে বা নিচের কার্ডে চাপ দিন। শুধু বিস্তৃত বিভাগ/এলাকা: বিন্দুগুলো সুনির্দিষ্ট অবস্থান নয়, এটি স্থাপনার অবস্থান নির্দেশক বা লাইভ ট্র্যাকিং নয়।'
            )}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
          {/* 3D educational radar box + schematic Bangladesh spots */}
          <div className="lg:col-span-3">
            <div
              ref={radarRef}
              className="radar-panel keep-dark relative w-full aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/11] max-h-[620px] rounded-2xl border border-emerald-900/80 bg-[#060a08] overflow-hidden"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(52,211,153,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.07) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
              role="group"
              aria-label={t(lang, 'Educational radar visualization, not live tracking. Schematic broad-region spots — not precise locations', 'শিক্ষামূলক রাডার দৃশ্য, লাইভ ট্র্যাকিং নয়। নকশাগত বিস্তৃত-এলাকার বিন্দু — সুনির্দিষ্ট অবস্থান নয়')}
            >
              <Suspense fallback={null}>
                <InfrastructureRadarCanvas paused={sweepPaused || !radarInView} speed={sweepSpeed} resetSignal={resetSignal} />
              </Suspense>
              <div className="pointer-events-none absolute left-3 top-3 z-30 max-w-[calc(100%-8.5rem)] rounded-xl bg-black/60 px-2.5 py-2 backdrop-blur-sm">
                <p className="flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-emerald-300">
                  <Crosshair className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {t(lang, 'Educational radar visualization', 'শিক্ষামূলক রাডার দৃশ্য')}
                  <span className="font-bold text-stone-300">· {t(lang, 'Not live tracking', 'লাইভ ট্র্যাকিং নয়')}</span>
                </p>
                <p className="mt-0.5 hidden sm:block text-[11px] font-semibold uppercase tracking-wide text-stone-300">
                  {t(lang, 'Sweep covers schematic broad regions · Drag box to rotate · Tap a spot', 'সুইপ নকশাগত বিস্তৃত এলাকা ঢাকে · বাক্স টেনে ঘোরান · বিন্দুতে চাপ দিন')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetSignal((value) => value + 1)}
                className="absolute right-3 top-3 z-30 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900/90 px-3 text-xs font-bold text-stone-200 cursor-pointer hover:border-[#c5a059]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {t(lang, 'Reset view', 'দৃশ্য রিসেট')}
              </button>
              {/* Outline-ish Bangladesh shape (schematic only) */}
              <svg viewBox="0 0 100 125" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 w-full h-full opacity-70" aria-hidden="true">
                <polygon
                  points="22,8 38,4 46,14 58,10 72,16 88,20 92,32 84,40 86,54 96,72 90,92 78,104 66,96 58,108 46,100 34,106 24,92 14,84 18,64 10,48 16,30"
                  fill="rgba(16,60,40,0.35)"
                  stroke="rgba(52,211,153,0.45)"
                  strokeWidth="0.7"
                  strokeLinejoin="round"
                />
              </svg>
              {REGIONS.map((r) => (
                <span
                  key={r.id}
                  aria-hidden="true"
                  className="absolute z-20 -translate-x-1/2 -translate-y-[190%] text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-emerald-100/85 pointer-events-none whitespace-nowrap rounded bg-black/35 px-1 [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]"
                  style={{ left: `${r.x}%`, top: `${r.y}%` }}
                >
                  {t(lang, r.en, r.bn)} · {filtered.filter((x) => x.region === r.id).length}
                </span>
              ))}
              {spots.map(({ record: r, x, y }) => {
                const active = r.id === selected.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${t(lang, r.officialName, r.nameBn)} — ${regionLabel(r.region) ? t(lang, regionLabel(r.region)!.en, regionLabel(r.region)!.bn) : r.region}`}
                    title={t(lang, r.officialName, r.nameBn)}
                    onClick={() => setSelectedId(r.id)}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${spots.length > 70 ? 'w-7 h-7' : 'w-9 h-9'} rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]`}
                    style={{ left: `${x}%`, top: `${y}%`, zIndex: active ? 20 : 10 }}
                  >
                    <span
                      aria-hidden="true"
                      className="radar-spot-ping pointer-events-none absolute left-1/2 top-1/2 h-4 w-4 rounded-full border border-emerald-300/80"
                      style={{
                        animationDuration: `${RADAR_SWEEP_PERIOD_SECONDS / sweepSpeed}s`,
                        animationDelay: `${radarSpotPulseDelaySeconds(x, y, sweepSpeed)}s`,
                        animationPlayState: sweepPaused || !radarInView ? 'paused' : 'running',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border ${
                        active
                          ? 'w-5 h-5 bg-[#c5a059] border-white shadow-[0_0_0_6px_rgba(197,160,89,0.35)]'
                          : `w-3 h-3 ${SERVICE_DOT[r.service] ?? 'bg-stone-300'} border-stone-950/70 opacity-90`
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label={t(lang, 'Radar sweep controls', 'রাডার সুইপ নিয়ন্ত্রণ')}>
              <button
                type="button"
                aria-pressed={sweepPaused}
                onClick={() => setSweepPaused((value) => !value)}
                className={chip(sweepPaused)}
              >
                {sweepPaused ? <Play className="inline w-3.5 h-3.5 mr-1 -mt-0.5" aria-hidden="true" /> : <Pause className="inline w-3.5 h-3.5 mr-1 -mt-0.5" aria-hidden="true" />}
                {sweepPaused ? t(lang, 'Resume sweep', 'সুইপ চালু করুন') : t(lang, 'Pause sweep', 'সুইপ থামান')}
              </button>
              <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500">{t(lang, 'Sweep', 'সুইপ')}</span>
              {[0.5, 1, 2].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  aria-pressed={sweepSpeed === speed}
                  onClick={() => setSweepSpeed(speed)}
                  className={chip(sweepSpeed === speed)}
                >
                  {speed.toFixed(1)}×
                </button>
              ))}
              <span className="text-[11px] text-stone-500" role="status">
                {spots.length} {t(lang, 'spots on radar', 'টি বিন্দু রাডারে')}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-stone-500 leading-relaxed">
              {t(
                lang,
                'Schematic radar box — every matching institution is a spot, clustered by broad division/area only, never precise locations. Colours: Army green, Navy blue, Air Force violet, Joint amber.',
                'নকশাগত রাডার বাক্স — মিল থাকা প্রতিটি প্রতিষ্ঠান একটি বিন্দু, শুধু বিস্তৃত বিভাগ/এলাকা অনুযায়ী গুচ্ছবদ্ধ, কখনো সুনির্দিষ্ট অবস্থান নয়। রঙ: সেনা সবুজ, নৌ নীল, বিমান বেগুনি, যৌথ হলুদ।'
              )}
            </p>
          </div>

          {/* Detail panel */}
          <div ref={detailRef} className="lg:col-span-2 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5 space-y-3 scroll-mt-24" aria-live="polite">
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-emerald-950 border border-emerald-800/70 p-2 shrink-0">
                <Landmark className="w-6 h-6 text-[#c5a059]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-extrabold text-stone-100 leading-snug">
                  {t(lang, selected.officialName, selected.nameBn)}
                </h3>
                <p className="text-xs text-stone-500">{lang === 'bn' ? selected.officialName : selected.nameBn}</p>
              </div>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed">{t(lang, selected.shortDescription, selected.shortDescriptionBn)}</p>
            <p className="text-sm text-stone-400 leading-relaxed">{selected.fullDescription}</p>
            {selected.historicalContext && <p className="text-xs text-stone-500">{selected.historicalContext}</p>}
            <dl className="grid grid-cols-2 gap-2 text-xs">
              {[
                [t(lang, 'Service', 'বাহিনী'), serviceLabel(selected.service) ? t(lang, serviceLabel(selected.service)!.en, serviceLabel(selected.service)!.bn) : selected.service],
                [t(lang, 'Category', 'বিভাগ'), categoryLabel(selected.category) ? t(lang, categoryLabel(selected.category)!.en, categoryLabel(selected.category)!.bn) : selected.category],
                [t(lang, 'Broad location', 'বিস্তৃত অবস্থান'), `${regionLabel(selected.region) ? t(lang, regionLabel(selected.region)!.en, regionLabel(selected.region)!.bn) : selected.region}${selected.districtOrBroadArea ? ` · ${selected.districtOrBroadArea}` : ''}`],
                [t(lang, 'Public access', 'জনপ্রবেশ'), t(lang, ACCESS_LABEL[selected.publicAccessibility].en, ACCESS_LABEL[selected.publicAccessibility].bn)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-stone-950/60 border border-stone-800 px-3 py-2">
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-stone-500">{k}</dt>
                  <dd className="mt-0.5 font-semibold text-stone-200 leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-stone-500 leading-relaxed">{selected.accessibilityNotes}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {selected.verificationStatus === 'verified'
                ? t(lang, 'Verified from official source', 'অফিসিয়াল উৎস থেকে যাচাই করা')
                : t(lang, 'Partially verified — details being confirmed', 'আংশিক যাচাই করা — বিবরণ নিশ্চিত করা হচ্ছে')}
              {' · '}{selected.lastVerifiedAt}
            </p>
            <div className="flex flex-wrap gap-2">
              {selected.officialWebsite && (
                <a
                  href={selected.officialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 px-3.5 rounded-xl bg-[#c5a059] text-stone-950 text-xs font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {t(lang, 'Official website', 'অফিসিয়াল ওয়েবসাইট')}
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only">({t(lang, 'opens in new tab', 'নতুন ট্যাবে খুলবে')})</span>
                </a>
              )}
              {selected.sourceReferences.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 px-3.5 rounded-xl bg-stone-900 border border-stone-700 text-xs font-bold text-[#c5a059] underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
                >
                  {t(lang, 'Official source', 'অফিসিয়াল উৎস')}: {s.title}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  <span className="sr-only">({t(lang, 'opens in new tab', 'নতুন ট্যাবে খুলবে')})</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Search + filters */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 rounded-2xl border border-stone-700 bg-stone-900 px-3.5 focus-within:ring-2 focus-within:ring-[#c5a059]">
            <Search className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t(lang, 'Search institutions', 'প্রতিষ্ঠান খুঁজুন')}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'Search name, e.g. BMA, ISSB, জাদুঘর…', 'নাম খুঁজুন, যেমন BMA, ISSB, জাদুঘর…')}
              className="min-h-11 w-full bg-transparent text-base text-stone-100 placeholder:text-stone-500 focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t(lang, 'Service filter', 'বাহিনী ফিল্টার')}>
            {SERVICES.map((s) => (
              <button key={s.id} type="button" aria-pressed={service === s.id} onClick={() => setService(s.id)} className={chip(service === s.id)}>
                {t(lang, s.en, s.bn)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t(lang, 'Category filter', 'বিভাগ ফিল্টার')}>
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className={chip(category === c.id)}>
                {t(lang, c.en, c.bn)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t(lang, 'Broad region filter', 'বিস্তৃত এলাকা ফিল্টার')}>
            <button type="button" aria-pressed={region === 'all'} onClick={() => setRegion('all')} className={chip(region === 'all')}>
              {t(lang, 'All regions', 'সব এলাকা')}
            </button>
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={region === r.id}
                onClick={() => setRegion(region === r.id ? 'all' : r.id)}
                className={chip(region === r.id)}
              >
                <MapPin className="inline w-3 h-3 mr-1 -mt-0.5" aria-hidden="true" />
                {t(lang, r.en, r.bn)} ({INSTITUTIONS.filter((x) => x.region === r.id).length})
              </button>
            ))}
          </div>
          <p className="text-xs text-stone-500" role="status">
            {t(lang, `Showing ${Math.min(shown, filtered.length)} of ${filtered.length} matching institutions (${INSTITUTIONS.length} total)`, `${filtered.length}টি মিলের মধ্যে ${Math.min(shown, filtered.length)}টি দেখানো হচ্ছে (মোট ${INSTITUTIONS.length}টি)`)}
          </p>
        </div>

        {/* Compact card list */}
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-stone-800 bg-stone-900/70 p-6 text-center text-sm text-stone-400">
            {t(lang, 'No institution matches. Clear search or filters.', 'কোনো প্রতিষ্ঠান মেলেনি। খোঁজ বা ফিল্টার মুছুন।')}
          </p>
        ) : (
          <>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 list-none p-0 m-0">
              {filtered.slice(0, shown).map((r) => {
                const active = r.id === selected.id;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-expanded={active}
                      onClick={() => selectFromCard(r.id)}
                      className={`w-full min-h-11 h-full text-left rounded-2xl border p-3.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] transition-colors ${
                        active ? 'bg-emerald-950 border-[#c5a059]/80' : 'bg-stone-900/70 border-stone-800 hover:border-emerald-800'
                      }`}
                    >
                      <span className="flex items-start gap-2">
                        <span aria-hidden="true" className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${SERVICE_DOT[r.service] ?? 'bg-stone-300'}`} />
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-stone-100 leading-snug">{t(lang, r.officialName, r.nameBn)}</span>
                          <span className="mt-0.5 block text-[11px] text-stone-500 leading-snug">
                            {serviceLabel(r.service) ? t(lang, serviceLabel(r.service)!.en, serviceLabel(r.service)!.bn) : r.service}
                            {' · '}
                            {regionLabel(r.region) ? t(lang, regionLabel(r.region)!.en, regionLabel(r.region)!.bn) : r.region}
                            {' · '}
                            {t(lang, ACCESS_LABEL[r.publicAccessibility].en, ACCESS_LABEL[r.publicAccessibility].bn)}
                          </span>
                          <span className="mt-1 block text-xs text-stone-400 leading-relaxed">{t(lang, r.shortDescription, r.shortDescriptionBn)}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {shown < filtered.length && (
              <button
                type="button"
                aria-expanded={false}
                onClick={() => setShown((s) => s + PAGE)}
                className="w-full min-h-11 rounded-2xl border border-[#c5a059]/60 bg-stone-900 text-sm font-extrabold text-[#c5a059] cursor-pointer hover:border-[#c5a059] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
              >
                {t(lang, `Show more (${filtered.length - shown} remaining)`, `আরও দেখান (বাকি ${filtered.length - shown}টি)`)}
              </button>
            )}
          </>
        )}

        <footer className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-xs text-stone-400 leading-relaxed space-y-1">
          <p>
            {t(
              lang,
              'Under update: this dataset of publicly documented institutions is incomplete and will be completed. Broad locations only — no coordinates, addresses, layouts or readiness information. ISSB is the official selection board; ISSB Bro is a separate independent preparation resource.',
              'আপডেট চলছে: প্রকাশ্যে নথিভুক্ত প্রতিষ্ঠানের এই তথ্যভাণ্ডার অসম্পূর্ণ এবং সম্পূর্ণ করা হবে। শুধু বিস্তৃত অবস্থান — কোনো স্থানাঙ্ক, ঠিকানা, বিন্যাস বা প্রস্তুতির তথ্য নেই। ISSB অফিসিয়াল নির্বাচন পর্ষদ; ISSB Bro আলাদা স্বাধীন প্রস্তুতি মাধ্যম।'
            )}
          </p>
          <p>{t(lang, 'Independent educational showcase, not an official source. Verify against official sources.', 'স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়। অফিসিয়াল উৎসে যাচাই করুন।')}</p>
        </footer>
      </section>
    </div>
  );
};
