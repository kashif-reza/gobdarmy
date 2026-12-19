import React, { useMemo, useState } from 'react';
import { Search, MapPin, ExternalLink, ShieldCheck, Landmark } from 'lucide-react';
import { useLang, t } from '../utils/i18n';
import { INSTITUTIONS, InstitutionRecord, InstitutionService, InstitutionCategory, BroadRegion } from '../data/institutionsData';

/**
 * GBA-3D-RADAR-002 prototype — Bangladesh Defence Institutions Explorer.
 * 2D-first, accessible list. Broad division/area only: this is an
 * educational overview, NOT a facility locator and NOT live tracking.
 * Coexists with the existing educational radar on the dashboard.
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
];

const REGIONS: { id: BroadRegion; en: string; bn: string }[] = [
  { id: 'dhaka', en: 'Dhaka area', bn: 'ঢাকা এলাকা' },
  { id: 'chattogram', en: 'Chattogram area', bn: 'চট্টগ্রাম এলাকা' },
  { id: 'khulna', en: 'Khulna area', bn: 'খুলনা এলাকা' },
  { id: 'nationwide-online', en: 'Nationwide / Online', bn: 'সারাদেশ / অনলাইন' },
];

const ACCESS_LABEL: Record<InstitutionRecord['publicAccessibility'], { en: string; bn: string }> = {
  'publicly-accessible': { en: 'Publicly accessible', bn: 'জনসাধারণের জন্য উন্মুক্ত' },
  restricted: { en: 'Restricted', bn: 'সীমাবদ্ধ প্রবেশ' },
  'appointment-required': { en: 'By call-up / appointment', bn: 'ডাক/অ্যাপয়েন্টমেন্ট অনুযায়ী' },
  unknown: { en: 'Public access unknown', bn: 'জনপ্রবেশ অজানা' },
  'not-applicable': { en: 'Online service', bn: 'অনলাইন সেবা' },
};

const chip = (active: boolean) =>
  `min-h-11 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] ${
    active
      ? 'bg-[#c5a059] text-stone-950 border-[#c5a059]'
      : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-[#c5a059]/60 hover:text-white'
  }`;

export const InstitutionsExplorerView: React.FC = () => {
  const lang = useLang();
  const [query, setQuery] = useState('');
  const [service, setService] = useState<InstitutionService | 'all'>('all');
  const [category, setCategory] = useState<InstitutionCategory | 'all'>('all');
  const [region, setRegion] = useState<BroadRegion | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);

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

  const regionCount = (id: BroadRegion) => INSTITUTIONS.filter((r) => r.region === id).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* Header */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-950 border border-amber-700/70 px-3 py-1 text-[11px] font-bold text-amber-200">
            ⚠ {t(lang, 'Prototype — under update, not complete yet', 'প্রোটোটাইপ — আপডেট চলছে, এখনো সম্পূর্ণ নয়')}
          </span>
          <span className="text-[11px] font-mono text-stone-500">GBA-3D-RADAR-002 · {INSTITUTIONS.length} {t(lang, 'sample institutions', 'নমুনা প্রতিষ্ঠান')}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-100 leading-tight">
          {t(lang, 'Bangladesh Defence Institutions Explorer', 'বাংলাদেশ প্রতিরক্ষা প্রতিষ্ঠান এক্সপ্লোরার')}
        </h1>
        <p className="text-sm text-stone-400 max-w-3xl leading-relaxed">
          {t(
            lang,
            'Educational overview by broad region — academies, selection, medical education, heritage and recruitment. Not a facility locator, not live tracking, no precise locations.',
            'বিস্তৃত এলাকা অনুযায়ী শিক্ষামূলক পরিচিতি — একাডেমি, নির্বাচন, চিকিৎসা শিক্ষা, ঐতিহ্য ও নিয়োগ। এটি কোনো স্থাপনার অবস্থান নির্দেশক নয়, লাইভ ট্র্যাকিং নয়, সুনির্দিষ্ট অবস্থান নেই।'
          )}
        </p>
      </header>

      {/* Broad-region summary — accessible alternative to a map */}
      <section aria-label={t(lang, 'Institutions by broad region', 'বিস্তৃত এলাকা অনুযায়ী প্রতিষ্ঠান')} className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={region === r.id}
            onClick={() => setRegion(region === r.id ? 'all' : r.id)}
            className={`min-h-11 rounded-2xl border p-3 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] transition-colors ${
              region === r.id ? 'bg-emerald-950 border-[#c5a059]/70' : 'bg-stone-900/70 border-stone-800 hover:border-emerald-800'
            }`}
          >
            <span className="flex items-center gap-1.5 text-xs font-bold text-stone-100">
              <MapPin className="w-3.5 h-3.5 text-[#c5a059]" aria-hidden="true" />
              {t(lang, r.en, r.bn)}
            </span>
            <span className="mt-1 block text-[11px] text-stone-400">
              {regionCount(r.id)} {t(lang, 'institutions in sample', 'টি প্রতিষ্ঠান নমুনায়')}
            </span>
          </button>
        ))}
      </section>

      {/* Search + filters */}
      <section aria-label={t(lang, 'Search and filters', 'খোঁজ ও ফিল্টার')} className="space-y-3">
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
        <p className="text-xs text-stone-500" role="status">
          {t(lang, `Showing ${filtered.length} of ${INSTITUTIONS.length} institutions`, `${INSTITUTIONS.length}টির মধ্যে ${filtered.length}টি প্রতিষ্ঠান দেখানো হচ্ছে`)}
        </p>
      </section>

      {/* Cards — accessible list is the primary experience */}
      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-stone-800 bg-stone-900/70 p-6 text-center text-sm text-stone-400">
          {t(lang, 'No institution matches. Clear search or filters.', 'কোনো প্রতিষ্ঠান মেলেনি। খোঁজ বা ফিল্টার মুছুন।')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 list-none p-0 m-0">
          {filtered.map((r) => {
            const open = openId === r.id;
            const regionLabel = REGIONS.find((x) => x.id === r.region);
            return (
              <li key={r.id} className="rounded-2xl border border-stone-800 bg-gradient-to-b from-[#0c1610] to-[#070b09] p-4 space-y-2.5 flex flex-col">
                <div className="flex items-start gap-2.5">
                  <span className="rounded-xl bg-emerald-950 border border-emerald-800/70 p-2 shrink-0">
                    <Landmark className="w-5 h-5 text-[#c5a059]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-stone-100 leading-snug">{t(lang, r.officialName, r.nameBn)}</h2>
                    <p className="text-[11px] text-stone-500">{lang === 'bn' ? r.officialName : r.nameBn}</p>
                  </div>
                </div>
                <p className="text-sm text-stone-300 leading-relaxed">{t(lang, r.shortDescription, r.shortDescriptionBn)}</p>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                  <span className="rounded-full bg-stone-900 border border-stone-700 px-2 py-1 text-stone-300">
                    {t(lang, SERVICES.find((s) => s.id === r.service)?.en ?? r.service, SERVICES.find((s) => s.id === r.service)?.bn ?? r.service)}
                  </span>
                  <span className="rounded-full bg-stone-900 border border-stone-700 px-2 py-1 text-stone-300">
                    {t(lang, CATEGORIES.find((c) => c.id === r.category)?.en ?? r.category, CATEGORIES.find((c) => c.id === r.category)?.bn ?? r.category)}
                  </span>
                  <span className="rounded-full bg-stone-900 border border-stone-700 px-2 py-1 text-emerald-300">
                    {regionLabel ? t(lang, regionLabel.en, regionLabel.bn) : r.region}
                  </span>
                  <span className="rounded-full bg-stone-900 border border-stone-700 px-2 py-1 text-stone-400">
                    {t(lang, ACCESS_LABEL[r.publicAccessibility].en, ACCESS_LABEL[r.publicAccessibility].bn)}
                  </span>
                </div>

                {open && (
                  <div className="space-y-2 border-t border-stone-800 pt-2.5 text-sm text-stone-300 leading-relaxed">
                    <p>{r.fullDescription}</p>
                    {r.historicalContext && <p className="text-stone-400">{r.historicalContext}</p>}
                    <p className="text-xs text-stone-500">{r.accessibilityNotes}</p>
                    <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {r.verificationStatus === 'verified'
                        ? t(lang, 'Verified from official source', 'অফিসিয়াল উৎস থেকে যাচাই করা')
                        : t(lang, 'Partially verified — details being confirmed', 'আংশিক যাচাই করা — বিবরণ নিশ্চিত করা হচ্ছে')}
                      {' · '}{r.lastVerifiedAt}
                    </p>
                    <ul className="space-y-1 list-none p-0 m-0">
                      {r.sourceReferences.map((s) => (
                        <li key={s.url}>
                          <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#c5a059] underline underline-offset-2">
                            {s.title} — {s.publisher}
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            <span className="sr-only">({t(lang, 'opens in new tab', 'নতুন ট্যাবে খুলবে')})</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : r.id)}
                    className="min-h-11 px-3.5 rounded-xl bg-stone-900 border border-stone-700 text-xs font-bold text-stone-200 cursor-pointer hover:border-[#c5a059]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
                  >
                    {open ? t(lang, 'Hide details', 'বিবরণ লুকান') : t(lang, 'Details & sources', 'বিবরণ ও উৎস')}
                  </button>
                  {r.officialWebsite && (
                    <a
                      href={r.officialWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 px-3.5 rounded-xl bg-[#c5a059] text-stone-950 text-xs font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {t(lang, 'Official website', 'অফিসিয়াল ওয়েবসাইট')}
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="sr-only">({t(lang, 'opens in new tab', 'নতুন ট্যাবে খুলবে')})</span>
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-xs text-stone-400 leading-relaxed space-y-1">
        <p>
          {t(
            lang,
            'Prototype sample of 12 institutions from official-first research (19 Dec 2026). Broad region only — no coordinates, addresses, layouts or readiness information. ISSB is the official selection board; ISSB Bro is a separate independent preparation resource.',
            'অফিসিয়াল-প্রথম গবেষণা থেকে ১২টি প্রতিষ্ঠানের প্রোটোটাইপ নমুনা (১৯ ডিসেম্বর ২০২৬)। শুধু বিস্তৃত এলাকা — কোনো স্থানাঙ্ক, ঠিকানা, বিন্যাস বা প্রস্তুতির তথ্য নেই। ISSB অফিসিয়াল নির্বাচন পর্ষদ; ISSB Bro আলাদা স্বাধীন প্রস্তুতি মাধ্যম।'
          )}
        </p>
        <p>{t(lang, 'Independent educational showcase, not an official source. Verify against official sources.', 'স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়। অফিসিয়াল উৎসে যাচাই করুন।')}</p>
      </footer>
    </div>
  );
};
