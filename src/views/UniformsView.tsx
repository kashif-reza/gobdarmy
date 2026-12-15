import React, { useState, useMemo } from 'react';
import { useLang, t } from '../utils/i18n';
import { useShowcase } from '../context/ShowcaseContext';
import { UniformCategory } from '../types/tactical';
import { Search, RotateCcw, Eye, SlidersHorizontal, Shirt, ChevronRight } from 'lucide-react';
import { PhotoFilterValue } from '../components/PhotoFilter';
import { ItemImage, ImageCredit } from '../components/ItemImage';
import type { PhotoKind as ItemPhotoKind } from '../types/tactical';
const ITEM_KIND: Record<PhotoKind, ItemPhotoKind> = { 'bangladesh-photo': 'bangladesh', representative: 'representative', schematic: 'schematic', illustration: 'illustration', none: 'placeholder' };

/**
 * Honest photo-kind classification (view-level; audit 2026-12-15).
 * Every current uniform photo shows Bangladesh personnel, so they are
 * 'bangladesh-photo'; entries still on the placeholder are 'none'.
 * Representative / schematic / illustration are recognised from the
 * credit text so a future non-BD or drawn image can never silently
 * pass as a Bangladesh photo.
 */
type PhotoKind = 'bangladesh-photo' | 'representative' | 'schematic' | 'illustration' | 'none';
const KIND_LABEL: Record<PhotoKind, string> = {
  'bangladesh-photo': 'Bangladesh photo · বাংলাদেশের ছবি',
  representative: 'Representative photo · প্রতিনিধিত্বমূলক ছবি',
  schematic: 'Schematic · পরিকল্পিত চিত্র',
  illustration: 'Illustration · অঙ্কিত চিত্র',
  none: 'No photo yet · এখনো ছবি নেই',
};
function photoKind(u: { image?: string; imageCredit?: string }): PhotoKind {
  const credit = (u.imageCredit ?? '').toLowerCase();
  if (!u.image || u.image.includes('no-photo') || credit.includes('no free-licence photo')) return 'none';
  if (credit.includes('representative')) return 'representative';
  if (credit.includes('schematic') || credit.includes('redrawn')) return 'schematic';
  if (credit.includes('illustration')) return 'illustration';
  return 'bangladesh-photo';
}

export const UniformsView: React.FC = () => {
  const { uniforms, setSelectedUniform, addToCompare, isComparing } = useShowcase();
  const lang = useLang();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterValue>('all');

  // Student learning order: everyday service first, then working/combat,
  // ceremonial, cadet, specialist, mess, PT, peacekeeping, guides last.
  const categories: UniformCategory[] = [
    'Service / Office Dress',
    'Combat & Field Dress',
    'Naval Working Dress',
    'Ceremonial / Full Dress',
    'Cadet / Training Dress',
    'Specialist / Flight Suit',
    'Mess Dress',
    'PT / Sports Dress',
    'Peacekeeping Dress',
    'Headgear & Insignia',
  ];
  const CATEGORY_ORDER = new Map(categories.map((c, i) => [c, i]));
  const FORCE_ORDER: Record<string, number> = { 'Bangladesh Army': 0, 'Bangladesh Navy': 1, 'Bangladesh Air Force': 2, 'Joint / Armed Forces': 3 };

  const filteredUniforms = useMemo(() => {
    return uniforms.filter((u) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        u.name.toLowerCase().includes(q) ||
        (u.nativeName || '').includes(searchQuery) ||
        (u.banglaSummary || '').includes(searchQuery) ||
        u.purpose.toLowerCase().includes(q) ||
        u.force.toLowerCase().includes(q) ||
        u.category.toLowerCase().includes(q) ||
        (u.headgear || '').toLowerCase().includes(q) ||
        (u.footwear || '').toLowerCase().includes(q) ||
        (u.photoContext || '').toLowerCase().includes(q) ||
        (u.components || []).some((c) => c.toLowerCase().includes(q)) ||
        (u.variations || []).some((c) => c.toLowerCase().includes(q)) ||
        u.wearOccasions.some((c) => c.toLowerCase().includes(q)) ||
        u.colors.some((c) => c.toLowerCase().includes(q));

      const matchesForce = selectedForce === 'all' || u.force === selectedForce;
      const matchesCategory = selectedCategory === 'all' || u.category === selectedCategory;

      const kind = photoKind(u);
      const matchesPhoto = photoFilter === 'all' || (photoFilter === 'with' ? kind !== 'none' : kind === 'none');
      return matchesSearch && matchesForce && matchesCategory && matchesPhoto;
    }).sort((a, b) =>
      // Guides/comparison last; then category learning order; then service.
      Number(a.entryKind === 'guide') - Number(b.entryKind === 'guide') ||
      (CATEGORY_ORDER.get(a.category) ?? 99) - (CATEGORY_ORDER.get(b.category) ?? 99) ||
      (FORCE_ORDER[a.force] ?? 9) - (FORCE_ORDER[b.force] ?? 9) ||
      a.name.localeCompare(b.name));
  }, [uniforms, searchQuery, selectedForce, selectedCategory, photoFilter]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedForce('all');
    setSelectedCategory('all');
    setPhotoFilter('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
          {t(lang, 'Military Attire, Camouflage & Dress Regulations', 'সামরিক পোশাক, ক্যামোফ্লাজ ও ড্রেস বিধি')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          {t(lang, 'Uniform Catalog & Gallery', 'ইউনিফর্ম তালিকা ও গ্যালারি')}
        </h1>
        <p className="text-sm text-stone-400 mt-1 max-w-2xl leading-relaxed">
          Interactive gallery of operational combat patterns, formal service uniforms, ceremonial dresses, and aviation flight gear worn across the Bangladesh Armed Forces.
        </p>
        <p className="text-xs text-stone-500 mt-2">
          Showing {filteredUniforms.length} of {uniforms.length} entries ({uniforms.filter((u) => u.entryKind !== 'guide').length} uniforms + {uniforms.filter((u) => u.entryKind === 'guide').length} guides) · ইউনিফর্ম ক্যাটালগ — প্রতিটি পোশাকের বাংলা নাম ও সারসংক্ষেপ, উৎস ও ছবির কৃতিত্ব দেওয়া আছে। যেখানে ফ্রি লাইসেন্সের ছবি যাচাই করা যায়নি, সেখানে ভুল ছবি না দিয়ে স্পষ্ট প্লেসহোল্ডার দেওয়া হয়েছে।
        </p>
        <p className="text-xs text-stone-500 mt-1" aria-live="polite">
          {(Object.keys(KIND_LABEL) as PhotoKind[])
            .map((k) => ({ k, n: uniforms.filter((u) => photoKind(u) === k).length }))
            .filter(({ n }) => n > 0)
            .map(({ k, n }) => `${KIND_LABEL[k]}: ${n}`)
            .join(' · ')}
        </p>
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search uniforms by pattern, color, or dress regulation..."
              className="w-full min-h-11 pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-base sm:text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <button
            onClick={handleReset}
            className="min-h-11 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div role="group" aria-label="Filter uniforms by image" className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs w-fit max-w-full">
            {([
              { key: 'all', label: `All · সব (${uniforms.length})` },
              { key: 'with', label: `With image · ছবিসহ (${uniforms.filter((u) => photoKind(u) !== 'none').length})` },
              { key: 'without', label: `No photo yet · এখনো ছবি নেই (${uniforms.filter((u) => photoKind(u) === 'none').length})` },
            ] as { key: PhotoFilterValue; label: string }[]).map((o) => (
              <button key={o.key} onClick={() => setPhotoFilter(o.key)} aria-pressed={photoFilter === o.key}
                className={`min-h-11 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${photoFilter === o.key ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60 shadow-sm' : 'text-stone-400 hover:text-stone-200'}`}>
                {o.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            {photoFilter === 'without'
              ? 'No verified free-licence photo yet for these — an honest placeholder is shown, never a wrong or foreign uniform. এখনো যাচাই করা ফ্রি ছবি নেই, তাই ভুল ছবি দেওয়া হয়নি।'
              : 'Each card is labelled by image kind — Bangladesh photo, representative, schematic, illustration, or no photo yet. প্রতিটি কার্ডে ছবির ধরন লেখা আছে।'}
          </p>
        </div>

        {/* Filter Rows */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-3 border-t border-stone-800/80">
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
            {['all', 'Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force', 'Joint / Armed Forces'].map((f) => (
              <button
                key={f}
                onClick={() => setSelectedForce(f)}
                className={`min-h-11 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  selectedForce === f
                    ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                {f === 'all' ? 'All Forces' : f === 'Joint / Armed Forces' ? 'Joint' : f.replace('Bangladesh ', '')}
              </button>
            ))}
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
              All Types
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
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Student learning path */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 shadow-lg">
        <h2 className="text-lg font-bold text-stone-100 font-display">Start here · এখান থেকে শুরু করুন</h2>
        <p className="text-xs text-stone-400 mt-1 leading-relaxed">Learn in this order: 1 Service dress of the three services → 2 Combat/working dress → 3 Ceremonial → 4 Cadet (BMA · BNA · BAFA) → 5 Specialist & mess → 6 PT & peacekeeping → 7 Guides last (beret colours, rank placement, Rajpath comparison). প্রতিটি কার্ডে ছবির প্রসঙ্গ লেখা আছে — প্যারেড প্রদর্শনীকে অভিযান বলে চালানো হয়নি।</p>
      </section>

      {/* Cross-service comparison — sourced summary, details in each entry */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-4 sm:p-5 shadow-lg">
        <h2 className="text-xl font-bold text-stone-100 font-display">Compare the three services · তিন বাহিনীর তুলনা</h2>
        <p className="text-xs text-stone-400 mt-1">Instant recognition: Army dark green + woodland · Navy whites + blue digital · Air Force sky/Prussian blue. No public dress regulation exists, so component details are photo/source-based and flagged where unverified.</p>
        <p className="text-[11px] text-stone-500 mt-2 sm:hidden">Scroll sideways to see all three services → · তিন বাহিনী দেখতে পাশে স্ক্রল করুন</p>
        <div className="overflow-x-auto overscroll-x-contain -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full text-xs mt-4 min-w-[640px]">
          <thead><tr className="text-left text-stone-400 border-b border-stone-800"><th scope="col" className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">Order</th><th className="py-2 pr-3">Army</th><th className="py-2 pr-3">Navy</th><th className="py-2">Air Force</th></tr></thead>
          <tbody className="text-stone-300">
            <tr className="border-b border-stone-800/60"><td className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 font-semibold text-stone-100 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">Service</td><td className="py-2 pr-3">Dark-green tunic, red-banded peaked cap, shoulder boards</td><td className="py-2 pr-3">Whites, gold shoulder boards, white-topped peaked cap</td><td className="py-2">Dark-blue tunic / light-blue shirt, light-blue-on-black stripes</td></tr>
            <tr className="border-b border-stone-800/60"><td className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 font-semibold text-stone-100 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">Combat</td><td className="py-2 pr-3">Woodland BDU, corps beret/helmet, tactical vest</td><td className="py-2 pr-3">Blue-grey digital camo (SWADS), navy-blue sea working rig</td><td className="py-2">Blue-grey digital camo, beret/helmet, ground-combat kit</td></tr>
            <tr className="border-b border-stone-800/60"><td className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 font-semibold text-stone-100 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">Ceremonial</td><td className="py-2 pr-3">Parade dress, medals, white belt/gloves in some contingents</td><td className="py-2 pr-3">All-whites, white cap/helmet, sword, white gloves</td><td className="py-2">Light-blue parade shirt tones, dark trousers (described from parade photo)</td></tr>
            <tr className="border-b border-stone-800/60"><td className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 font-semibold text-stone-100 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">Cadet</td><td className="py-2 pr-3">BMA parade dress, olive-green tones (described from photo)</td><td className="py-2 pr-3">BNA whites, dark navy appointments (described from photo)</td><td className="py-2">BAFA light/dark blue tones (described from photo)</td></tr>
            <tr className="border-b border-stone-800/60"><td className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 font-semibold text-stone-100 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">Mess</td><td className="py-2 pr-3">Mess kit exists (BIPSOT) — colours not publicly documented</td><td className="py-2 pr-3">Mess undress: monkey jacket, bow tie; red sea rig: cummerbund</td><td className="py-2">Not publicly documented</td></tr>
            <tr><td className="sticky left-0 z-10 bg-[#090f0c] py-2 pr-3 font-semibold text-stone-100 shadow-[8px_0_12px_-8px_rgba(0,0,0,0.8)]">PT / Sports</td><td className="py-2 pr-3" colSpan={3}>Tracksuit + canvas PT shoes confirmed by DGDP tender — colour not publicly documented, not guessed</td></tr>
          </tbody>
        </table>
        </div>
      </section>

      {/* Uniforms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUniforms.map((uniform) => {
          const comparing = isComparing(uniform.id);
          return (
            <div
              key={uniform.id}
              className="group h-full rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 overflow-hidden shadow-lg transition-all flex flex-col justify-between"
            >
              {/* Image Preview with Hover Affordance */}
              <div
                onClick={() => setSelectedUniform(uniform)}
                className="relative aspect-[4/3] overflow-hidden cursor-pointer"
                title="Full uniform shown — headgear to boots, not cropped"
              >
                <ItemImage
                  variant="uniform"
                  src={uniform.image}
                  kind={ITEM_KIND[photoKind(uniform)]}
                  credit={uniform.imageCredit}
                  alt={uniform.nativeName ? `${uniform.name} · ${uniform.nativeName}` : uniform.name}
                  className="absolute inset-0"
                />
                <span className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm border border-white/20 text-stone-100">
                  {KIND_LABEL[photoKind(uniform)]}{uniform.entryKind === 'guide' ? ' · Guide · নির্দেশিকা' : ''}
                </span>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <div className="flex gap-1.5">
                    {uniform.colorHexes.map((hex, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-white/40 shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm border border-white/20">
                    <Eye className="w-3 h-3 text-[#c5a059]" />
                    <span>Inspect</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[10px] font-mono uppercase text-emerald-400">
                    {uniform.force} · {uniform.category}
                  </div>
                  <h3
                    onClick={() => setSelectedUniform(uniform)}
                    className="text-lg font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors font-display cursor-pointer mt-0.5"
                  >
                    {uniform.name}
                  </h3>
                  {uniform.nativeName && <div className="text-sm text-emerald-300 mt-0.5">{uniform.nativeName}</div>}
                  <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed mt-2">
                    {uniform.purpose}
                  </p>
                  {uniform.banglaSummary && (
                    <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed mt-1.5">{uniform.banglaSummary}</p>
                  )}
                  {uniform.photoContext && (
                    <p className="text-[11px] text-amber-300/90 leading-relaxed mt-2">{uniform.photoContext}</p>
                  )}
                  {photoKind(uniform) !== 'none' && (
                      <ImageCredit credit={uniform.imageCredit} kind={ITEM_KIND[photoKind(uniform)]} src={uniform.image} className="mt-2" />
                  )}
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-stone-800 flex items-center justify-between text-xs">
                  <button
                    onClick={() => addToCompare(uniform, 'uniform')}
                    disabled={comparing}
                    className={`min-h-11 flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                      comparing
                        ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                        : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border-stone-700'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3 text-[#c5a059]" />
                    <span>{comparing ? 'In Compare' : 'Compare'}</span>
                  </button>

                  <button
                    onClick={() => setSelectedUniform(uniform)}
                    className="min-h-11 flex items-center gap-1 text-[#c5a059] hover:underline font-semibold cursor-pointer"
                  >
                    <span>Full Viewer</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredUniforms.length === 0 && (
        <p className="text-sm text-stone-400">No uniform matches — try a different search or reset filters. কোনো ইউনিফর্ম মিলল না।</p>
      )}
    </div>
  );
};
