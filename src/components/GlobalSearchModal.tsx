import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useShowcase, ViewSection } from '../context/ShowcaseContext';
import { ModalShell } from './ModalShell';
import { useLang, t } from '../utils/i18n';
import { Search, X, Shield, Award, Users, Shirt, Plane, Compass, ArrowRight, Camera, Globe2, LayoutGrid, Network, GraduationCap, History } from 'lucide-react';
import { ORG_NODES, TRAINING_INSTITUTIONS, HISTORY_EXPANSION, HISTORY_META } from '../data/organizationData';
import { HISTORY_TIMELINE } from '../data/defenseData';
import { equipmentFields, EQUIPMENT_STATUS_LABELS } from '../utils/equipmentFields';
import { FLAGS, FAQS } from '../data/flagsFaqData';
import { PERSONNEL_CHARACTERS } from '../data/personnelData';

type Cat = 'Force' | 'Rank' | 'Post' | 'Uniform' | 'Badge' | 'Equipment' | 'Career' | 'Museum' | 'Capability' | 'Archive' | 'Section' | 'Organization' | 'Training' | 'History' | 'Flag' | 'FAQ' | 'Personnel';
interface Result { id: string; title: string; subtitle: string; category: Cat; item: any; haystack: string }

const SECTIONS: { view: ViewSection; en: string; bn: string; extra: string }[] = [
  { view: 'dashboard', en: 'Dashboard', bn: 'ড্যাশবোর্ড', extra: 'home start' },
  { view: 'forces', en: 'Forces', bn: 'বাহিনী', extra: 'army navy air force সেনাবাহিনী নৌবাহিনী বিমান বাহিনী' },
  { view: 'ranks', en: 'Ranks', bn: 'পদমর্যাদা', extra: 'insignia hierarchy পদচিহ্ন' },
  { view: 'posts', en: 'Organization, Posts & Roles', bn: 'সংগঠন, পদ ও দায়িত্ব', extra: 'appointments roles organization hierarchy command formation base সংগঠন কমান্ড' },
  { view: 'personnel', en: 'Personnel Experience — cinematic character explorer', bn: 'পার্সোনেল অভিজ্ঞতা', extra: 'soldier sailor pilot character hotspot সৈনিক নাবিক পাইলট' },
  { view: 'uniforms', en: 'Uniforms', bn: 'ইউনিফর্ম', extra: 'dress camouflage পোশাক' },
  { view: 'badges', en: 'Badges & Insignia', bn: 'ব্যাজ ও পদক', extra: 'medals awards পদক' },
  { view: 'equipment', en: 'Equipment', bn: 'সরঞ্জাম', extra: 'weapons vehicles ships aircraft অস্ত্র' },
  { view: 'capabilities', en: 'Capabilities', bn: 'সক্ষমতা', extra: 'peacekeeping সক্ষমতা' },
  { view: 'history', en: 'History', bn: 'ইতিহাস', extra: '1971 liberation war মুক্তিযুদ্ধ' },
  { view: 'archive', en: 'Museum & Archive', bn: 'জাদুঘর ও আর্কাইভ', extra: 'bangladesh military museum visitor tickets সামরিক জাদুঘর' },
  { view: 'careers', en: 'Careers & ISSB', bn: 'ক্যারিয়ার ও ISSB', extra: 'join recruitment officer যোগদান' },
  { view: 'simulator', en: 'Exam Simulator', bn: 'পরীক্ষা সিমুলেটর', extra: 'issb practice iq' },
  { view: 'explore', en: 'Explore / Complete Guide', bn: 'ঘুরে দেখুন / সম্পূর্ণ গাইড', extra: 'glossary training institutions academy journey প্রশিক্ষণ একাডেমি' },
  { view: 'compare', en: 'Compare', bn: 'তুলনা', extra: 'comparison' },
  { view: 'favorites', en: 'Favorites', bn: 'পছন্দের তালিকা', extra: 'saved bookmarks' },
  { view: 'about', en: 'About & FAQ', bn: 'সম্পর্কে ও প্রশ্নোত্তর', extra: 'sources licence credit faq questions প্রশ্ন' },
  { view: 'explore', en: 'Flags & Ensigns', bn: 'পতাকা ও এনসাইন', extra: 'flag ensign national army navy air force coast guard civil পতাকা জাতীয়' },
];

export const GlobalSearchModal: React.FC = () => {
  const ctx = useShowcase();
  const { isSearchOpen, setIsSearchOpen } = ctx;
  const lang = useLang();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => { if (!isSearchOpen) { setQuery(''); setActiveIndex(0); } }, [isSearchOpen]);
  useEffect(() => { setActiveIndex(0); }, [query, selectedCategory]);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const results = useMemo<Result[]>(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    const all: Result[] = [];
    const add = (r: Omit<Result, 'haystack'>, fields: (string | undefined)[]) =>
      all.push({ ...r, haystack: [r.title, r.subtitle, r.category, ...fields].filter(Boolean).join(' ').toLowerCase() });

    ctx.forces.forEach((f) => add({ id: f.id, title: f.name, subtitle: `${f.nativeName} · ${f.motto}`, category: 'Force', item: f }, [f.nativeName, f.motto, (f as any).nativeMotto]));
    ctx.ranks.forEach((r) => add({ id: r.id, title: r.name, subtitle: `${r.nativeName} · ${r.force} · ${r.category}`, category: 'Rank', item: r }, [r.nativeName, r.force, r.category, r.careerLevel, r.insigniaDescription]));
    ctx.posts.forEach((p) => add({ id: p.id, title: p.title, subtitle: `${p.force} · ${p.department}`, category: 'Post', item: p }, [p.force, p.department, p.description, p.rankEligibility, p.holder]));
    ctx.uniforms.forEach((u) => add({ id: u.id, title: u.name, subtitle: `${u.nativeName ?? ''} · ${u.force} · ${u.category}`, category: 'Uniform', item: u }, [u.nativeName, u.banglaSummary, u.force, u.category, u.purpose, u.description, ...(u.components ?? []), u.footwear]));
    ctx.badges.forEach((b) => add({ id: b.id, title: b.name, subtitle: `${b.nativeName ?? ''} · ${b.force} · ${b.category}`, category: 'Badge', item: b }, [b.nativeName, b.force, b.category, b.meaning, b.description, b.eligibility]));
    ctx.equipment.forEach((e) => add({ id: e.id, title: e.name, subtitle: `${e.nativeName ?? ''} · ${e.force} · ${e.category}`, category: 'Equipment', item: e }, [e.nativeName, e.force, e.category, e.description, e.descriptionBn, e.generalPurpose, e.manufacturerOrigin, e.photoDifferenceBn, equipmentFields(e).manufacturer, equipmentFields(e).countryOfOrigin, EQUIPMENT_STATUS_LABELS[equipmentFields(e).status].en, EQUIPMENT_STATUS_LABELS[equipmentFields(e).status].bn]));
    ctx.careers.forEach((c) => add({ id: c.id, title: c.title, subtitle: `${c.force} · ${c.entryRoute}`, category: 'Career', item: c }, [c.force, c.trainingAcademy, c.entryRoute, c.overview, c.overviewBn, c.category, c.ageRequirement]));
    ctx.capabilities.forEach((c) => add({ id: c.id, title: c.title, subtitle: `${c.force} · ${c.domain}`, category: 'Capability', item: c }, [c.force, c.domain, c.description, ...c.keyAssets, ...c.operationalHighlights]));
    ctx.archivalExhibits.forEach((x) => add({ id: x.id, title: x.title, subtitle: `${x.nativeTitle ?? ''} · ${x.force} · ${x.era}`, category: 'Archive', item: x }, [x.nativeTitle, x.force, x.era, x.category, x.curatorialSummary, x.locationOrUnit, ...x.tags]));
    ORG_NODES.forEach((o) => add({ id: o.id, title: o.name, subtitle: `${o.nameBn ?? ''} · ${o.service} · ${o.level}`, category: 'Organization', item: 'posts' }, [o.nameBn, o.service, o.level, o.summary, o.summaryBn]));
    TRAINING_INSTITUTIONS.forEach((x) => add({ id: x.id, title: x.name, subtitle: `${x.nameBn ?? ''} · ${x.service} · ${x.type} · ${x.who}`, category: 'Training', item: 'explore' }, [x.nameBn, x.service, x.type, x.who, x.purpose]));
    [...HISTORY_TIMELINE.map((e) => ({ ...e, ...(HISTORY_META[e.id] ?? {}) })), ...HISTORY_EXPANSION].forEach((e) =>
      add({ id: e.id, title: e.title, subtitle: `${e.titleBn ?? ''} · ${e.date} · ${e.era ?? ''}`, category: 'History', item: 'history' }, [e.titleBn, e.date, e.era, e.service, e.description]));
    PERSONNEL_CHARACTERS.forEach((c) => {
      add({ id: c.id, title: lang === 'bn' ? c.designationBn : c.designation, subtitle: `${c.service} · ${c.serviceBn}`, category: 'Personnel', item: 'personnel' }, [c.designation, c.designationBn, c.service, c.serviceBn, c.tagline, c.taglineBn]);
      c.hotspots.forEach((h) => add({ id: `${c.id}-${h.id}`, title: lang === 'bn' ? h.nameBn : h.name, subtitle: `${c.designation} · ${h.name}`, category: 'Personnel', item: 'personnel' }, [h.name, h.nameBn, h.purpose, h.description, c.service]));
    });
    FLAGS.forEach((f) => add({ id: f.id, title: lang === 'bn' ? f.nameBn : f.name, subtitle: `${f.name} · ${f.nameBn} · ${f.service}`, category: 'Flag', item: 'explore' }, [f.name, f.nameBn, f.service, f.description, f.descriptionBn, 'flag ensign পতাকা']));
    FAQS.forEach((f) => add({ id: f.id, title: lang === 'bn' ? f.qBn : f.q, subtitle: `${f.q} · ${f.qBn}`, category: 'FAQ', item: f.view ?? 'about' }, [f.q, f.qBn, f.a, f.aBn, 'faq question প্রশ্ন']));
    SECTIONS.forEach((s) => add({ id: `section-${s.view}`, title: t(lang, s.en, s.bn), subtitle: `${s.en} · ${s.bn}`, category: 'Section', item: s.view }, [s.en, s.bn, s.extra]));

    // Tokenised AND matching: "navy captain" finds the Navy Captain.
    const matched = all.filter((r) => tokens.every((tok) => r.haystack.includes(tok)));
    const filtered = selectedCategory === 'all' ? matched : matched.filter((r) => r.category.toLowerCase() === selectedCategory);
    return filtered.slice(0, 60);
  }, [query, selectedCategory, ctx, lang]);

  if (!isSearchOpen) return null;

  const select = (res: Result) => {
    setIsSearchOpen(false);
    switch (res.category) {
      case 'Force': ctx.navigateToForce(res.item.id); break;
      case 'Rank': ctx.setSelectedRank(res.item); break;
      case 'Post': ctx.setSelectedPost(res.item); break;
      case 'Uniform': ctx.setSelectedUniform(res.item); break;
      case 'Badge': ctx.setSelectedBadge(res.item); break;
      case 'Equipment': ctx.setSelectedEquipment(res.item); break;
      case 'Career': ctx.setSelectedCareer(res.item); break;
      case 'Archive': ctx.setSelectedExhibit(res.item); break;
      case 'Capability': ctx.setActiveView('capabilities'); break;
      case 'Museum': ctx.setActiveView('archive'); break;
      case 'Section': case 'Organization': case 'Training': case 'History': case 'Flag': case 'FAQ': case 'Personnel': ctx.setActiveView(res.item as ViewSection); break;
    }
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && results[activeIndex]) { e.preventDefault(); select(results[activeIndex]); }
    else if (e.key === 'Home') { e.preventDefault(); setActiveIndex(0); }
    else if (e.key === 'End') { e.preventDefault(); setActiveIndex(Math.max(0, results.length - 1)); }
  };

  const icon = (cat: Cat) => {
    const cls = 'w-4 h-4';
    switch (cat) {
      case 'Rank': case 'Badge': return <Award className={cls} />;
      case 'Post': return <Users className={cls} />;
      case 'Uniform': return <Shirt className={cls} />;
      case 'Career': return <Compass className={cls} />;
      case 'Archive': case 'Museum': return <Camera className={cls} />;
      case 'Capability': return <Globe2 className={cls} />;
      case 'Section': return <LayoutGrid className={cls} />;
      case 'Equipment': return <Plane className={cls} />;
      case 'Organization': return <Network className={cls} />;
      case 'Training': return <GraduationCap className={cls} />;
      case 'History': return <History className={cls} />;
      default: return <Shield className={cls} />;
    }
  };

  const cats = ['all', 'section', 'flag', 'faq', 'personnel', 'organization', 'training', 'history', 'rank', 'post', 'uniform', 'equipment', 'badge', 'career', 'capability', 'archive', 'force'];
  return (
    <ModalShell onClose={() => setIsSearchOpen(false)} align="start" label={t(lang, 'Search catalog', 'তালিকা খুঁজুন')}
      className="relative w-full max-w-2xl bg-[#090f0c] border border-stone-700/90 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-1.5rem)] sm:max-h-[80dvh]">
      <div className="relative flex items-center border-b border-stone-800 p-3 sm:p-4">
        <Search className="w-5 h-5 text-emerald-400 shrink-0 mr-3" />
        <input ref={inputRef} type="search" enterKeyHint="search" autoComplete="off" autoCapitalize="none" spellCheck={false} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onInputKey}
          placeholder={t(lang, 'Search ranks, uniforms, equipment, badges, museum… English or বাংলা', 'পদমর্যাদা, ইউনিফর্ম, সরঞ্জাম, ব্যাজ, জাদুঘর খুঁজুন…')}
          aria-label={t(lang, 'Search catalog', 'তালিকা খুঁজুন')}
          className="w-full min-w-0 min-h-11 bg-transparent text-base sm:text-sm text-stone-100 placeholder-stone-500 focus:outline-none" />
        {query && (
          <button onClick={() => setQuery('')} className="p-1 min-h-11 min-w-11 flex items-center justify-center shrink-0 rounded-md text-stone-400 hover:text-white mr-1 sm:mr-2" aria-label={t(lang, 'Clear search', 'খোঁজ মুছুন')}>
            <X className="w-4 h-4" />
          </button>
        )}
        <button onClick={() => setIsSearchOpen(false)} className="px-2 py-1 min-h-11 min-w-11 shrink-0 rounded bg-stone-800 text-[11px] text-stone-300 hover:text-white" aria-label="Close search">ESC</button>
      </div>
      <div className="flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-[#0b1410] border-b border-stone-800/80 overflow-x-auto overscroll-x-contain text-xs scrollbar-none">
        {cats.map((cat) => (
          <button key={cat} onClick={() => setSelectedCategory(cat)} aria-pressed={selectedCategory === cat}
            className={`min-h-11 px-2.5 py-1 rounded-md capitalize whitespace-nowrap cursor-pointer transition-colors ${selectedCategory === cat ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold' : 'text-stone-400 hover:text-stone-200'}`}>
            {cat === 'all' ? t(lang, 'All Results', 'সব ফলাফল') : lang === 'bn' ? ({section:'বিভাগ',flag:'পতাকা',faq:'প্রশ্নোত্তর',personnel:'পার্সোনেল',organization:'সংগঠন',training:'প্রশিক্ষণ',history:'ইতিহাস',rank:'পদমর্যাদা',post:'পদ',uniform:'ইউনিফর্ম',equipment:'সরঞ্জাম',badge:'ব্যাজ',career:'ক্যারিয়ার',capability:'সক্ষমতা',archive:'আর্কাইভ',force:'বাহিনী'} as Record<string,string>)[cat] ?? cat : cat === 'history' ? 'History' : cat === 'capability' ? 'Capabilities' : `${cat}s`}
          </button>
        ))}
      </div>
      <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain p-2.5 sm:p-3 space-y-1" role="listbox" aria-label={t(lang, 'Search results', 'খোঁজার ফলাফল')}>
        {query.trim() === '' ? (
          <div className="py-8 px-4 text-center">
            <div className="text-xs text-stone-500 uppercase tracking-wider mb-2 font-mono">{t(lang, 'Suggested Searches', 'প্রস্তাবিত খোঁজ')}</div>
            <div className="flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
              {['General', 'মেজর', 'পতাকা', 'flag', 'FAQ', 'ARTDOC', 'COMBAN', 'BIPSOT', 'কিলো ফ্লাইট', 'জাদুঘর', 'SWADS', 'navy captain'].map((sugg) => (
                <button key={sugg} onClick={() => setQuery(sugg)} className="min-h-11 px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-xs text-stone-300 border border-stone-800 transition-colors cursor-pointer">{sugg}</button>
              ))}
            </div>
          </div>
        ) : results.length > 0 ? (
          results.map((res, i) => (
            <button key={`${res.category}-${res.id}`} role="option" aria-selected={i === activeIndex}
              onMouseEnter={() => setActiveIndex(i)} onClick={() => select(res)}
              className={`group w-full text-left flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${i === activeIndex ? 'bg-emerald-950/40 border-emerald-700/60' : 'bg-stone-900/40 border-stone-800/60 hover:bg-emerald-950/40 hover:border-emerald-700/60'}`}>
              <span className="flex items-center gap-3 min-w-0">
                <span className="p-2 rounded-lg bg-stone-900 text-emerald-400 group-hover:text-[#c5a059] transition-colors shrink-0">{icon(res.category)}</span>
                <span className="min-w-0">
                  <span className="text-sm font-semibold text-stone-100 group-hover:text-[#c5a059] flex items-center gap-2">
                    <span className="truncate">{res.title}</span>
                    <span className="text-[10px] font-mono font-normal uppercase text-stone-400 px-1.5 py-0.5 rounded bg-stone-800 shrink-0">{res.category}</span>
                  </span>
                  <span className="block text-xs text-stone-400 line-clamp-1">{res.subtitle}</span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] shrink-0" />
            </button>
          ))
        ) : (
          <div className="py-12 text-center text-stone-500">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-40 text-stone-400" />
            <p className="text-sm font-medium text-stone-300">{t(lang, 'No matching records found', 'কোনো মিল পাওয়া যায়নি')}</p>
            <p className="text-xs text-stone-500 mt-1">{t(lang, 'Try "MiG-29", "Captain", "মেজর" or "জাদুঘর".', '"MiG-29", "Captain", "মেজর" বা "জাদুঘর" লিখে দেখুন।')}</p>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
