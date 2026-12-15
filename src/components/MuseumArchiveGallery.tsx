import React, { useState, useMemo } from 'react';
import { useLang, t } from '../utils/i18n';
import { useShowcase } from '../context/ShowcaseContext';
import { ArchivalExhibit } from '../data/archivalData';
import { soundEngine } from '../utils/audio';
import { ItemImage } from './ItemImage';
import type { PhotoKind } from '../types/tactical';
const ITEM_KIND: Record<ArchivalExhibit['photoKind'], PhotoKind> = { 'bd-photo': 'bangladesh', 'museum-photo': 'bangladesh', document: 'illustration' };
import {
  RotateCw,
  Search,
  Filter,
  Maximize2,
  Calendar,
  MapPin,
  Shield,
  Layers,
  Sparkles,
  Bookmark,
  Share2,
  Camera,
  Eye,
  BookOpen,
  Anchor,
  Plane,
  Grid3X3,
  List
} from 'lucide-react';

interface ArchivalFlipCardProps {
  exhibit: ArchivalExhibit;
  onExamine: (exhibit: ArchivalExhibit) => void;
}

const KIND_LABEL: Record<ArchivalExhibit['photoKind'], string> = {
  'bd-photo': 'Bangladesh photo',
  'museum-photo': 'Museum photo',
  document: 'Document',
};

const CreditLine: React.FC<{ exhibit: ArchivalExhibit }> = ({ exhibit }) => (
  <p className="text-[11px] leading-snug text-stone-500">
    {KIND_LABEL[exhibit.photoKind]}: {exhibit.photoCredit}{' '}
    <a
      href={exhibit.photoSource}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="text-[#c5a059] hover:underline whitespace-nowrap inline-block px-1 -mx-1 py-2 -my-2"
    >
      Source ↗
    </a>
  </p>
);

const ArchivalFlipCard: React.FC<ArchivalFlipCardProps> = ({ exhibit, onExamine }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const { toggleFavorite, isFavorite } = useShowcase();

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playCardFlip();
    setIsFlipped(!isFlipped);
  };

  const handleCardClick = () => {
    onExamine(exhibit);
  };

  const forceBadgeColor =
    exhibit.force === 'Bangladesh Army'
      ? 'border-emerald-700/60 bg-emerald-950/50 text-emerald-300'
      : exhibit.force === 'Bangladesh Navy'
      ? 'border-sky-700/60 bg-sky-950/50 text-sky-300'
      : exhibit.force === 'Bangladesh Air Force'
      ? 'border-indigo-700/60 bg-indigo-950/50 text-indigo-300'
      : 'border-amber-700/60 bg-amber-950/50 text-amber-300';

  return (
    <div
      className="relative h-[480px] w-full [perspective:1200px] group cursor-pointer"
      onClick={handleCardClick}
    >
      <div
        className={`relative w-full h-full duration-500 [transform-style:preserve-3d] transition-transform rounded-2xl ${
          isFlipped ? '[transform:rotateY(180deg)]' : ''
        }`}
      >
        {/* ================= CARD FRONT (Archival Photograph Presentation) ================= */}
        <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-[#c5a059]/60 shadow-xl overflow-hidden flex flex-col justify-between transition-colors">
          {/* Top Accession & Force Header */}
          <div className="p-3.5 flex items-center justify-between border-b border-stone-800/80 bg-[#060a08]/90">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#c5a059]/15 border border-[#c5a059]/40 text-[#c5a059]">
                {exhibit.accessionNumber}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded border ${forceBadgeColor}`}>
                {exhibit.force === 'National Defense Heritage' ? 'Heritage' : exhibit.force.replace('Bangladesh ', '')}
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(exhibit.id, 'exhibit', exhibit);
              }}
              className={`min-h-11 min-w-11 p-1.5 rounded-lg border transition-colors ${
                isFavorite(exhibit.id)
                  ? 'bg-[#c5a059]/20 border-[#c5a059] text-[#c5a059]'
                  : 'bg-stone-900 border-stone-800 text-stone-500 hover:text-stone-300'
              }`}
              title="Bookmark Photo"
            >
              <Bookmark className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Photo Frame with Fine Archival Mount */}
          <div className="relative flex-1 bg-stone-950 overflow-hidden flex items-center justify-center p-2.5">
            <ItemImage
              variant="museum"
              src={exhibit.image}
              kind={ITEM_KIND[exhibit.photoKind]}
              credit={exhibit.photoCredit}
              alt={exhibit.nativeTitle ? `${exhibit.title} · ${exhibit.nativeTitle}` : exhibit.title}
              className="w-full h-full rounded-lg shadow-md"
              imgClassName="group-hover:scale-105 transition-transform duration-500"
            />

            {/* Hover Inspect Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 [@media(hover:none)]:hidden">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onExamine(exhibit);
                }}
                className="min-h-11 px-3.5 py-1.5 rounded-lg bg-stone-900/95 border border-[#c5a059] text-xs font-semibold text-[#c5a059] flex items-center gap-1.5 shadow-xl hover:bg-[#c5a059] hover:text-stone-950 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Examine High-Res</span>
              </button>
            </div>

            {/* Era Tag */}
            <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-sm border border-stone-700/60 font-mono text-[10px] text-stone-300">
              {exhibit.era}
            </div>
          </div>

          {/* Bottom Card Information */}
          <div className="p-4 space-y-3 bg-[#090f0c]">
            <div>
              {exhibit.nativeTitle && (
                <div className="text-[11px] text-stone-400 font-display line-clamp-1">
                  {exhibit.nativeTitle}
                </div>
              )}
              <h3 className="text-sm font-bold text-stone-100 font-display group-hover:text-[#c5a059] transition-colors line-clamp-1">
                {exhibit.title}
              </h3>
              <p className="text-xs text-stone-400 line-clamp-2 mt-1 leading-relaxed">
                {exhibit.curatorialSummary}
              </p>
              <div className="mt-1.5">
                <CreditLine exhibit={exhibit} />
              </div>
            </div>

            {/* Flip Action Trigger Bar */}
            <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] font-mono text-stone-500 flex items-center gap-1 min-w-0">
                <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate max-w-[110px] min-[420px]:max-w-[130px]">{exhibit.locationOrUnit || 'Armed Forces'}</span>
              </span>

              <button
                onClick={handleFlip}
                className="min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-[#c5a059]/20 text-[#c5a059] border border-stone-700/80 hover:border-[#c5a059] text-xs font-medium transition-all shadow-sm cursor-pointer"
                title="Flip to read the story behind this image"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Flip Card</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================= CARD BACK ("Content Behind The Image" Dossier) ================= */}
        <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl bg-[#070c09] border border-[#c5a059]/70 shadow-2xl p-5 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3">
            {/* Dossier Header */}
            <div className="flex items-center justify-between border-b border-[#c5a059]/30 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#c5a059]/15 border border-[#c5a059]/40 font-mono text-[10px] font-bold text-[#c5a059]">
                  {exhibit.accessionNumber}
                </span>
                <span className="text-[11px] font-mono text-stone-400 uppercase">
                  Exhibit Notes
                </span>
              </div>
              <button
                onClick={handleFlip}
                className="min-h-11 min-w-11 p-1 rounded bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition-colors"
                title="Flip back to image"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#c5a059]" />
              </button>
            </div>

            <div>
              <div className="text-[11px] font-mono text-[#c5a059] uppercase tracking-wider">
                The Story Behind The Photograph
              </div>
              <h4 className="text-sm font-bold text-stone-100 font-display mt-0.5 line-clamp-2">
                {exhibit.title}
              </h4>
            </div>

            {/* Narrative Content */}
            <div className="text-xs text-stone-300 leading-relaxed space-y-2 font-serif max-h-44 overflow-y-auto pr-1 scrollbar-thin">
              {exhibit.storyBehindTheImage.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Technical Context Callout */}
            {exhibit.technicalContext && (
              <div className="p-2.5 rounded-lg bg-stone-950/80 border border-stone-800 text-[11px] font-sans">
                <span className="font-mono text-[10px] text-[#c5a059] uppercase block mb-0.5">
                  Hardware & Context:
                </span>
                <p className="text-stone-400 line-clamp-2">{exhibit.technicalContext}</p>
              </div>
            )}
          </div>

          <CreditLine exhibit={exhibit} />

          {/* Back Footer Actions */}
          <div className="pt-3 border-t border-stone-800 flex items-center justify-between gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onExamine(exhibit);
              }}
              className="min-h-11 text-xs text-[#c5a059] hover:underline font-medium flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Full Exhibition View</span>
            </button>

            <button
              onClick={handleFlip}
              className="min-h-11 px-3 py-1.5 rounded-lg bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Flip Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MuseumArchiveGallery: React.FC = () => {
  const { archivalExhibits: rawExhibits, setSelectedExhibit } = useShowcase();
  const lang = useLang();
  // Runtime objects carry photoCredit/photoSource/photoKind (see archivalData);
  // the shared context type predates those fields.
  const archivalExhibits = rawExhibits as ArchivalExhibit[];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForce, setSelectedForce] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEra, setSelectedEra] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'curator'>('grid');

  // Filter options are generated from the data so a category/force/era present
  // in the exhibits can never be missing from the filter row.
  const CATEGORY_LABELS: Record<string, string> = {
    'Museum Showcase': 'Museum Pavilion',
    'Fleet & Warships': 'Fleet, Armour & Parade',
    'Aviation & Pilots': 'Air Force & Flightlines',
    'Special Forces & Commandos': 'Para Commandos & Special Ops',
    'Insignia & Regalia': 'Insignia & Crests',
    'Leadership & Heritage': 'Commanders & Academies',
    'Humanitarian & Peacekeeping': 'Humanitarian & Peacekeeping',
  };
  const FORCE_LABELS: Record<string, string> = {
    'Bangladesh Army': 'Army',
    'Bangladesh Navy': 'Navy',
    'Bangladesh Air Force': 'Air Force',
    'Joint Armed Forces': 'Joint / Humanitarian',
    'National Defense Heritage': 'Heritage',
  };
  const ERA_LABELS: Record<string, string> = {
    '1971 Liberation War': '1971 Liberation War',
    'Post-Independence & 1970s': '1970s Post-Independence',
    '1980-2000 Modernization': '1980–2000 Modernisation',
    '2000-Present Forces Goal 2030': 'Modern Forces Goal 2030',
  };
  const derive = (key: 'category' | 'force' | 'era', labels: Record<string, string>, allLabel: string) => [
    { id: 'all', label: allLabel },
    ...Array.from(new Set(archivalExhibits.map((e) => e[key]))).map((id) => ({
      id,
      label: labels[id] || id,
    })),
  ];
  const categories = derive('category', CATEGORY_LABELS, 'All Exhibits');
  const forces = derive('force', FORCE_LABELS, 'All Wings');
  const eras = derive('era', ERA_LABELS, 'All Eras');

  const filteredExhibits = useMemo(() => {
    return archivalExhibits.filter((item) => {
      // Force filter
      if (selectedForce !== 'all' && item.force !== selectedForce) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Era filter
      if (selectedEra !== 'all' && item.era !== selectedEra) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesNative = item.nativeTitle?.toLowerCase().includes(query);
        const matchesAcc = item.accessionNumber.toLowerCase().includes(query);
        const matchesStory = item.storyBehindTheImage.toLowerCase().includes(query);
        const matchesTags = item.tags.some((t) => t.toLowerCase().includes(query));
        return matchesTitle || matchesNative || matchesAcc || matchesStory || matchesTags;
      }
      return true;
    });
  }, [archivalExhibits, selectedForce, selectedCategory, selectedEra, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* 1. Artistic Museum Hero Header */}
      <div className="relative rounded-3xl overflow-hidden border border-[#c5a059]/40 bg-gradient-to-b from-[#09150e] via-[#060a08] to-[#040705] p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#c5a059]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 font-mono text-xs font-bold text-[#c5a059] uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Bangladesh Military Museum & Historical Archive</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-stone-100 font-display tracking-tight text-balance">
            {t(lang, 'Archival Photographic Exhibition & Dossiers', 'আর্কাইভ ছবি প্রদর্শনী ও ডসিয়ার')}
          </h1>

          <p className="text-sm sm:text-base text-stone-300 leading-relaxed text-balance">
            Explore {archivalExhibits.length} credited photographs and documents — from Mukti Bahini fighters in 1971 to today's frigates, fighters and peacekeepers — sequenced by era. Every image is a Wikimedia Commons file with its author and licence shown on the card and linked to its source page. Flip a card to read the story behind the image.
          </p>

          {/* Quick Statistics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
            <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800">
              <div className="font-mono text-xl font-bold text-[#c5a059]">{archivalExhibits.length} Exhibits</div>
              <div className="text-[11px] text-stone-400">Author + licence on every card</div>
            </div>
            <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800">
              <div className="font-mono text-xl font-bold text-emerald-400">3D Flip Cards</div>
              <div className="text-[11px] text-stone-400">Interactive Stories Behind Images</div>
            </div>
            <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800">
              <div className="font-mono text-xl font-bold text-sky-400">1971 — 2026</div>
              <div className="text-[11px] text-stone-400">Liberation to Forces Goal 2030</div>
            </div>
            <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800">
              <div className="font-mono text-xl font-bold text-stone-200">Credited Sources</div>
              <div className="text-[11px] text-stone-400">Wikimedia Commons file page linked per exhibit</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bangladesh Military Museum visitor guide — official site, verified 2026-12-15 */}
      <section className="rounded-2xl bg-[#090f0c] border border-emerald-800/60 p-5 sm:p-6 shadow-lg space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-stone-100 font-display">{t(lang, 'Bangladesh Military Museum — Visitor Guide', 'বাংলাদেশ সামরিক জাদুঘর — দর্শনার্থী গাইড')}</h2>
          <p className="text-sm text-emerald-300 mt-1">বাংলাদেশ সামরিক জাদুঘর — বিজয় সরণি, ফার্মগেট, ঢাকা-১২১৫। তিন বাহিনীর গ্যালারি, তোষাখানা, ভিক্টরি এরিনা ও বাইরের প্রদর্শনী এক জায়গায়।</p>
          <p className="text-xs text-stone-400 mt-2 leading-relaxed">
            Began as the Army Museum at Mirpur in 1987, moved to Bijoy Sarani in 1999, Toshakhana Museum opened in 2018,
            and the present museum was inaugurated on 6 January 2022. Formerly named Bangabandhu Military Museum.
            Facts paraphrased from the official museum site and Wikipedia (CC BY-SA); official site wins where they differ.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-stone-100">Galleries by floor</h3>
            <ul className="text-stone-300 space-y-1 list-disc pl-4">
              <li>Basement: Navy gallery — maritime history, ship holograms, bridge simulator, submarine walk-through</li>
              <li>Ground: Toshakhana + Victory Arena (glass dome, artefacts & models)</li>
              <li>1st floor: Army Gallery — arms, Liberation War, women empowerment, interactive zone</li>
              <li>2nd floor: Air Force Gallery — engines, aircraft models, flight simulator, VR</li>
              <li>Mezzanine/3rd: UN & Chattogram Hill Tracts gallery</li>
              <li>Outdoor: 7 tanks, 2 APCs, 2 cannons, 2 aircraft, naval gun; waterbody ship/submarine models</li>
            </ul>
          </div>
          <div className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-stone-100">Opening hours</h3>
            <ul className="text-stone-300 space-y-1">
              <li>Sun / Mon / Tue / Thu: 10:30–18:00</li>
              <li>Friday: 15:00–19:00</li>
              <li>Saturday: 10:30–19:00</li>
              <li>Closed Wednesday & government holidays</li>
              <li>Last entry 1 hour before close</li>
            </ul>
            <p className="text-stone-400">Verified on official site 2026-12-15 — check before visiting.</p>
          </div>
          <div className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-stone-100">Tickets & getting here</h3>
            <ul className="text-stone-300 space-y-1">
              <li>Bangladeshi (above 5 years): 150 TK</li>
              <li>SAARC: 500 TK · Foreign: 800 TK</li>
              <li>Free: freedom fighters, under-5s, persons with special needs</li>
              <li>Bijoy Sarani, Farmgate — metro: Bijoy Sarani Station</li>
              <li>Contact: +880-1769017770</li>
            </ul>
            <a href="https://bangladeshmilitarymuseum.org/visit" target="_blank" rel="noreferrer" className="text-emerald-400 font-semibold hover:underline">Official visit page ↗</a>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-stone-100">Facilities & amenities</h3>
            <ul className="text-stone-300 space-y-1 list-disc pl-4">
              <li>3D Art Gallery (separate ticket), Panorama, Kids Ranger Arena, Cineplex</li>
              <li>Convention Hall, Mukto Moncho amphitheatre, Multipurpose & Seminar Halls for hire (not Wednesday)</li>
              <li>Free lockers, phone charging, information desks, souvenir/book shop</li>
              <li>Restaurant, canteen, first-aid and baby corners; paid basement parking (485 vehicles)</li>
              <li>Waterbody: BNS Nobojatra, LCT Jahangir, ML Surjodoy models</li>
            </ul>
          </div>
          <div className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-stone-100">Visit rules</h3>
            <ul className="text-stone-300 space-y-1 list-disc pl-4">
              <li>Photos allowed — no video inside galleries</li>
              <li>Ticket covers indoor + outdoor, excluding Art Gallery; no concession tickets</li>
              <li>Online tickets up to 3 days ahead; vacate rooms 30 min before close</li>
              <li>Open 26 March, 21 November & 16 December despite holiday rule</li>
              <li>Email: milmuseum.bd@gmail.com</li>
            </ul>
          </div>
          <div className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-stone-100">Institutional / student visits</h3>
            <ul className="text-stone-300 space-y-1 list-disc pl-4">
              <li>Apply on official pad to Director General, Military Museum, Bijoy Sarani</li>
              <li>Send to milmuseum.bd@gmail.com / WhatsApp 01769017770 at least 7 working days ahead</li>
              <li>Include institution, date/time, vehicles, contact, signature & seal</li>
              <li>Confirm slot times when applying; no food in galleries</li>
            </ul>
            <a href="https://www.bangladeshmilitarymuseum.org/institutional-visit" target="_blank" rel="noreferrer" className="text-emerald-400 font-semibold hover:underline">Official institutional visit page ↗</a>
          </div>
        </div>
        <p className="text-[11px] text-stone-500">Facilities, amenities and rules paraphrased from official museum pages, checked 2026-12-15. No current events calendar is published — check the official site/Facebook for notices. Wheelchair access is not stated on official pages — call ahead to confirm.</p>
        <p className="text-[11px] text-stone-500">
          Every exhibit below is a Wikimedia Commons file whose author and licence were checked on its file page;
          the credit and source link are printed on each card. Official museum photos are not copied here — visit the official site for its gallery.
        </p>
      </section>

      {/* 2. Search & Filter Control Center */}
      <div className="p-5 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
        {/* Search bar and view mode */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by photo title, hardware (e.g. MiG-29, SWADS, BMA, Cheetahs), accession code, or unit..."
              className="w-full min-h-11 pl-10 pr-16 py-2.5 rounded-xl bg-stone-900 border border-stone-700/80 text-stone-200 placeholder:text-stone-500 text-base sm:text-sm focus:outline-none focus:border-[#c5a059] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="min-h-11 absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <div className="flex rounded-lg bg-stone-900 p-1 border border-stone-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`min-h-11 min-w-11 p-1.5 rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#c5a059] text-stone-950 font-bold'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="3D Flip Cards Grid"
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Flip Grid</span>
              </button>
              <button
                onClick={() => setViewMode('curator')}
                className={`min-h-11 min-w-11 p-1.5 rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'curator'
                    ? 'bg-[#c5a059] text-stone-950 font-bold'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Exhibition Story Feed"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Story Feed</span>
              </button>
            </div>
          </div>
        </div>

        {/* Force branch buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-800/80">
          <span className="text-[11px] font-mono uppercase text-stone-500 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-[#c5a059]" />
            <span>Wing:</span>
          </span>
          {forces.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                soundEngine.playClick();
                setSelectedForce(f.id);
              }}
              className={`min-h-11 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                selectedForce === f.id
                  ? 'bg-[#c5a059] text-stone-950 font-bold shadow-md'
                  : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Categories scrollable pill tabs */}
        <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-1 scrollbar-none">
          <span className="text-[11px] font-mono uppercase text-stone-500 mr-1 shrink-0">
            Category:
          </span>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                soundEngine.playClick();
                setSelectedCategory(c.id);
              }}
              className={`min-h-11 px-3 py-1 rounded-lg text-xs whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                selectedCategory === c.id
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/70 font-semibold'
                  : 'bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800/80'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Era selector strip */}
        <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pt-1 border-t border-stone-800/80 scrollbar-none">
          <span className="text-[11px] font-mono uppercase text-stone-500 mr-1 shrink-0">
            Timeline Era:
          </span>
          {eras.map((era) => (
            <button
              key={era.id}
              onClick={() => {
                soundEngine.playClick();
                setSelectedEra(era.id);
              }}
              className={`min-h-11 px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap transition-colors cursor-pointer shrink-0 font-mono ${
                selectedEra === era.id
                  ? 'bg-amber-950 text-amber-300 border border-amber-700/70 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              {era.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Exhibition Gallery Display */}
      <div>
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-800">
          <div className="text-xs font-mono text-stone-400">
            Showing <span className="text-[#c5a059] font-bold">{filteredExhibits.length}</span> of {archivalExhibits.length} Archival Exhibits
          </div>
          {(selectedForce !== 'all' || selectedCategory !== 'all' || selectedEra !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedForce('all');
                setSelectedCategory('all');
                setSelectedEra('all');
                setSearchQuery('');
              }}
              className="min-h-11 text-xs text-[#c5a059] hover:underline cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>

        {filteredExhibits.length === 0 ? (
          <div className="text-center py-16 p-8 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-3">
            <Camera className="w-10 h-10 text-stone-600 mx-auto" />
            <h3 className="text-lg font-bold text-stone-200 font-display">No Archival Records Found</h3>
            <p className="text-xs text-stone-400 max-w-md mx-auto">
              No photographic exhibits matched your search and filter parameters. Try clearing your search query or selecting "All Exhibits".
            </p>
            <button
              onClick={() => {
                setSelectedForce('all');
                setSelectedCategory('all');
                setSelectedEra('all');
                setSearchQuery('');
              }}
              className="min-h-11 px-4 py-2 rounded-xl bg-[#c5a059] text-stone-950 font-bold text-xs"
            >
              Show All {archivalExhibits.length} Exhibits
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* 3D Flip Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredExhibits.map((item) => (
              <ArchivalFlipCard
                key={item.id}
                exhibit={item}
                onExamine={(ex) => setSelectedExhibit(ex)}
              />
            ))}
          </div>
        ) : (
          /* Narrative Feed (Side-by-Side Detailed Rows) */
          <div className="space-y-6">
            {filteredExhibits.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedExhibit(item)}
                className="group rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-[#c5a059]/60 p-5 sm:p-6 transition-all duration-300 shadow-xl cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                {/* Photo frame */}
                <div className="lg:col-span-5 relative rounded-xl overflow-hidden bg-black aspect-video max-h-64 flex items-center justify-center border border-stone-800">
                  <ItemImage
                    variant="museum"
                    src={item.image}
                    kind={ITEM_KIND[item.photoKind]}
                    credit={item.photoCredit}
                    alt={item.nativeTitle ? `${item.title} · ${item.nativeTitle}` : item.title}
                    className="absolute inset-0"
                    imgClassName="group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/80 font-mono text-[10px] text-[#c5a059] border border-[#c5a059]/40">
                    {item.accessionNumber}
                  </div>
                </div>

                {/* Dossier summary & story snippet */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                      {item.force}
                    </span>
                    <span className="text-[11px] font-mono text-stone-400">
                      {item.era}
                    </span>
                    <span className="text-[11px] font-mono text-stone-500">
                      · {item.locationOrUnit}
                    </span>
                  </div>

                  <div>
                    {item.nativeTitle && (
                      <div className="text-xs font-display text-stone-400">
                        {item.nativeTitle}
                      </div>
                    )}
                    <h3 className="text-lg sm:text-xl font-bold font-display text-stone-100 group-hover:text-[#c5a059] transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed line-clamp-3 font-serif">
                    {item.storyBehindTheImage}
                  </p>

                  <CreditLine exhibit={item} />

                  <div className="flex items-center justify-between pt-2 border-t border-stone-800/80 text-xs">
                    <span className="text-[#c5a059] font-medium flex items-center gap-1.5 group-hover:underline">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Read the Exhibit Story</span>
                    </span>
                    <div className="flex gap-1.5">
                      {item.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="text-[10px] font-mono text-stone-500">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
