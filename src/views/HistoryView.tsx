import React, { useMemo, useState } from 'react';
import { HISTORY_TIMELINE } from '../data/defenseData';
import { HISTORY_EXPANSION, HISTORY_META } from '../data/organizationData';
import { useShowcase } from '../context/ShowcaseContext';
import { ItemImage } from '../components/ItemImage';
import { useLang, t } from '../utils/i18n';
import { Search } from 'lucide-react';

/**
 * History timeline — Phase 6 depth, 15 Dec 2026.
 * One shared timeline for all three services (no repetition), era/service
 * filters + search, Bangla titles, every event sourced. Facts are stated
 * plainly; interpretation is labelled where a source offers it.
 */

const HERO_IMAGE =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_%C2%B7_Military_Graduation_%26_Passing_Out_Parade_(Long-Course_of_Officers).jpg?width=1024';

const ERAS = ['all', 'Roots', 'Liberation War', 'Build-up', 'Peacekeeping & Service', 'Modernization', 'People & Institutions'] as const;
const ERA_BN: Record<string, string> = {
  all: 'সব যুগ', Roots: 'শিকড়', 'Liberation War': 'মুক্তিযুদ্ধ', 'Build-up': 'গড়ে ওঠা',
  'Peacekeeping & Service': 'শান্তিরক্ষা ও সেবা', Modernization: 'আধুনিকায়ন', 'People & Institutions': 'মানুষ ও প্রতিষ্ঠান',
};
const SERVICES = ['all', 'Joint', 'Army', 'Navy', 'Air Force'] as const;
const SERVICE_BN: Record<string, string> = { all: 'সব বাহিনী', Joint: 'যৌথ', Army: 'সেনাবাহিনী', Navy: 'নৌবাহিনী', 'Air Force': 'বিমান বাহিনী' };

export const HistoryView: React.FC = () => {
  const { setActiveView } = useShowcase();
  const lang = useLang();
  const [era, setEra] = useState<string>('all');
  const [service, setService] = useState<string>('all');
  const [q, setQ] = useState('');

  const events = useMemo(() => {
    const merged = [
      ...HISTORY_TIMELINE.map((e) => ({ ...e, ...(HISTORY_META[e.id] ?? {}) })),
      ...HISTORY_EXPANSION,
    ];
    const seen = new Set<string>();
    return merged
      .filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)))
      .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  }, []);

  const filtered = events.filter((e) =>
    (era === 'all' || e.era === era) &&
    (service === 'all' || e.service === service) &&
    [e.title, e.titleBn, e.description, e.date].join(' ').toLowerCase().includes(q.trim().toLowerCase()));

  const chip = (active: boolean) =>
    `min-h-11 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors text-xs ${active ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60' : 'text-stone-400 hover:text-stone-200 border border-stone-800'}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
          gobdarmy · {t(lang, 'From 1948 roots to today', '১৯৪৮-এর শিকড় থেকে আজ')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          {t(lang, 'History of the Bangladesh Armed Forces', 'বাংলাদেশ সশস্ত্র বাহিনীর ইতিহাস')}
        </h1>
        <p className="text-sm text-stone-400 mt-2 max-w-3xl leading-relaxed">
          {t(lang,
            `One shared timeline for Army, Navy and Air Force — ${events.length} sourced milestones from the East Bengal Regiment's first flag in 1948, through the Liberation War, to peacekeeping and Forces Goal 2030 modernization. Shared history lives here once, not copied into each service guide.`,
            `সেনা, নৌ ও বিমান বাহিনীর একটাই যৌথ টাইমলাইন — ১৯৪৮ সালে ইস্ট বেঙ্গল রেজিমেন্টের প্রথম পতাকা থেকে মুক্তিযুদ্ধ, শান্তিরক্ষা ও Forces Goal 2030 আধুনিকায়ন পর্যন্ত ${events.length}টি উৎসসহ মাইলফলক।`)}
        </p>
      </div>

      <div className="rounded-2xl overflow-hidden border border-stone-800">
        <ItemImage variant="banner" src={HERO_IMAGE} alt="Cadet officers at the Bangladesh Military Academy commissioning parade" className="absolute inset-0 h-64 sm:h-80" eager />
        <p className="text-[11px] text-stone-500 px-4 py-2 bg-[#090f0c]">
          Bangladesh Military Academy commissioning parade — Press Information Department, Government of Bangladesh (public domain, via Wikimedia Commons).
        </p>
      </div>

      <button onClick={() => setActiveView('archive')} className="w-full text-left rounded-2xl bg-[#090f0c] border border-emerald-800/60 p-5 hover:border-[#c5a059]/60 transition-colors cursor-pointer">
        <div className="text-xs font-mono uppercase text-emerald-400 tracking-widest">Visit in person · বাংলাদেশ সামরিক জাদুঘর</div>
        <div className="text-lg font-bold text-stone-100 font-display mt-1">Bangladesh Military Museum & Archive →</div>
        <p className="text-xs text-stone-400 mt-1">Galleries by floor, outdoor exhibits, opening hours, tickets and visitor rules — Bijoy Sarani, Farmgate.</p>
      </button>

      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-3 shadow-lg">
        <div className="relative">
          <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder={t(lang, 'Search history, e.g. Kilo Flight, শান্তিরক্ষা, submarine…', 'ইতিহাস খুঁজুন, যেমন কিলো ফ্লাইট, শান্তিরক্ষা, সাবমেরিন…')}
            aria-label={t(lang, 'Search history', 'ইতিহাস খুঁজুন')}
            className="w-full min-h-11 pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-base sm:text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]" />
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Era filter">
          {ERAS.map((e) => (
            <button key={e} onClick={() => setEra(e)} aria-pressed={era === e} className={chip(era === e)}>
              {lang === 'bn' ? ERA_BN[e] : e === 'all' ? 'All eras' : e}
              {e !== 'all' && ` (${events.filter((x) => x.era === e).length})`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Service filter">
          {SERVICES.map((s) => (
            <button key={s} onClick={() => setService(s)} aria-pressed={service === s} className={chip(service === s)}>
              {lang === 'bn' ? SERVICE_BN[s] : s === 'all' ? 'All services' : s}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-stone-500">
          {t(lang, `Showing ${filtered.length} of ${events.length} milestones — one timeline, each event once.`,
            `${events.length}টির মধ্যে ${filtered.length}টি দেখানো হচ্ছে — একটাই টাইমলাইন, প্রতিটি ঘটনা একবার।`)}
        </p>
      </div>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'Timeline', 'টাইমলাইন')}</h2>
        {filtered.length === 0 ? (
          <p className="text-sm text-stone-400">{t(lang, 'No milestone matches — clear the search or filters.', 'কোনো মিল পাওয়া যায়নি — খোঁজ বা ফিল্টার মুছুন।')}</p>
        ) : (
          <div className="relative pl-6 border-l border-stone-800 space-y-8">
            {filtered.map((event) => (
              <div key={event.id} className="relative">
                <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-[#c5a059] border-2 border-[#060907]" />
                <article className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider">
                    <span className="text-[#c5a059]">{event.date}</span>
                    {event.era && <span className="text-emerald-400 normal-case">{lang === 'bn' ? ERA_BN[event.era] : event.era}</span>}
                    {event.service && <span className="text-stone-400 normal-case">{lang === 'bn' ? SERVICE_BN[event.service] : event.service}</span>}
                  </div>
                  <h3 className="text-lg font-bold text-stone-100 font-display">
                    {lang === 'bn' && event.titleBn ? event.titleBn : event.title}
                    {lang === 'bn' && event.titleBn && <span className="text-stone-400 text-sm font-normal"> · {event.title}</span>}
                  </h3>
                  <p className="text-sm text-stone-400 leading-relaxed">{event.description}</p>
                  <p className="text-[11px] text-stone-500 font-mono">
                    Source: {event.source}{event.lastVerified ? ` · Verified: ${event.lastVerified}` : ''}
                    {event.sourceUrl && (
                      <> · <a href={event.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">Open source ↗</a></>
                    )}
                  </p>
                </article>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <h2 className="text-lg font-bold text-stone-100 font-display">{t(lang, 'About this timeline', 'এই টাইমলাইন সম্পর্কে')}</h2>
        <p className="text-sm text-stone-400 leading-relaxed">
          Dates and facts are drawn from official Bangladesh Armed Forces / ISPR / AFD pages, UN sources and
          Wikipedia (CC BY-SA, paraphrased), with the source shown under each event. Where sources disagree —
          for example some academy founding years — the event is labelled or left out rather than guessed.
          Contested political history is kept neutral and factual; interpretation is never presented as fact.
          Corrections are welcome via GitHub issues.
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <button onClick={() => setActiveView('badges')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">{t(lang, 'Bir gallantry awards & medals →', 'বীরত্বের পুরস্কার ও পদক →')}</button>
          <button onClick={() => setActiveView('capabilities')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">{t(lang, 'Peacekeeping & capabilities →', 'শান্তিরক্ষা ও সক্ষমতা →')}</button>
          <button onClick={() => setActiveView('posts')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">{t(lang, 'Organization today →', 'আজকের সংগঠন →')}</button>
          <a href="https://issbbro-three.vercel.app/" target="_blank" rel="noreferrer" className="text-emerald-400 font-semibold hover:underline">{t(lang, 'Prepare on ISSB Bro ↗', 'ISSB Bro-তে প্রস্তুতি ↗')}</a>
        </div>
      </section>
    </div>
  );
};
