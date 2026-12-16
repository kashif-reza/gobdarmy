import React, { useState, useMemo, useEffect } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { useLang, t } from '../utils/i18n';
import { EquipmentCategory } from '../types/tactical';
import { Search, RotateCcw, SlidersHorizontal, Shield, ChevronRight, Bookmark } from 'lucide-react';
import { PhotoFilter, PhotoFilterValue, PhotoKindBadge, PHOTO_KIND_LABELS, hasRealPhoto, matchesPhotoFilter, photoKindOf } from '../components/PhotoFilter';
import type { PhotoKind } from '../types/tactical';
import { ItemImage } from '../components/ItemImage';
import { EquipmentLayer2, Layer2Sheet } from '../components/TwoLayerDetail';
import { equipmentFields, EQUIPMENT_STATUSES, EQUIPMENT_STATUS_LABELS } from '../utils/equipmentFields';
import type { EquipmentStatus } from '../types/tactical';

export const EquipmentView: React.FC = () => {
  const { equipment, addToCompare, isComparing, toggleFavorite, isFavorite, routeItemId, openItemRoute, closeItemRoute } = useShowcase();
  const lang = useLang();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'force' | 'category'>('name');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterValue>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | EquipmentStatus>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(36);
  const [selectedId, setSelectedId] = useState<string | null>(routeItemId);
  const [sheetOpen, setSheetOpen] = useState(false);
  useEffect(() => { setVisibleCount(36); }, [searchQuery, selectedForce, selectedCategory, photoFilter, selectedStatus, sortBy]);
  useEffect(() => {
    if (routeItemId) { setSelectedId(routeItemId); if (window.innerWidth < 1024) setSheetOpen(true); }
    else setSheetOpen(false);
  }, [routeItemId]);

  const categories: EquipmentCategory[] = [
    'Aviation & Combat Aircraft',
    'Naval Fleet & Surface Vessels',
    'Armored Vehicles & Tanks',
    'Artillery & Rocket Systems',
    'Air Defense & Missiles',
    'Infantry & Small Arms',
    'Sensors, Radar & Comms',
    'Naval Weapons & Systems',
    'Engineering, Logistics & Support',
    'Protective & Tactical Gear',
  ];
  const shortLabel: Record<string, string> = {
    'Aviation & Combat Aircraft': 'Aircraft',
    'Naval Fleet & Surface Vessels': 'Ships & Fleet',
    'Armored Vehicles & Tanks': 'Armour & Tanks',
    'Artillery & Rocket Systems': 'Artillery & Rockets',
    'Air Defense & Missiles': 'Air Defence',
    'Infantry & Small Arms': 'Weapons & Small Arms',
    'Sensors, Radar & Comms': 'Radar & Comms',
    'Naval Weapons & Systems': 'Naval Weapons',
    'Engineering, Logistics & Support': 'Engineering & Logistics',
    'Protective & Tactical Gear': 'Tactical Gear',
  };

  const photoKindCounts = useMemo(() => {
    const counts: Record<PhotoKind, number> = {
      bangladesh: 0, representative: 0, similar: 0, schematic: 0, illustration: 0, placeholder: 0,
    };
    for (const eq of equipment) counts[photoKindOf(eq)] += 1;
    return counts;
  }, [equipment]);
  const withImage = equipment.length - photoKindCounts.placeholder;

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const eq of equipment) counts.set(eq.category, (counts.get(eq.category) ?? 0) + 1);
    return counts;
  }, [equipment]);

  const statusCounts = useMemo(() => {
    const counts = new Map<EquipmentStatus, number>();
    for (const eq of equipment) {
      const st = equipmentFields(eq).status;
      counts.set(st, (counts.get(st) ?? 0) + 1);
    }
    return counts;
  }, [equipment]);

  const filteredEquipment = useMemo(() => {
    const list = equipment.filter((eq) => {
      const matchesSearch =
        eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.generalPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.manufacturerOrigin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (eq.nativeName ?? '').includes(searchQuery) ||
        (eq.photoDifference ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (eq.photoDifferenceBn ?? '').includes(searchQuery) ||
        equipmentFields(eq).manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        equipmentFields(eq).countryOfOrigin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        EQUIPMENT_STATUS_LABELS[equipmentFields(eq).status].en.toLowerCase().includes(searchQuery.toLowerCase()) ||
        EQUIPMENT_STATUS_LABELS[equipmentFields(eq).status].bn.includes(searchQuery);

      const matchesForce = selectedForce === 'all' || eq.force === selectedForce;
      const matchesCategory = selectedCategory === 'all' || eq.category === selectedCategory;

      const matchesStatus = selectedStatus === 'all' || equipmentFields(eq).status === selectedStatus;
      return matchesSearch && matchesForce && matchesCategory && matchesStatus && matchesPhotoFilter(eq, photoFilter);
    });
    return [...list].sort((a, b) =>
      sortBy === 'name'
        ? a.name.localeCompare(b.name)
        : sortBy === 'force'
          ? a.force.localeCompare(b.force) || a.name.localeCompare(b.name)
          : a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
    );
  }, [equipment, searchQuery, selectedForce, selectedCategory, sortBy, photoFilter, selectedStatus]);

  const selected = equipment.find((e) => e.id === selectedId) ?? filteredEquipment[0] ?? equipment[0];
  const openLayer2 = (id: string) => { setSelectedId(id); openItemRoute('equipment', id); if (window.innerWidth < 1024) setSheetOpen(true); };
  const handleReset = () => {
    setSearchQuery('');
    setSelectedForce('all');
    setSelectedCategory('all');
    setSortBy('name');
    setPhotoFilter('all');
    setSelectedStatus('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
          {t(lang, 'Defense Platforms & Service Belongings', 'প্রতিরক্ষা প্ল্যাটফর্ম ও সরঞ্জাম')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          {t(lang, 'Equipment & Fleet Explorer', 'সরঞ্জাম ও নৌবহর')}
        </h1>
        <p className="text-sm text-stone-400 mt-1 max-w-2xl leading-relaxed">
          {t(lang, 'Layer 1: recognise each item in seconds. Tap for Layer 2 full details. One list, each item once; planned types are never shown as in service.', 'স্তর ১: প্রতিটি আইটেম দ্রুত চিনুন। পূর্ণ বিবরণের জন্য স্তর ২ খুলুন। একটাই তালিকা, প্রতিটি একবার।')}
        </p>
      </div>

      {/* Search and Filters */}
      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(lang, 'Search weapons, ships, aircraft… e.g. BD-08, ট্যাংক, missile', 'অস্ত্র, জাহাজ, বিমান খুঁজুন… যেমন BD-08, ট্যাংক')}
              className="w-full min-h-11 pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-base sm:text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="equipment-sort" className="text-[11px] font-mono text-stone-500 uppercase">
              Sort
            </label>
            <select
              id="equipment-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'force' | 'category')}
              className="min-h-11 px-2.5 py-2 rounded-xl bg-stone-900 border border-stone-700 text-base sm:text-xs text-stone-200 focus:outline-none focus:border-[#c5a059] cursor-pointer"
            >
              <option value="name">Name (A–Z)</option>
              <option value="force">Service</option>
              <option value="category">Category</option>
            </select>
            <button
              onClick={handleReset}
              className="min-h-11 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <button type="button" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} className="lg:hidden min-h-11 w-full flex items-center justify-center gap-2 rounded-xl bg-stone-900 border border-stone-700 text-sm text-stone-200 cursor-pointer"><SlidersHorizontal className="w-4 h-4 text-[#c5a059]" />{t(lang, showFilters ? 'Hide filters' : 'Filters', showFilters ? 'ফিল্টার লুকান' : 'ফিল্টার')}</button>
        <div className={`${showFilters ? 'block' : 'hidden'} lg:block space-y-4`}>
        <PhotoFilter value={photoFilter} onChange={setPhotoFilter} total={equipment.length} withPhoto={equipment.filter(hasRealPhoto).length} noun="equipment items" />

        {/* Service-status filter (Phase 7) */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs" role="group" aria-label="Service status filter">
          <span className="text-[11px] font-mono uppercase text-stone-500 mr-1">{t(lang, 'Status', 'অবস্থা')}</span>
          <button
            onClick={() => setSelectedStatus('all')}
            className={`min-h-11 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${selectedStatus === 'all' ? 'bg-stone-800 text-stone-100 font-medium' : 'text-stone-400 hover:text-stone-300'}`}
          >
            {t(lang, 'All statuses', 'সব অবস্থা')} ({equipment.length})
          </button>
          {EQUIPMENT_STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`min-h-11 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${selectedStatus === st ? 'bg-stone-800 text-[#c5a059] font-medium' : 'text-stone-400 hover:text-stone-300'}`}
            >
              {lang === 'bn' ? EQUIPMENT_STATUS_LABELS[st].bn : EQUIPMENT_STATUS_LABELS[st].en} ({statusCounts.get(st) ?? 0})
            </button>
          ))}
        </div>

        <p className="text-[11px] text-stone-500 leading-relaxed">
          {t(lang, 'Honest image counts', 'ছবির সৎ হিসাব')}: {withImage} of {equipment.length}{' '}
          {t(lang, 'items show a credited image', 'আইটেমে কৃতিত্বসহ ছবি আছে')} —{' '}
          {(['bangladesh', 'representative', 'similar', 'schematic', 'illustration', 'placeholder'] as PhotoKind[])
            .map((k) => `${PHOTO_KIND_LABELS[k].en} / ${PHOTO_KIND_LABELS[k].bn} ${photoKindCounts[k]}`)
            .join(' · ')}
          . {t(lang, 'Representative = same type, other service; Similar = a related variant, not this item.', 'প্রতিনিধি = একই ধরন, অন্য বাহিনী; সদৃশ = কাছাকাছি সংস্করণ, এই আইটেম নয়।')}
        </p>

        <p className="text-[11px] font-mono text-stone-500 pt-1" aria-live="polite">
          Showing {filteredEquipment.length} of {equipment.length} equipment items
          {selectedCategory !== 'all' ? ` · ${selectedCategory}` : ''}
          {selectedForce !== 'all' ? ` · ${selectedForce}` : ''}
          {photoFilter === 'with' ? ' · With photo / ছবিসহ' : photoFilter === 'without' ? ' · Without photo / ছবি ছাড়া' : ''}
          {selectedStatus !== 'all' ? ` · ${EQUIPMENT_STATUS_LABELS[selectedStatus].en} / ${EQUIPMENT_STATUS_LABELS[selectedStatus].bn}` : ''}
        </p>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-3 border-t border-stone-800/80">
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
            {['all', 'Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force'].map((f) => (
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
                {shortLabel[cat] ?? cat} ({categoryCounts.get(cat) ?? 0})
              </button>
            ))}
          </div>
        </div>
        </div>
      </div>

      {/* Equipment Grid — Layer 1 list + Layer 2 detail (laptop) */}
      {filteredEquipment.length === 0 ? (
        <div className="py-20 text-center text-stone-500 bg-[#090f0c] border border-stone-800 rounded-2xl p-8 space-y-3">
          <Shield className="w-10 h-10 mx-auto text-stone-600 opacity-60" />
          <h3 className="text-lg font-bold text-stone-200">No equipment matches these filters</h3>
          <p className="text-xs text-stone-400 max-w-md mx-auto leading-relaxed">
            {'Try a different search term, service, or category — every category above has items.'}
          </p>
          <button
            onClick={handleReset}
            className="min-h-11 mt-1 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-200 cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-6">
      <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredEquipment.slice(0, visibleCount).map((eq) => {
          const comparing = isComparing(eq.id);
          const favorited = isFavorite(eq.id);
          return (
            <div
              key={eq.id}
              className={`group h-full rounded-2xl bg-[#090f0c] border overflow-hidden shadow-lg transition-all flex flex-col justify-between ${selected?.id === eq.id ? 'border-[#c5a059]' : 'border-stone-800 hover:border-stone-700'}`}
            >
              {/* Image Preview */}
              <div
                onClick={() => openLayer2(eq.id)}
                className="relative aspect-[16/10] overflow-hidden cursor-pointer"
              >
                <ItemImage
                  variant="equipment"
                  src={eq.image}
                  kind={photoKindOf(eq)}
                  credit={eq.photoCredit}
                  alt={eq.nativeName ? `${eq.name} · ${eq.nativeName}` : eq.name}
                  className="absolute inset-0"
                  imgClassName="group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute top-3 left-3">
                  <PhotoKindBadge item={eq} />
                </div>

                <div className="absolute top-3 right-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(eq.id, 'equipment', eq);
                    }}
                    className={`min-h-11 min-w-11 p-1.5 rounded-lg border backdrop-blur-sm transition-colors cursor-pointer ${
                      favorited
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                        : 'bg-black/60 text-stone-300 border-white/20 hover:text-white'
                    }`}
                    title={favorited ? 'Remove Favorite' : 'Save Favorite'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${favorited ? 'fill-emerald-400' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase text-emerald-400">{eq.force} · {eq.category}</span>
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-medium ${EQUIPMENT_STATUS_LABELS[equipmentFields(eq).status].className}`}>
                      {lang === 'bn' ? EQUIPMENT_STATUS_LABELS[equipmentFields(eq).status].bn : EQUIPMENT_STATUS_LABELS[equipmentFields(eq).status].en}
                    </span>
                  </div>
                  <h3
                    onClick={() => openLayer2(eq.id)}
                    className="text-lg font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors font-display cursor-pointer mt-0.5"
                  >
                    {eq.name}
                  </h3>
                  {eq.nativeName && <div className="text-xs text-emerald-300/90 mt-0.5">{eq.nativeName}</div>}
                  <p className="text-sm text-stone-400 line-clamp-2 leading-relaxed mt-2">
                    {eq.generalPurpose}
                  </p>
                </div>

                <p className="text-[11px] text-stone-500 truncate" title={eq.photoCredit}>{eq.photoCredit ? eq.photoCredit.split('—')[0].trim() : t(lang, 'No verified free photo yet', 'যাচাই করা মুক্ত ছবি নেই')}</p>

                {/* Footer Controls */}
                <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-xs">
                  <button
                    onClick={() => addToCompare(eq, 'equipment')}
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
                    onClick={() => openLayer2(eq.id)}
                    className="min-h-11 flex items-center gap-1 text-[#c5a059] hover:underline font-semibold cursor-pointer"
                  >
                    <span>{t(lang, 'Details', 'বিবরণ')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {visibleCount < filteredEquipment.length && (
        <button type="button" onClick={() => setVisibleCount((n) => n + 36)} className="min-h-11 w-full mt-5 rounded-xl bg-stone-900 border border-stone-700 text-sm text-stone-100 cursor-pointer">
          {t(lang, `Show more (${filteredEquipment.length - visibleCount} remaining)`, `আরও দেখুন (${filteredEquipment.length - visibleCount}টি বাকি)`)}
        </button>
      )}
      </div>
      {selected && <aside className="hidden lg:block sticky top-4" aria-label={t(lang, 'Equipment details', 'সরঞ্জামের বিবরণ')}><EquipmentLayer2 item={selected} /></aside>}
      </div>
      )}
      {sheetOpen && selected && (
        <Layer2Sheet label={selected.name} onClose={closeItemRoute}>
          <EquipmentLayer2 item={selected} onClose={closeItemRoute} />
        </Layer2Sheet>
      )}
    </div>
  );
};
