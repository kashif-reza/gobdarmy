import React, { useState, useMemo } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { InsigniaView } from '../components/InsigniaView';
import { RankCategory, RankItem } from '../types/tactical';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Award,
  ArrowUpDown,
} from 'lucide-react';

const FORCES = ['Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force'] as const;

// One clear rank list, arranged senior-to-junior like the Wikipedia rank
// tables. Each group is a slice of one category, in hierarchy order.
const GROUPS: [string, string, RankCategory, number, number][] = [
  ['General / Flag / Air Officers', 'জেনারেল / ফ্ল্যাগ / এয়ার অফিসার', 'Commissioned Officer', 0, 4],
  ['Senior Officers', 'জ্যেষ্ঠ অফিসার', 'Commissioned Officer', 4, 7],
  ['Junior Officers', 'কনিষ্ঠ অফিসার', 'Commissioned Officer', 7, 11],
  ['Junior Commissioned / Warrant Officers', 'জুনিয়র কমিশন্ড / ওয়ারেন্ট অফিসার', 'Junior Commissioned Officer', 0, 3],
  ['Non-Commissioned Officers', 'নন-কমিশন্ড অফিসার', 'Non-Commissioned Officer', 0, 3],
  ['Other Ranks', 'অন্যান্য পদমর্যাদা', 'Other Rank', 0, 3],
];

export const RanksView: React.FC = () => {
  const { ranks, setSelectedRank, setActiveView } = useShowcase();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'hierarchy-desc' | 'hierarchy-asc'>('hierarchy-desc');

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
      <button
        onClick={() => setSelectedRank(r)}
        className="flex items-center gap-2 text-left hover:text-[#c5a059] cursor-pointer"
        title={`${r.name} — ${r.careerLevel}. Click for details, responsibilities and compare.`}
      >
        <InsigniaView rank={r} size="sm" />
        <span>
          <span className="block font-semibold text-stone-100">{r.name}</span>
          <span className="block text-[11px] text-[#c5a059]">{r.nativeName}</span>
        </span>
      </button>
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
            Rank insignia shown here are schematic illustrations drawn from the rank description — not photographs of the official insignia.
          </p>
        </div>

        <button
          onClick={() => setActiveView('compare')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-200 transition-colors w-fit"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#c5a059]" />
          <span>Open Comparison Workbench</span>
        </button>
      </div>

      {/* Short intro for ISSB students */}
      <section className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 shadow-lg">
        <h2 className="text-sm font-bold text-stone-100 font-display">How ranks work · পদমর্যাদা কীভাবে কাজ করে</h2>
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
      </section>

      {/* Control Bar: Search & Interactive Filters — these filter the list below */}
      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rank by name — English or বাংলা (e.g., Major, মেজর, Wing Commander)..."
              className="w-full pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setSortOrder(sortOrder === 'hierarchy-desc' ? 'hierarchy-asc' : 'hierarchy-desc')
              }
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Reverse the list order"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#c5a059]" />
              <span>
                {sortOrder === 'hierarchy-desc' ? 'Top Rank First' : 'Entry Rank First'}
              </span>
            </button>

            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-3 border-t border-stone-800/80">
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
            {['all', ...FORCES].map((f) => {
              const label = f === 'all' ? 'All Forces' : f.replace('Bangladesh ', '');
              return (
                <button
                  key={f}
                  onClick={() => setSelectedForce(f)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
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
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-stone-800 text-stone-100 font-medium'
                  : 'text-stone-400 hover:text-stone-300'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-stone-800 text-[#c5a059] font-medium'
                    : 'text-stone-400 hover:text-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-stone-500">
          Showing {visibleCount} of {ranks.length} ranks — one list, each rank once.
        </p>
      </div>

      {/* The single rank list — Wikipedia-style equivalence table, senior to junior */}
      {visibleCount > 0 ? (
        <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 shadow-lg overflow-x-auto">
          <h2 className="text-xl font-bold text-stone-100 font-display">Rank List — Army · Navy · Air Force · পদমর্যাদার তালিকা</h2>
          <p className="text-xs text-stone-400 mt-1 max-w-3xl">
            Arranged senior-to-junior like the Wikipedia rank tables: general/flag/air officers, senior
            officers, junior officers, junior commissioned/warrant officers, NCOs and other ranks. Each
            row aligns the three services by equivalence. Click a rank for details. Insignia are schematic
            and labelled. Sources: Military ranks of Bangladesh (Wikipedia, CC BY-SA, paraphrased) +
            official service rank pages, checked 2026-12-15.
          </p>
          {groups.map(([group, groupBn, cat, from, to]) => {
            if (selectedCategory !== 'all' && selectedCategory !== cat) return null;
            const byForce = (force: string) =>
              ranks
                .filter((r) => r.force === force && r.category === cat)
                .sort((a, b) => a.hierarchyLevel - b.hierarchyLevel)
                .slice(from, to);
            const columns = visibleForces.map((force) => byForce(force));
            // Keep equivalence rows aligned; a row shows only if a cell in it matches.
            const rowIndexes = Array.from({ length: Math.max(...columns.map((c) => c.length), 0) }, (_, i) => i).filter(
              (i) => columns.some((c) => c[i] && matches(c[i])),
            );
            if (!rowIndexes.length) return null;
            if (sortOrder === 'hierarchy-asc') rowIndexes.reverse();
            const forceBn: Record<string, string> = {
              'Bangladesh Army': 'সেনাবাহিনী',
              'Bangladesh Navy': 'নৌবাহিনী',
              'Bangladesh Air Force': 'বিমান বাহিনী',
            };
            return (
              <div key={group} className="mt-5">
                <h3 className="text-sm font-bold text-emerald-400 font-display">{group} · {groupBn}</h3>
                <table className="w-full text-xs mt-2 min-w-[680px]">
                  <thead>
                    <tr className="text-left text-stone-400 border-b border-stone-800">
                      {visibleForces.map((force) => (
                        <th key={force} className="py-2 pr-3" style={{ width: `${100 / visibleForces.length}%` }}>
                          {force} · {forceBn[force]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rowIndexes.map((i) => (
                      <tr key={i} className="border-b border-stone-800/60 align-middle">
                        {columns.map((col, ci) => (
                          <td key={ci} className="py-2.5 pr-3">
                            {col[i] && matches(col[i]) ? cell(col[i]) : <span className="text-stone-600">—</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
          <p className="text-[11px] text-stone-500 mt-4">
            Navy has one extra junior-officer step (Midshipman → Acting Sub Lieutenant → Sub Lieutenant), so
            junior-officer rows align by equivalence, not by identical count. NATO OF/OR codes are not shown
            where official Bangladeshi sources do not state them.
          </p>
        </section>
      ) : (
        <div className="py-16 text-center text-stone-500 bg-[#090f0c] border border-stone-800 rounded-2xl">
          <Award className="w-10 h-10 mx-auto mb-3 opacity-40 text-stone-400" />
          <h3 className="text-base font-semibold text-stone-300">No ranks matching your criteria</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, selecting "All Forces", or clicking reset.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-xs text-stone-200 border border-stone-700"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
