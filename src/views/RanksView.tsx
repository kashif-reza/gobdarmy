import React, { useState, useMemo, useEffect } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { InsigniaView } from '../components/InsigniaView';
import { RankCategory, RankItem } from '../types/tactical';
import { INSIGNIA_COUNTS } from '../data/rankInsigniaData';
import { useLang, t } from '../utils/i18n';
import { RankLayer2, Layer2Sheet } from '../components/TwoLayerDetail';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Award,
  ArrowUpDown,
} from 'lucide-react';

const FORCES = ['Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force'] as const;

// One clear rank list, arranged senior-to-junior like the Wikipedia rank
// tables. Groups are defined by hierarchyLevel bounds (not array slice
// position), so a local overlay add/delete can never shift a rank into
// the wrong group or hide a counted rank.
const GROUPS: [string, string, RankCategory, number, number][] = [
  ['General / Flag / Air Officers', 'জেনারেল / ফ্ল্যাগ / এয়ার অফিসার', 'Commissioned Officer', 1, 4],
  ['Senior Officers', 'জ্যেষ্ঠ অফিসার', 'Commissioned Officer', 5, 7],
  ['Junior Officers', 'কনিষ্ঠ অফিসার', 'Commissioned Officer', 8, 11],
  ['Junior Commissioned / Warrant Officers', 'জুনিয়র কমিশন্ড / ওয়ারেন্ট অফিসার', 'Junior Commissioned Officer', 1, 99],
  ['Non-Commissioned Officers', 'নন-কমিশন্ড অফিসার', 'Non-Commissioned Officer', 1, 99],
  ['Other Ranks', 'অন্যান্য পদমর্যাদা', 'Other Rank', 1, 99],
];

export const RanksView: React.FC = () => {
  const { ranks, setActiveView, addToCompare, isComparing, compareItems, routeItemId, openItemRoute, closeItemRoute } = useShowcase();
  const lang = useLang();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'hierarchy-desc' | 'hierarchy-asc'>('hierarchy-desc');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(routeItemId);
  const [sheetOpen, setSheetOpen] = useState(false);
  useEffect(() => {
    if (routeItemId) { setSelectedId(routeItemId); if (window.innerWidth < 1024) setSheetOpen(true); }
    else setSheetOpen(false);
  }, [routeItemId]);
  const selected = ranks.find((r) => r.id === selectedId) ?? ranks.find((r) => r.id === 'army-general') ?? ranks[0];
  const openLayer2 = (r: RankItem) => { setSelectedId(r.id); openItemRoute('ranks', r.id); if (window.innerWidth < 1024) setSheetOpen(true); };

  const categories: RankCategory[] = [
    'Commissioned Officer',
    'Junior Commissioned Officer',
    'Non-Commissioned Officer',
    'Other Rank',
  ];

  // Search and filters act on the single rank list below — there is no
  // second presentation of the same ranks on this page.
  const matches = (r: RankItem) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.nativeName.toLowerCase().includes(q) ||
      r.careerLevel.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.force.toLowerCase().includes(q);
    const matchesForce = selectedForce === 'all' || r.force === selectedForce;
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    return matchesSearch && matchesForce && matchesCategory;
  };

  const visibleCount = useMemo(() => ranks.filter(matches).length, [ranks, searchQuery, selectedForce, selectedCategory]);
  const visibleForces = selectedForce === 'all' ? [...FORCES] : FORCES.filter((f) => f === selectedForce);
  const groups = sortOrder === 'hierarchy-desc' ? GROUPS : [...GROUPS].reverse();

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedForce('all');
    setSelectedCategory('all');
    setSortOrder('hierarchy-desc');
  };

  const cell = (r: RankItem | undefined) =>
    r ? (
      <span className="flex items-center gap-1.5">
        <button
          onClick={() => openLayer2(r)}
          className="flex min-h-11 items-center gap-2 text-left hover:text-[#c5a059] cursor-pointer min-w-0"
          title={`${r.name} — ${r.careerLevel}. ${t(lang, 'Click for details', 'বিস্তারিত দেখুন')}`}
        >
          <InsigniaView rank={r} size="xs" showLabel={false} />
          <span className="min-w-0">
            <span className="block font-semibold text-stone-100 leading-snug break-words">{r.name}</span>
            <span className="block text-[11px] text-[#c5a059]">{r.nativeName}</span>
          </span>
        </button>
        <button
          onClick={() => addToCompare(r, 'rank')}
          disabled={isComparing(r.id)}
          aria-label={`${t(lang, 'Compare', 'তুলনা করুন')}: ${r.name}`}
          title={isComparing(r.id) ? t(lang, 'In comparison', 'তুলনায় আছে') : t(lang, 'Add to compare', 'তুলনায় যোগ করুন')}
          className={`p-1 min-h-11 min-w-11 flex items-center justify-center rounded-md border shrink-0 ${isComparing(r.id) ? 'border-[#c5a059] text-[#c5a059] cursor-not-allowed' : 'border-stone-700 text-stone-400 hover:text-[#c5a059] cursor-pointer'}`}
        >
          <SlidersHorizontal className="w-3 h-3" />
        </button>
      </span>
    ) : (
      <span className="text-stone-600">—</span>
    );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-800 pb-5">
        <div>
          <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
            Military Hierarchy & Insignias
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
            Ranks — Army · Navy · Air Force
          </h1>
          <p className="text-sm text-stone-400 mt-1 max-w-2xl">
            One clear list of every rank, senior to junior, with the three services aligned by
            equivalence. Click any rank for its career level, responsibilities and compare option.
          </p>
          <p className="text-[11px] text-stone-500 mt-2 max-w-2xl">
            {t(lang,
              `Insignia: ${INSIGNIA_COUNTS.available} of ${INSIGNIA_COUNTS.total} ranks show researched Bangladesh insignia (Wikimedia Commons, credited); ${INSIGNIA_COUNTS.schematic} Air Force officers show labelled schematics of the documented light-blue-on-black band pattern (no Bangladesh file exists; RAF stand-ins never shown); ${INSIGNIA_COUNTS.none} ranks wear no insignia; ${INSIGNIA_COUNTS.unavailable} are labelled unavailable — never invented.`,
              `পদচিহ্ন: ${INSIGNIA_COUNTS.total}টি পদের মধ্যে ${INSIGNIA_COUNTS.available}টিতে গবেষণাভিত্তিক বাংলাদেশি পদচিহ্ন (উইকিমিডিয়া কমন্স, কৃতিত্বসহ); বিমান বাহিনীর ${INSIGNIA_COUNTS.schematic}জন অফিসারের ক্ষেত্রে নথিভুক্ত হালকা-নীল/কালো ব্যান্ডের নকশা (SCHEMATIC লেখা আছে); ${INSIGNIA_COUNTS.none}টি পদে পদচিহ্ন নেই; ${INSIGNIA_COUNTS.unavailable}টি “পাওয়া যায়নি” — বানানো নয়।`)}
          </p>
        </div>

        <button
          onClick={() => setActiveView('compare')}
          className="min-h-11 flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-200 transition-colors w-fit"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#c5a059]" />
          <span>{t(lang, 'Open Comparison Workbench', 'তুলনা খুলুন')}{compareItems.length ? ` (${compareItems.length})` : ''}</span>
        </button>
      </div>

      {/* Short intro for ISSB students */}
      <details className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 shadow-lg group">
        <summary className="min-h-11 flex items-center text-sm font-bold text-stone-100 font-display cursor-pointer">{t(lang, "How ranks work — tap to open", "পদমর্যাদা কীভাবে কাজ করে — খুলতে ট্যাপ করুন")}</summary>
        <p className="text-xs text-stone-400 mt-1 leading-relaxed max-w-3xl">
          Commissioned officers lead and command. Junior commissioned / warrant officers are senior
          specialists between officers and soldiers. Non-commissioned officers lead small teams, and
          other ranks are the trained soldiers, sailors and airmen. Ranks in the same row are
          equivalents — the same level in a different service, with a different name.
        </p>
        <p className="text-xs text-stone-400 mt-1 leading-relaxed max-w-3xl">
          কমিশন্ড অফিসাররা নেতৃত্ব ও কমান্ড দেন। জুনিয়র কমিশন্ড / ওয়ারেন্ট অফিসাররা অফিসার ও সৈনিকদের
          মাঝখানের জ্যেষ্ঠ বিশেষজ্ঞ। নন-কমিশন্ড অফিসাররা ছোট দল পরিচালনা করেন, আর অন্যান্য পদমর্যাদার
          সদস্যরা প্রশিক্ষিত সৈনিক, নাবিক ও বিমানসেনা। একই সারির পদগুলো সমমর্যাদার — ভিন্ন বাহিনীতে
          একই স্তর, শুধু নাম আলাদা।
        </p>
      </details>

      {/* Control Bar: Search & Interactive Filters — these filter the list below */}
      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(lang, 'Search rank — English or বাংলা (Major, মেজর, Wing Commander)…', 'পদ খুঁজুন — Major, মেজর, Wing Commander…')}
              className="w-full min-h-11 pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-base sm:text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setSortOrder(sortOrder === 'hierarchy-desc' ? 'hierarchy-asc' : 'hierarchy-desc')
              }
              className="min-h-11 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Reverse the list order"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#c5a059]" />
              <span>
                {sortOrder === 'hierarchy-desc' ? t(lang, 'Top Rank First', 'শীর্ষ পদ আগে') : t(lang, 'Entry Rank First', 'প্রবেশ পদ আগে')}
              </span>
            </button>

            <button
              onClick={handleResetFilters}
              className="min-h-11 flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t(lang, 'Reset', 'রিসেট')}</span>
            </button>
          </div>
        </div>

        <button type="button" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} className="lg:hidden min-h-11 w-full flex items-center justify-center gap-2 rounded-xl bg-stone-900 border border-stone-700 text-sm text-stone-200 cursor-pointer"><SlidersHorizontal className="w-4 h-4 text-[#c5a059]" />{t(lang, showFilters ? 'Hide filters' : 'Filters', showFilters ? 'ফিল্টার লুকান' : 'ফিল্টার')}</button>
        <div className={`${showFilters ? 'flex' : 'hidden'} lg:flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-3 border-t border-stone-800/80`}>
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
            {['all', ...FORCES].map((f) => {
              const label = f === 'all' ? t(lang, 'All Forces', 'সব বাহিনী') : t(lang, f.replace('Bangladesh ', ''), f === 'Bangladesh Army' ? 'সেনাবাহিনী' : f === 'Bangladesh Navy' ? 'নৌবাহিনী' : 'বিমান বাহিনী');
              return (
                <button
                  key={f}
                  onClick={() => setSelectedForce(f)}
                  className={`min-h-11 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                    selectedForce === f
                      ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60 shadow-sm'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs w-full md:w-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`min-h-11 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-stone-800 text-stone-100 font-medium'
                  : 'text-stone-400 hover:text-stone-300'
              }`}
            >
              {t(lang, 'All Categories', 'সব শ্রেণি')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-11 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-stone-800 text-[#c5a059] font-medium'
                    : 'text-stone-400 hover:text-stone-300'
                }`}
              >
                {t(lang, cat, cat === 'Commissioned Officer' ? 'কমিশন্ড অফিসার' : cat === 'Junior Commissioned Officer' ? 'জুনিয়র কমিশন্ড অফিসার' : cat === 'Non-Commissioned Officer' ? 'নন-কমিশন্ড অফিসার' : 'অন্যান্য পদমর্যাদা')}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-stone-500">
          {t(lang, `Showing ${visibleCount} of ${ranks.length} ranks — one list, each rank once.`, `${ranks.length}টি পদের মধ্যে ${visibleCount}টি — একটি তালিকা, প্রতিটি পদ একবার।`)}
        </p>
      </div>

      {/* The single rank list — Wikipedia-style equivalence table, senior to junior */}
      {visibleCount > 0 ? (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start lg:gap-6">
        <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-4 sm:p-5 shadow-lg">
          <h2 className="text-xl font-bold text-stone-100 font-display">Rank List — Army · Navy · Air Force · পদমর্যাদার তালিকা</h2>
          <p className="text-xs text-stone-400 mt-1 max-w-3xl">
            Arranged senior-to-junior like the Wikipedia rank tables: general/flag/air officers, senior
            officers, junior officers, junior commissioned/warrant officers, NCOs and other ranks. Each
            row aligns the three services by equivalence. Click a rank for details; use the small compare button to add it to comparison. Sources: Military ranks of Bangladesh (Wikipedia, CC BY-SA, paraphrased) +
            official service rank pages, checked 2026-12-15.
          </p>
          {/* Phone Layer 1: stacked cards, no sideways table */}
          <div className="sm:hidden mt-4 space-y-5">
            {groups.map(([group, groupBn, cat, from, to]) => {
              if (selectedCategory !== 'all' && selectedCategory !== cat) return null;
              const rows = ranks.filter((r) => r.category === cat && r.hierarchyLevel >= from && r.hierarchyLevel <= to && matches(r))
                .sort((a,b) => sortOrder === 'hierarchy-asc' ? b.hierarchyLevel - a.hierarchyLevel : a.hierarchyLevel - b.hierarchyLevel);
              if (!rows.length) return null;
              return <div key={group}><h3 className="text-sm font-bold text-emerald-400 font-display">{group} · {groupBn}</h3>
                <div className="mt-2 divide-y divide-stone-800 rounded-xl border border-stone-800 overflow-hidden">
                  {rows.map((r) => <div key={r.id} className={`flex items-center gap-2 p-2 ${selected?.id===r.id?'bg-emerald-950/40':''}`}>{cell(r)}<span className="ml-auto text-[11px] text-stone-400 text-right shrink-0">{r.force.replace('Bangladesh ','')}<span className="block">{r.careerLevel}</span></span></div>)}
                </div></div>;
            })}
          </div>
          <div className="hidden sm:block">
          {groups.map(([group, groupBn, cat, from, to]) => {
            if (selectedCategory !== 'all' && selectedCategory !== cat) return null;
            const inGroup = (r: RankItem) =>
              r.category === cat && r.hierarchyLevel >= from && r.hierarchyLevel <= to;
            const columns = visibleForces.map((force) =>
              ranks.filter((r) => r.force === force && inGroup(r)).sort((a, b) => a.hierarchyLevel - b.hierarchyLevel),
            );
            // Rows align by hierarchyLevel equivalence, not array position.
            const levels = [...new Set(columns.flatMap((c) => c.map((r) => r.hierarchyLevel)))].sort((a, b) => a - b);
            const rowIndexes = levels.filter((level) =>
              columns.some((c) => { const r = c.find((x) => x.hierarchyLevel === level); return r && matches(r); }),
            );
            if (!rowIndexes.length) return null;
            const orderedLevels = sortOrder === 'hierarchy-asc' ? [...rowIndexes].reverse() : rowIndexes;
            const forceBn: Record<string, string> = {
              'Bangladesh Army': 'সেনাবাহিনী',
              'Bangladesh Navy': 'নৌবাহিনী',
              'Bangladesh Air Force': 'বিমান বাহিনী',
            };
            return (
              <div key={group} className="mt-5">
                <h3 className="text-sm font-bold text-emerald-400 font-display">{group} · {groupBn}</h3>
                <div className="overflow-x-auto overscroll-x-contain -mx-4 px-4 sm:mx-0 sm:px-0">
                <table className={`w-full text-xs mt-2 ${visibleForces.length > 1 ? 'min-w-[680px]' : ''}`}>
                  <caption className="sr-only">{group} — {visibleForces.join(', ')}</caption>
                  <thead>
                    <tr className="text-left text-stone-400 border-b border-stone-800">
                      {visibleForces.map((force, fi) => (
                        <th key={force} scope="col" className={`py-2 pr-3 ${fi === 0 && visibleForces.length > 1 ? 'sticky left-0 z-10 bg-[#090f0c] shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]' : ''}`} style={{ width: `${100 / visibleForces.length}%` }}>
                          {force} · {forceBn[force]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orderedLevels.map((level) => (
                      <tr key={level} className="border-b border-stone-800/60 align-middle">
                        {columns.map((col, ci) => {
                          const r = col.find((x) => x.hierarchyLevel === level);
                          return (
                            <td key={ci} className={`py-2.5 pr-3 ${ci === 0 && visibleForces.length > 1 ? 'sticky left-0 z-10 bg-[#090f0c] shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]' : ''}`}>
                              {r && matches(r) ? cell(r) : <span className="text-stone-600">—</span>}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            );
          })}
          </div>
          <p className="text-[11px] text-stone-500 mt-4">
            Navy has one extra junior-officer step (Midshipman → Acting Sub Lieutenant → Sub Lieutenant), so
            junior-officer rows align by equivalence, not by identical count. NATO OF/OR codes are not shown
            where official Bangladeshi sources do not state them.
          </p>
        </section>
        {selected && <aside className="hidden lg:block sticky top-4" aria-label={t(lang,'Rank details','পদের বিবরণ')}><RankLayer2 item={selected} onSelect={openLayer2} /></aside>}
        </div>
      ) : (
        <div className="py-16 text-center text-stone-500 bg-[#090f0c] border border-stone-800 rounded-2xl">
          <Award className="w-10 h-10 mx-auto mb-3 opacity-40 text-stone-400" />
          <h3 className="text-base font-semibold text-stone-300">{t(lang, 'No ranks matching your criteria', 'কোনো পদ মিলল না')}</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            {t(lang, 'Try adjusting your search, selecting All Forces, or clicking reset.', 'খোঁজ বদলান, সব বাহিনী বেছে নিন, বা রিসেট করুন।')}
          </p>
          <button
            onClick={handleResetFilters}
            className="min-h-11 mt-4 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-xs text-stone-200 border border-stone-700"
          >
            {t(lang, 'Reset Filters', 'ফিল্টার রিসেট')}
          </button>
        </div>
      )}
      {sheetOpen && selected && <Layer2Sheet label={`${selected.name} — ${selected.nativeName}`} onClose={closeItemRoute}><RankLayer2 item={selected} onSelect={openLayer2} onClose={closeItemRoute} /></Layer2Sheet>}
    </div>
  );
};
