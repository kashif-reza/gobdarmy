import React, { useState, useMemo } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { InsigniaView } from '../components/InsigniaView';
import { RankCategory } from '../types/tactical';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Award,
  ChevronRight,
  Shield,
  ArrowUpDown,
  Filter,
} from 'lucide-react';

export const RanksView: React.FC = () => {
  const { ranks, setSelectedRank, addToCompare, isComparing, setActiveView } = useShowcase();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'hierarchy-desc' | 'hierarchy-asc'>('hierarchy-desc');

  // Filtered & Sorted Ranks
  const filteredRanks = useMemo(() => {
    let list = ranks.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.careerLevel.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesForce = selectedForce === 'all' || r.force === selectedForce;
      const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;

      return matchesSearch && matchesForce && matchesCategory;
    });

    list.sort((a, b) => {
      if (sortOrder === 'hierarchy-desc') {
        return a.hierarchyLevel - b.hierarchyLevel; // 1 (General) first
      } else {
        return b.hierarchyLevel - a.hierarchyLevel; // Sainik first
      }
    });

    return list;
  }, [ranks, searchQuery, selectedForce, selectedCategory, sortOrder]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedForce('all');
    setSelectedCategory('all');
    setSortOrder('hierarchy-desc');
  };

  const categories: RankCategory[] = [
    'Commissioned Officer',
    'Junior Commissioned Officer',
    'Non-Commissioned Officer',
    'Other Rank',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-800 pb-5">
        <div>
          <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
            Military Hierarchy & Insignias
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
            Rank Catalog & Hierarchy Explorer
          </h1>
          <p className="text-sm text-stone-400 mt-1 max-w-2xl">
            Explore the official ranks, shoulder insignia devices, general command responsibilities, and verified three-service rank equivalencies.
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

      {/* Control Bar: Search & Interactive Filters */}
      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
        {/* Row 1: Search & Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rank by name (e.g., General, Major, Captain, Wing Commander)..."
              className="w-full pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Sort Toggle */}
            <button
              onClick={() =>
                setSortOrder(sortOrder === 'hierarchy-desc' ? 'hierarchy-asc' : 'hierarchy-desc')
              }
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Sort by Hierarchy"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#c5a059]" />
              <span>
                {sortOrder === 'hierarchy-desc' ? 'Top Rank First' : 'Entry Rank First'}
              </span>
            </button>

            {/* Reset Filters */}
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

        {/* Row 2: Force Filter Tabs & Category Filter Chips */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-3 border-t border-stone-800/80">
          {/* Force Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
            {['all', 'Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force'].map((f) => {
              const label =
                f === 'all'
                  ? 'All Forces'
                  : f.replace('Bangladesh ', '');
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

          {/* Category Tabs */}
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
      </div>


      {/* Beautiful rank list — Wikipedia-style equivalence table, senior to junior */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 shadow-lg overflow-x-auto">
        <h2 className="text-xl font-bold text-stone-100 font-display">Rank List — Army · Navy · Air Force · পদমর্যাদার তালিকা</h2>
        <p className="text-xs text-stone-400 mt-1 max-w-3xl">Arranged senior-to-junior like the Wikipedia rank tables: general/flag/air officers, senior officers, junior officers, junior commissioned/warrant officers, NCOs and other ranks. Each row aligns the three services by equivalence. Click a rank for details. Insignia are schematic and labelled. Sources: Military ranks of Bangladesh (Wikipedia, CC BY-SA, paraphrased) + official service rank pages, checked 2026-12-15.</p>
        {([
          ['General / Flag / Air Officers', 'Commissioned Officer', 0, 4],
          ['Senior Officers', 'Commissioned Officer', 4, 7],
          ['Junior Officers', 'Commissioned Officer', 7, 11],
          ['Junior Commissioned / Warrant Officers', 'Junior Commissioned Officer', 0, 3],
          ['Non-Commissioned Officers', 'Non-Commissioned Officer', 0, 3],
          ['Other Ranks', 'Other Rank', 0, 3],
        ] as [string, RankCategory, number, number][]).map(([group, cat, from, to]) => {
          const byForce = (force: string) => ranks.filter((r) => r.force === force && r.category === cat).sort((a, b) => a.hierarchyLevel - b.hierarchyLevel).slice(from, to);
          const army = byForce('Bangladesh Army'); const navy = byForce('Bangladesh Navy'); const baf = byForce('Bangladesh Air Force');
          const rows = Math.max(army.length, navy.length, baf.length);
          if (!rows) return null;
          const cell = (r: typeof army[number] | undefined) => r ? (
            <button onClick={() => setSelectedRank(r)} className="flex items-center gap-2 text-left hover:text-[#c5a059] cursor-pointer">
              <InsigniaView rank={r} size="sm" />
              <span><span className="block font-semibold text-stone-100">{r.name}</span><span className="block text-[11px] text-[#c5a059]">{r.nativeName}</span></span>
            </button>
          ) : <span className="text-stone-600">—</span>;
          return (
            <div key={group} className="mt-5">
              <h3 className="text-sm font-bold text-emerald-400 font-display">{group}</h3>
              <table className="w-full text-xs mt-2 min-w-[680px]">
                <thead><tr className="text-left text-stone-400 border-b border-stone-800"><th className="py-2 pr-3 w-1/3">Bangladesh Army · সেনাবাহিনী</th><th className="py-2 pr-3 w-1/3">Bangladesh Navy · নৌবাহিনী</th><th className="py-2 w-1/3">Bangladesh Air Force · বিমান বাহিনী</th></tr></thead>
                <tbody>
                  {Array.from({ length: rows }).map((_, i) => (
                    <tr key={i} className="border-b border-stone-800/60 align-middle">
                      <td className="py-2.5 pr-3">{cell(army[i])}</td>
                      <td className="py-2.5 pr-3">{cell(navy[i])}</td>
                      <td className="py-2.5">{cell(baf[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
        <p className="text-[11px] text-stone-500 mt-4">Navy has one extra junior-officer step (Midshipman → Acting Sub Lieutenant → Sub Lieutenant), so junior-officer rows align by equivalence, not by identical count. NATO OF/OR codes are not shown where official Bangladeshi sources do not state them.</p>
      </section>

      {/* Ranks Catalog Grid */}
      {filteredRanks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRanks.map((rank) => {
            const comparing = isComparing(rank.id);
            return (
              <div
                key={rank.id}
                className="group rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 p-5 shadow-lg transition-all flex flex-col justify-between space-y-4"
              >
                {/* Top Card Bar */}
                <div className="flex items-start justify-between gap-3">
                  <div
                    onClick={() => setSelectedRank(rank)}
                    className="flex items-center gap-3.5 cursor-pointer flex-1"
                  >
                    <InsigniaView rank={rank} size="md" />
                    <div>
                      <div className="text-[10px] font-mono uppercase text-emerald-400">
                        {rank.force.replace('Bangladesh ', '')} · Tier {rank.hierarchyLevel}
                      </div>
                      <h3 className="text-lg font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors font-display">
                        {rank.name}
                      </h3>
                      <div className="text-xs text-[#c5a059] font-display">{rank.nativeName}</div>
                    </div>
                  </div>
                </div>

                {/* Body Meta */}
                <div
                  onClick={() => setSelectedRank(rank)}
                  className="space-y-2 cursor-pointer flex-1"
                >
                  <div className="text-xs text-stone-300 font-medium flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#c5a059]" />
                    <span>{rank.careerLevel}</span>
                  </div>
                  <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                    {rank.generalResponsibilities[0]}
                  </p>
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-stone-800 flex items-center justify-between text-xs">
                  <button
                    onClick={() => addToCompare(rank, 'rank')}
                    disabled={comparing}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                      comparing
                        ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                        : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border-stone-700'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3 text-[#c5a059]" />
                    <span>{comparing ? 'In Compare' : 'Compare'}</span>
                  </button>

                  <button
                    onClick={() => setSelectedRank(rank)}
                    className="flex items-center gap-1 text-[#c5a059] hover:underline font-medium cursor-pointer"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
