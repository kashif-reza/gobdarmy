import React, { useState, useMemo } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { useLang, t } from '../utils/i18n';
import { BadgeCategory } from '../types/tactical';
import { InsigniaView } from '../components/InsigniaView';
import { Search, RotateCcw, Bookmark, ChevronRight, Award, Shield } from 'lucide-react';
import { PhotoFilterValue } from '../components/PhotoFilter';
import { ItemImage, ImageCredit } from '../components/ItemImage';
import type { PhotoKind as ItemPhotoKind } from '../types/tactical';
const ITEM_KIND: Record<PhotoKind, ItemPhotoKind> = { 'bangladesh-photo': 'bangladesh', representative: 'representative', schematic: 'schematic', illustration: 'illustration', none: 'placeholder' };

/**
 * Honest photo-kind classification (view-level, because core badges live
 * in defenseData.ts and expansion badges in expansionData.ts; audit
 * 2026-12-15). Medal images here are illustrations/cut-outs, not
 * photographs, and the redrawn formation sign is a schematic — neither
 * may be counted or labelled as a "photo". Only a credit that explicitly
 * says representative/schematic/illustration changes the kind, and a
 * badge with no image is 'none' (schematic icon only, never the badge).
 * NOTE 2026-12-15: BAF Pilot Brevet Commons file
 * "Bangladesh Air Force (BAF) Aviator Badge.png" claims CC BY-SA 4.0
 * but its file page lists author "Unknown author" and source
 * wingcollector.com with no permission — licence not trustworthy, so
 * the brevet deliberately stays 'none' until a verified free image.
 */
type PhotoKind = 'bangladesh-photo' | 'representative' | 'schematic' | 'illustration' | 'none';
const KIND_LABEL: Record<PhotoKind, string> = {
  'bangladesh-photo': 'Bangladesh photo · বাংলাদেশের ছবি',
  representative: 'Representative photo · প্রতিনিধিত্বমূলক ছবি',
  schematic: 'Schematic — not official insignia · পরিকল্পিত চিত্র — অফিসিয়াল ইনসিগনিয়া নয়',
  illustration: 'Illustration · অঙ্কিত চিত্র',
  none: 'No photo yet · এখনো ছবি নেই',
};
function photoKind(b: { image?: string; imageCredit?: string }): PhotoKind {
  const credit = (b.imageCredit ?? '').toLowerCase();
  if (!b.image || b.image.includes('no-photo') || credit.includes('no free-licence photo')) return 'none';
  if (credit.includes('bangladesh photo')) return 'bangladesh-photo';
  if (credit.includes('representative')) return 'representative';
  if (credit.includes('schematic') || credit.includes('redrawn') || b.image.toLowerCase().includes('.svg')) return 'schematic';
  // All remaining badge/medal images in this catalogue are illustrations
  // or cut-outs (credits say so); never upgrade one to "photo" by default.
  return 'illustration';
}

export const BadgesView: React.FC = () => {
  const { badges, setSelectedBadge, toggleFavorite, isFavorite } = useShowcase();
  const lang = useLang();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterValue>('all');

  const categories: BadgeCategory[] = [
    'National Gallantry Decoration',
    'Qualification & Specialist',
    'Service Badge',
    'Rank Insignia',
    'Unit Insignia',
  ];

  const filteredBadges = useMemo(() => {
    return badges.filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.meaning.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.eligibility.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesForce = selectedForce === 'all' || b.force === selectedForce;
      const matchesCategory = selectedCategory === 'all' || b.category === selectedCategory;

      const kind = photoKind(b);
      const matchesPhoto = photoFilter === 'all' || (photoFilter === 'with' ? kind !== 'none' : kind === 'none');
      return matchesSearch && matchesForce && matchesCategory && matchesPhoto;
    });
  }, [badges, searchQuery, selectedForce, selectedCategory, photoFilter]);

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
          {t(lang, 'Heraldry, Gallantry Awards & Qualification Devices', 'বীরত্বের পুরস্কার ও যোগ্যতার ব্যাজ')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          {t(lang, 'Badges, Insignia & Decorations', 'ব্যাজ, ইনসিগনিয়া ও পদক')}
        </h1>
        <p className="text-sm text-stone-400 mt-1 max-w-2xl leading-relaxed">
          Explore the highest national military awards, airborne wings, naval dolphin pins, pilot brevets, and service insignia earned through extraordinary valor and rigorous qualification.
        </p>
        <p className="text-[11px] text-stone-500 mt-2 max-w-2xl">
          Medals with a free-licence image show that image with credit (some are illustrations of the medal). Badges without a verified free image are shown as schematic illustrations — not the official insignia. Future-war gallantry categories have no known recipients yet.
        </p>
        <p className="text-xs text-stone-500 mt-1" aria-live="polite">
          {(Object.keys(KIND_LABEL) as PhotoKind[])
            .map((k) => ({ k, n: badges.filter((b) => photoKind(b) === k).length }))
            .filter(({ n }) => n > 0)
            .map(({ k, n }) => `${KIND_LABEL[k]}: ${n}`)
            .join(' · ')}
          {' '}— medal illustrations are not photographs. পদকের অঙ্কিত চিত্রকে ছবি বলা হয়নি।
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search badges by title, gallantry name, or qualification criteria..."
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
          <div role="group" aria-label="Filter badges by image" className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs w-fit max-w-full">
            {([
              { key: 'all', label: `All · সব (${badges.length})` },
              { key: 'with', label: `With image · ছবিসহ (${badges.filter((b) => photoKind(b) !== 'none').length})` },
              { key: 'without', label: `No photo yet · এখনো ছবি নেই (${badges.filter((b) => photoKind(b) === 'none').length})` },
            ] as { key: PhotoFilterValue; label: string }[]).map((o) => (
              <button key={o.key} onClick={() => setPhotoFilter(o.key)} aria-pressed={photoFilter === o.key}
                className={`min-h-11 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${photoFilter === o.key ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60 shadow-sm' : 'text-stone-400 hover:text-stone-200'}`}>
                {o.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            {photoFilter === 'without'
              ? 'No verified free-licence image yet for these — schematic icon only, not the official insignia, and never a wrong badge. এখনো যাচাই করা ফ্রি ছবি নেই।'
              : '“With image” includes medal illustrations and the redrawn schematic sign — each card is labelled by kind, so an illustration is never called a photo. প্রতিটি কার্ডে ছবির ধরন লেখা আছে।'}
          </p>
        </div>
        <p className="text-[11px] font-mono text-stone-500" aria-live="polite">Showing {filteredBadges.length} of {badges.length} badges{photoFilter === 'with' ? ' · With image / ছবিসহ' : photoFilter === 'without' ? ' · No photo yet / এখনো ছবি নেই (schematic illustration only)' : ''}</p>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-3 border-t border-stone-800/80">
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
            {['all', 'Joint / Armed Forces', 'Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force'].map((f) => (
              <button
                key={f}
                onClick={() => setSelectedForce(f)}
                className={`min-h-11 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  selectedForce === f
                    ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                {f === 'all' ? 'All Forces' : f.replace('Bangladesh ', '')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs w-full md:w-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`min-h-11 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'all' ? 'bg-stone-800 text-stone-100 font-medium' : 'text-stone-400 hover:text-stone-300'
              }`}
            >
              All Types
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-11 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === cat ? 'bg-stone-800 text-[#c5a059] font-medium' : 'text-stone-400 hover:text-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBadges.map((badge) => {
          const favorited = isFavorite(badge.id);
          return (
            <div
              key={badge.id}
              className="group h-full rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 p-5 shadow-lg transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                {!badge.image && (
                  <div className="mb-4 rounded-xl border border-dashed border-stone-700 p-3 text-[11px] text-stone-400 leading-relaxed">
                    {KIND_LABEL.none} — no verified free-licence image yet; schematic illustration only, not the official insignia. পরিকল্পিত চিত্র — অফিসিয়াল ইনসিগনিয়া নয়।
                  </div>
                )}
                {badge.image && (
                  <div className="mb-4">
                    <span className="inline-block text-[10px] font-mono px-2 py-0.5 mb-2 rounded bg-stone-900 border border-stone-700 text-stone-300">
                      {KIND_LABEL[photoKind(badge)]}
                    </span>
                    <ItemImage
                      variant="badge"
                      src={badge.image}
                      kind={ITEM_KIND[photoKind(badge)]}
                      credit={badge.imageCredit}
                      alt={badge.nativeName ? `${badge.name} · ${badge.nativeName}` : badge.name}
                      className="rounded-xl aspect-[16/10] w-full"
                    />
                    <ImageCredit credit={badge.imageCredit} kind={ITEM_KIND[photoKind(badge)]} src={badge.image} className="mt-1.5" />
                  </div>
                )}
                <div className="flex items-start justify-between gap-3">
                  <div
                    onClick={() => setSelectedBadge(badge)}
                    className="flex items-center gap-3.5 cursor-pointer flex-1"
                  >
                    <InsigniaView badge={badge} size="md" />
                    <div>
                      <div className="text-[10px] font-mono uppercase text-emerald-400">
                        {badge.force}
                      </div>
                      <h3 className="text-base font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors font-display">
                        {badge.name}
                      </h3>
                      {badge.nativeName && (
                        <div className="text-xs text-[#c5a059] font-display">{badge.nativeName}</div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => toggleFavorite(badge.id, 'badge', badge)}
                    className={`min-h-11 min-w-11 p-1.5 rounded-lg border transition-colors cursor-pointer ${
                      favorited
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                        : 'bg-stone-900 text-stone-400 border-stone-800 hover:text-white'
                    }`}
                    title={favorited ? 'Remove Favorite' : 'Save Favorite'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${favorited ? 'fill-emerald-400' : ''}`} />
                  </button>
                </div>

                <div className="mt-3">
                  <div className="text-[10px] font-mono text-stone-500 uppercase">Meaning & Purpose</div>
                  <p className="text-xs text-stone-300 line-clamp-2 leading-relaxed mt-0.5">
                    {badge.meaning}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-800 flex items-center justify-between text-xs">
                <span className="text-[10px] font-mono text-stone-500 uppercase">{badge.category}</span>
                <button
                  onClick={() => setSelectedBadge(badge)}
                  className="min-h-11 flex items-center gap-1 text-[#c5a059] hover:underline font-semibold cursor-pointer"
                >
                  <span>Details</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
