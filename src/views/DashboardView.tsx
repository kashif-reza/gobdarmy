import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { useLang, t } from '../utils/i18n';
import { useShowcase } from '../context/ShowcaseContext';
import { InsigniaView } from '../components/InsigniaView';
import { ForceVectorPaletteViewer } from '../components/ForceVectorPaletteViewer';
import { soundEngine } from '../utils/audio';
import {
  Shield,
  Award,
  Globe2,
  History,
  Anchor,
  Plane,
  Users,
  Shirt,
  Compass,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Search,
  Timer,
  Play,
  Camera,
  Sparkles,
  UserCheck,
  Radio,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ItemImage } from '../components/ItemImage';
import { ModalShell } from '../components/ModalShell';
import { PERSONNEL_CHARACTERS, personnelPhoto } from '../data/personnelData';
import { PhotoKindBadge, PHOTO_KIND_LABELS } from '../components/PhotoFilter';
import { rankInsignia } from '../data/rankInsigniaData';
import { FLAGS } from '../data/flagsFaqData';
import type { PhotoKind } from '../types/tactical';

// Lazy-loaded: the Three.js commander chunk stays out of the initial bundle
// so the dashboard stays fast on mobile; it loads when the section renders.
// Lazy-loaded too: ThreeRadarCanvas pulls in Three.js, which should not
// block first paint of the dashboard on mobile.
const ThreeRadarCanvas = lazy(() =>
  import('../components/ThreeRadarCanvas').then((m) => ({ default: m.ThreeRadarCanvas }))
);
const ArmyGuideCommander3D = lazy(() =>
  import('../components/ArmyGuideCommander3D').then((m) => ({
    default: m.ArmyGuideCommander3D,
  }))
);
// Same procedural Personnel models used in #/personnel — lazy so the
// dashboard only loads this chunk when the Commander section is reached.
const Personnel3DExplorer = lazy(() =>
  import('../components/Personnel3DExplorer').then((m) => ({
    default: m.Personnel3DExplorer,
  }))
);

/**
 * Gate a heavy animated 3D panel so its chunk + WebGL scene only start
 * when the panel is about to scroll into view, and never auto-start for
 * prefers-reduced-motion users. The placeholder reserves the exact same
 * box (no layout shift) and reduced-motion users keep the feature via an
 * explicit opt-in button instead of forced animation. Once loaded, the
 * panel stays mounted so its state (e.g. salutes) is preserved.
 */
const Gated3D: React.FC<{
  label: string;
  placeholderClassName: string;
  children: React.ReactNode;
}> = ({ label, placeholderClassName, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [optedIn, setOptedIn] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      // Start loading a little before it scrolls in so it is ready on arrival.
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldLoad = nearViewport && (!reducedMotion || optedIn);

  return (
    <div ref={ref}>
      {shouldLoad ? (
        children
      ) : (
        <div
          className={`${placeholderClassName} flex flex-col items-center justify-center gap-3 text-center px-4`}
          role="img"
          aria-label={`${label} (3D preview not loaded)`}
        >
          <span className="text-xs font-mono uppercase tracking-wider text-stone-400">
            {label}
          </span>
          {reducedMotion && !optedIn ? (
            <>
              <span className="text-[11px] text-stone-500 max-w-xs leading-relaxed">
                Animated 3D is paused because your device prefers reduced motion.
              </span>
              <button
                type="button"
                onClick={() => setOptedIn(true)}
                className="px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-200 border border-emerald-700/60 text-xs font-semibold transition-colors cursor-pointer"
              >
                Load interactive 3D
              </button>
            </>
          ) : (
            <span className="text-[11px] text-stone-500">Loading when scrolled into view…</span>
          )}
        </div>
      )}

    </div>
  );
};

export const DashboardView: React.FC = () => {
  const {
    forces,
    ranks,
    equipment,
    uniforms,
    badges,
    capabilities,
    archivalExhibits,
    setSelectedExhibit,
    navigateToForce,
    setActiveView,
    setIsSearchOpen,
    setSelectedRank,
    setSelectedEquipment,
  } = useShowcase();
  const lang = useLang();

  const [commanderSalutes, setCommanderSalutes] = useState<number>(0);
  const [personnelOpen, setPersonnelOpen] = useState(false);
  // Commander Tanvir section also hosts the three Personnel force models.
  // One shared stage: only one heavy 3D scene mounts at a time.
  const [dashboardModel, setDashboardModel] = useState<'tanvir' | (typeof PERSONNEL_CHARACTERS)[number]['id']>('tanvir');
  const [dashboardHotspot, setDashboardHotspot] = useState<string | null>(null);
  const dashboardCharacter = PERSONNEL_CHARACTERS.find((c) => c.id === dashboardModel);
  const dashboardHotspotData = dashboardCharacter?.hotspots.find((h) => h.id === dashboardHotspot);

  // One featured rank per force — the previous level filter picked Army ranks only.
  const featuredRanks = ['army-general', 'navy-admiral', 'air-chief-marshal']
    .map((id) => ranks.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const featuredEquipment = equipment.slice(0, 3);
  const previewArchivalExhibits = archivalExhibits.slice(0, 4);

  // Front-page card images (user request): every door / section card carries
  // a proper image taken from its own catalogue entry, so the honest
  // photo-kind chip and author + licence credit travel with it and can
  // never drift. Exact Bangladesh photos first; the one illustration
  // (Bir Sreshtho medal) is labelled illustration, never passed as a photo.
  interface CardImg { src: string; alt: string; credit: string; kind: PhotoKind }
  const shortCredit = (c?: string) => (c ?? '').split('—')[0].trim();
  const equipImg = (id: string): CardImg | undefined => {
    const e = equipment.find((x) => x.id === id);
    return e ? { src: e.image, alt: e.name, credit: shortCredit(e.photoCredit), kind: e.photoKind } : undefined;
  };
  const uniformImg = (id: string): CardImg | undefined => {
    const u = uniforms.find((x) => x.id === id);
    return u ? { src: u.image, alt: u.name, credit: shortCredit(u.imageCredit), kind: 'bangladesh' } : undefined;
  };
  const exhibitImg = (id: string): CardImg | undefined => {
    const x = archivalExhibits.find((e) => e.id === id) as
      | (typeof archivalExhibits)[number] & { photoCredit?: string }
      | undefined;
    return x ? { src: x.image, alt: x.title, credit: shortCredit(x.photoCredit), kind: 'bangladesh' } : undefined;
  };
  const badgeImg = (id: string): CardImg | undefined => {
    const b = badges.find((x) => x.id === id);
    return b?.image ? { src: b.image, alt: b.name, credit: shortCredit(b.imageCredit), kind: 'illustration' } : undefined;
  };
  const flagImg = (id: string): CardImg | undefined => {
    const f = FLAGS.find((x) => x.id === id);
    return f ? { src: f.image, alt: f.name, credit: `${f.credit}, ${f.licence}`, kind: 'illustration' } : undefined;
  };
  const rankImg = (force: string, name: string): CardImg | undefined => {
    const r = rankInsignia(force, name);
    return r.status === 'available' && r.url
      ? { src: r.url, alt: `${name} rank insignia`, credit: `${r.author}, ${r.licence}`, kind: 'illustration' }
      : undefined;
  };
  const personnelImg = ((): CardImg | undefined => {
    const c = PERSONNEL_CHARACTERS[0];
    const photo = c ? personnelPhoto(c) : undefined;
    return photo ? { src: photo.image, alt: photo.name, credit: shortCredit(photo.imageCredit), kind: 'bangladesh' } : undefined;
  })();
  const doorImages: Record<'join' | 'understand' | 'issb', CardImg | undefined> = {
    join: uniformImg('uniform-bma-cadet-parade'),
    understand: equipImg('equip-bns-somudra-joy'),
    issb: uniformImg('uniform-bafa-cadet'),
  };
  const sectionImages: Record<string, CardImg | undefined> = {
    explore: exhibitImg('exhibit-jatiyo-smriti-soudho'),
    forces: equipImg('equip-durjoy-tank'),
    history: exhibitImg('exhibit-surrender-1971'),
    archive: exhibitImg('exhibit-osmani-jeep-museum'),
    capabilities: equipImg('equip-fm90-missile'),
    about: flagImg('flag-national'),
    ranks: rankImg('Bangladesh Army', 'General'),
    uniforms: uniformImg('uniform-army-combat-camo'),
    badges: badgeImg('badge-bir-sreshtho'),
    equipment: equipImg('equip-mig-29'),
    posts: uniformImg('uniform-para-commando-maroon-beret'),
    personnel: personnelImg,
    careers: uniformImg('uniform-joint-contingent-rajpath'),
    simulator: uniformImg('uniform-baf-flight-suit'),
    compare: equipImg('equip-bns-prottoy'),
    favorites: equipImg('equip-yak-130'),
  };
  const DoorImage: React.FC<{ img?: CardImg }> = ({ img }) =>
    img ? (
      <span className="relative block">
        <ItemImage src={img.src} alt={img.alt} variant="banner" kind={img.kind} credit={img.credit} className="h-28 sm:h-32 w-full" />
        <span className="absolute left-2 top-2"><PhotoKindBadge item={{ image: img.src, photoKind: img.kind }} /></span>
      </span>
    ) : null;

  return (
    <div className="space-y-16 py-6 pb-20">
      {/* 1. Hero Section */}
      <section className="relative">
        <div className="max-w-4xl mx-auto text-center space-y-4 px-4 mb-8">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono tracking-[0.16em] sm:tracking-widest text-[#c5a059] uppercase leading-relaxed text-center">
            <span>{t(lang, 'Bangladesh Armed Forces', 'বাংলাদেশ সশস্ত্র বাহিনী')}</span>
            <span>·</span>
            <span>{t(lang, 'Digital Encyclopedia & Defense Museum', 'ডিজিটাল বিশ্বকোষ ও প্রতিরক্ষা জাদুঘর')}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-stone-100 tracking-tight font-display text-balance">
            GO BD <span className="text-[#c5a059]">ARMY</span>
          </h1>

          <p className="text-base sm:text-lg text-stone-400 max-w-2xl mx-auto leading-relaxed text-balance">
            {t(lang, "Explore the Structure, Strength, and Identity of Bangladesh's Defense Forces. An interactive catalog of ranks, uniforms, insignia, equipment, and verified strategic capabilities.", 'বাংলাদেশ প্রতিরক্ষা বাহিনীর কাঠামো, শক্তি ও পরিচয় ঘুরে দেখুন। পদমর্যাদা, ইউনিফর্ম, পদচিহ্ন, সরঞ্জাম ও যাচাই করা কৌশলগত সক্ষমতার ইন্টারঅ্যাক্টিভ তালিকা।')}
          </p>

          <p className="text-xs text-stone-500 max-w-xl mx-auto leading-relaxed">
            Go BD Army is an independent educational project. It is not an official
            website and is not affiliated with or endorsed by the Bangladesh Armed Forces.
          </p>

          {/* Layer 1 — three clear doors, not a wall of terms */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-left" aria-label={t(lang, 'Choose your path', 'আপনার পথ বেছে নিন')}>
            <button type="button" onClick={() => setActiveView('careers')} className="min-h-11 overflow-hidden rounded-2xl border border-[#c5a059]/60 bg-[#c5a059]/10 hover:bg-[#c5a059]/20 cursor-pointer">
              <DoorImage img={doorImages.join} />
              <span className="block p-4">
              <span className="block text-base font-bold text-stone-100">{t(lang, 'I want to join', 'আমি যোগ দিতে চাই')}</span>
              <span className="block text-sm text-stone-400 mt-1 leading-relaxed">{t(lang, 'Officer, soldier, sailor & airman pathways — open, closed or check portal.', 'অফিসার, সৈনিক, নাবিক ও বিমানসেনা — খোলা, বন্ধ বা পোর্টাল দেখুন।')}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#e8cf8f]">{t(lang, 'Careers', 'ক্যারিয়ার')} <ArrowRight className="w-4 h-4" /></span>
              {doorImages.join && <span className="block text-[11px] text-stone-500 mt-2">{PHOTO_KIND_LABELS[doorImages.join.kind].en} · {doorImages.join.alt} — {doorImages.join.credit}</span>}
              </span>
            </button>
            <button type="button" onClick={() => setActiveView('explore')} className="min-h-11 overflow-hidden rounded-2xl border border-emerald-700/60 bg-emerald-950/50 hover:bg-emerald-900/60 cursor-pointer">
              <DoorImage img={doorImages.understand} />
              <span className="block p-4">
              <span className="block text-base font-bold text-stone-100">{t(lang, 'I want to understand', 'আমি বুঝতে চাই')}</span>
              <span className="block text-sm text-stone-400 mt-1 leading-relaxed">{t(lang, 'Three forces, ranks, uniforms and equipment — one guided journey.', 'তিন বাহিনী, পদ, ইউনিফর্ম ও সরঞ্জাম — এক নির্দেশিত যাত্রা।')}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-emerald-200">{t(lang, 'Explore journey', 'যাত্রা শুরু করুন')} <ArrowRight className="w-4 h-4" /></span>
              {doorImages.understand && <span className="block text-[11px] text-stone-500 mt-2">{PHOTO_KIND_LABELS[doorImages.understand.kind].en} · {doorImages.understand.alt} — {doorImages.understand.credit}</span>}
              </span>
            </button>
            <a href="https://issbbro-three.vercel.app" target="_blank" rel="noreferrer" className="min-h-11 overflow-hidden rounded-2xl border border-stone-700 bg-stone-900/80 hover:bg-stone-800">
              <DoorImage img={doorImages.issb} />
              <span className="block p-4">
              <span className="block text-base font-bold text-stone-100">{t(lang, 'I am preparing for ISSB', 'আমি ISSB প্রস্তুতি নিচ্ছি')}</span>
              <span className="block text-sm text-stone-400 mt-1 leading-relaxed">{t(lang, 'Practise and prepare on ISSB Bro, our connected preparation platform.', 'সংযুক্ত প্রস্তুতি প্ল্যাটফর্ম ISSB Bro-তে অনুশীলন করুন।')}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-stone-100">ISSB Bro ↗</span>
              {doorImages.issb && <span className="block text-[11px] text-stone-500 mt-2">{PHOTO_KIND_LABELS[doorImages.issb.kind].en} · {doorImages.issb.alt} — {doorImages.issb.credit}</span>}
              </span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            <button type="button" onClick={() => setIsSearchOpen(true)} className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700/80 text-sm cursor-pointer">
              <Search className="w-4 h-4 text-emerald-400" />{t(lang, 'Search anything', 'যেকোনো কিছু খুঁজুন')}<kbd className="hidden sm:inline text-[10px] bg-stone-800 px-1.5 py-0.5 rounded text-stone-400 font-mono">⌘K</kbd>
            </button>
            <button type="button" onClick={() => setPersonnelOpen(true)} className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#c5a059]/15 hover:bg-[#c5a059]/25 text-[#e8cf8f] border border-[#c5a059]/60 text-sm font-semibold cursor-pointer">
              <Users className="w-4 h-4" />{t(lang, 'Personnel', 'কর্মী পরিচিতি')}
            </button>
          </div>
        </div>

        {/* Layer 2 — every section & term, organised and expandable.
            Nothing removed: laptop shows the groups, phone opens on tap. */}
        <div className="max-w-4xl mx-auto px-4 mt-6">
          <details className="rounded-2xl border border-stone-800 bg-[#090f0c] p-4" open={typeof window !== 'undefined' && window.innerWidth >= 1024}>
            <summary className="min-h-11 flex items-center justify-between gap-3 cursor-pointer text-sm font-bold text-stone-100">
              <span>{t(lang, 'All sections & terms', 'সব বিভাগ ও বিষয়')}</span>
              <span className="text-xs font-normal text-stone-400">{t(lang, 'Layer 2 · tap to open / close', 'স্তর ২ · খুলতে / বন্ধ করতে ট্যাপ করুন')}</span>
            </summary>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              {([
                [t(lang, 'Understand', 'বুঝুন'), [['explore','Explore Journey'],['forces','Three Forces'],['history','History'],['archive','Museum & Archive'],['capabilities','Capabilities'],['about','About & FAQ']]],
                [t(lang, 'Identify', 'চিনুন'), [['ranks','Ranks'],['uniforms','Uniforms'],['badges','Badges & Medals'],['equipment','Weapons & Equipment'],['posts','Posts & Organization'],['personnel','Personnel']]],
                [t(lang, 'Prepare', 'প্রস্তুত হোন'), [['careers','Careers & ISSB'],['simulator','Exam Simulator'],['compare','Compare'],['favorites','Favorites']]],
              ] as const).map(([group, links]) => (
                <div key={group}>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-[#c5a059] mb-2">{group}</h2>
                  <div className="flex flex-col">
                    {links.map(([view, label]) => {
                      const img = sectionImages[view];
                      return (
                      <button key={view} type="button" onClick={() => setActiveView(view)} className="min-h-11 flex items-center gap-3 px-2 py-1.5 rounded-lg text-sm text-stone-200 hover:bg-stone-800 cursor-pointer text-left">
                        {img && <ItemImage src={img.src} alt={img.alt} variant="thumb" kind={img.kind} credit={img.credit} className="w-14 h-11 shrink-0 rounded-lg" />}
                        <span className="flex-1 min-w-0">
                          <span className="block font-medium leading-snug">{label}</span>
                          {img && <span className="block text-[10px] leading-snug text-stone-500 truncate" title={`${img.alt} — ${img.credit}`}>{PHOTO_KIND_LABELS[img.kind].en} · {img.credit}</span>}
                        </span>
                        <ChevronRight className="w-4 h-4 shrink-0 text-stone-500" />
                      </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-4 border-t border-stone-800 mt-2">
              <button type="button" onClick={() => document.getElementById('army-guide-section')?.scrollIntoView({ behavior: 'smooth' })} className="min-h-11 inline-flex items-center gap-2 px-3 rounded-xl bg-emerald-950 text-emerald-200 border border-emerald-700/60 text-sm cursor-pointer"><UserCheck className="w-4 h-4 text-[#c5a059]" />{t(lang, 'Meet 3D Army Guide', '3D আর্মি গাইড')}</button>
              <a href="https://issbbro-three.vercel.app" target="_blank" rel="noreferrer" className="min-h-11 inline-flex items-center px-3 rounded-xl bg-stone-900 border border-stone-700 text-sm text-stone-100">Prepare on ISSB Bro ↗</a>
            </div>
          </details>
        </div>

        {/* Personnel — cinematic 3D / radar-surveillance entry (user request):
            the three verified character photos inside a technical radar frame,
            hotspot markers like the Personnel Explorer, no extra 3D mount. */}
        <div className="max-w-6xl mx-auto px-4 mt-8">
          <div className="radar-panel relative overflow-hidden rounded-3xl border border-emerald-900/70 bg-[#060a08] shadow-2xl">
            {/* radar rings + sweep, decorative */}
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full border border-emerald-500/20" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 w-64 h-64 rounded-full border border-emerald-500/25" />
            <div aria-hidden="true" className="pointer-events-none absolute right-10 top-10 w-36 h-36 rounded-full border border-emerald-400/30" />
            <div aria-hidden="true" className="pointer-events-none absolute right-[7.5rem] top-[7.5rem] w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.13]" style={{ backgroundImage: 'linear-gradient(rgba(52,211,153,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,.5) 1px, transparent 1px)', backgroundSize: '44px 44px' }} />
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-7 items-center">
              <div className="lg:col-span-4 min-w-0 space-y-3 text-left">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="break-words">{t(lang, 'Personnel · 3D Surveillance View', 'কর্মী পরিচিতি · 3D নজরদারি দৃশ্য')}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100 font-display leading-tight break-words">
                  {t(lang, 'Meet the Personnel', 'কর্মীদের সঙ্গে পরিচিত হোন')}
                </h2>
                <p className="text-sm text-stone-400 leading-relaxed">
                  {t(lang, 'Army soldier, Navy sailor and Air Force pilot — inspect uniform hotspots in the cinematic Personnel Explorer, with the 3D guide beside them.', 'সেনা সৈনিক, নৌ নাবিক ও বিমান বাহিনীর পাইলট — সিনেমাটিক পার্সোনেল এক্সপ্লোরারে ইউনিফর্মের হটস্পট পরীক্ষা করুন, পাশে 3D গাইড।')}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => setActiveView('personnel')} className="min-h-11 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-sm transition-colors cursor-pointer">
                    <Users className="w-4 h-4" />
                    <span>{t(lang, 'Open Personnel Explorer', 'পার্সোনেল এক্সপ্লোরার খুলুন')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setPersonnelOpen(true)} className="min-h-11 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border border-emerald-700/60 text-sm font-semibold transition-colors cursor-pointer">
                    <Radio className="w-4 h-4 text-emerald-300" />
                    <span>{t(lang, 'Choose service', 'বাহিনী বেছে নিন')}</span>
                  </button>
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  {t(lang, 'Guide personas with verified, credited uniform photos — not the real people pictured.', 'যাচাই করা, কৃতিত্বসহ ইউনিফর্ম ছবিসহ গাইড চরিত্র — ছবির আসল মানুষ নন।')}
                </p>
              </div>
              <div className="lg:col-span-8 grid grid-cols-3 gap-2 sm:gap-4 min-w-0">
                {PERSONNEL_CHARACTERS.map((c) => {
                  const photo = personnelPhoto(c);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveView('personnel')}
                      aria-label={`${t(lang, c.service, c.serviceBn)} — ${t(lang, 'open Personnel Explorer', 'পার্সোনেল এক্সপ্লোরার খুলুন')}`}
                      className="group relative min-w-0 overflow-hidden rounded-2xl border border-emerald-800/70 bg-stone-950 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
                    >
                      <ItemImage src={photo.image} alt={t(lang, c.designation, c.designationBn)} variant="portrait" credit={photo.imageCredit} className="aspect-[3/4] w-full" imgClassName="group-hover:scale-105 transition-transform duration-500" imgStyle={{ objectPosition: c.focal }} />
                      {/* surveillance frame corners + hotspot markers */}
                      <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 w-4 h-4 border-l-2 border-t-2 border-emerald-300/80" />
                      <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 w-4 h-4 border-r-2 border-t-2 border-emerald-300/80" />
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-10 left-1.5 w-4 h-4 border-l-2 border-b-2 border-emerald-300/80" />
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-10 right-1.5 w-4 h-4 border-r-2 border-b-2 border-emerald-300/80" />
                      {c.hotspots.slice(0, 4).map((h) => (
                        <span key={h.id} aria-hidden="true" className="pointer-events-none absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-stone-950 shadow" style={{ left: `${h.x}%`, top: `${h.y * 0.82}%`, backgroundColor: c.accent }} />
                      ))}
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-2.5 pb-2 pt-8">
                        <span className="block text-[11px] sm:text-sm font-bold text-stone-100 leading-tight break-words">{t(lang, c.service.replace('Bangladesh ', ''), c.serviceBn)}</span>
                        <span className="hidden sm:block text-[11px] text-emerald-200/90 leading-tight break-words">{t(lang, c.designation, c.designationBn)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3D Tactical Radar Canvas — gated until near viewport / opt-in */}
        <div className="max-w-6xl mx-auto px-4">
          <Gated3D
            label="3D Tactical Radar"
            placeholderClassName="h-[480px] lg:h-[580px] rounded-2xl bg-[#060a08] border border-stone-800/80 shadow-2xl"
          >
            <Suspense fallback={<div className="h-[480px] lg:h-[580px] rounded-2xl bg-stone-900 border border-stone-800" aria-label="Loading radar" />}><ThreeRadarCanvas /></Suspense>
          </Gated3D>
        </div>
      </section>

      {/* 2. Interactive 3D Army Guide Commander Feature */}
      <section id="army-guide-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="guide-panel rounded-3xl bg-gradient-to-b from-[#0c1610] to-[#070b09] border border-emerald-900/60 p-4 sm:p-6 lg:p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#c5a059]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 Cols: Interactive 3D Commander Model */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[#c5a059]">
                    Interactive 3D Virtual Operator
                  </span>
                </div>
                <span className="hidden sm:block text-[11px] font-mono text-stone-500 text-right leading-snug">
                  Mouse Drag to Rotate 360° · Head Tracking Active
                </span>
              </div>

              {/* Model switcher: Commander Tanvir + the three Personnel
                  force models, one shared stage (one 3D mount at a time). */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label={t(lang, 'Choose 3D model', '3D মডেল বেছে নিন')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={dashboardModel === 'tanvir'}
                  onClick={() => { setDashboardModel('tanvir'); setDashboardHotspot(null); }}
                  className={`min-h-11 px-2 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold tracking-wide cursor-pointer border transition-colors ${dashboardModel === 'tanvir' ? 'bg-[#c5a059] text-[#161006] border-[#c5a059]' : 'bg-stone-900/70 text-stone-200 border-stone-700 hover:border-[#c5a059]'}`}
                >
                  {t(lang, 'COMMANDER TANVIR', 'কমান্ডার তানভীর')}
                </button>
                {PERSONNEL_CHARACTERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={dashboardModel === c.id}
                    onClick={() => { setDashboardModel(c.id); setDashboardHotspot(null); }}
                    className={`min-h-11 px-2 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold tracking-wide cursor-pointer border transition-colors ${dashboardModel === c.id ? 'text-[#06110b]' : 'bg-stone-900/70 text-stone-200 border-stone-700 hover:border-[#c5a059]'}`}
                    style={dashboardModel === c.id ? { background: c.accent, borderColor: c.accent } : undefined}
                  >
                    {t(lang, c.service.replace('Bangladesh ', '').toUpperCase(), c.serviceBn)}
                  </button>
                ))}
              </div>

              <Gated3D
                label={dashboardCharacter ? t(lang, `Interactive 3D ${dashboardCharacter.designation}`, `ইন্টারঅ্যাক্টিভ 3D ${dashboardCharacter.designationBn}`) : 'Interactive 3D Army Guide — Commander Tanvir'}
                placeholderClassName="h-[460px] sm:h-[480px] rounded-2xl bg-stone-900/60 border border-stone-800"
              >
                <Suspense
                  fallback={
                    <div className="h-[460px] sm:h-[480px] rounded-2xl bg-stone-900/60 border border-stone-800 flex items-center justify-center text-xs text-stone-400">
                      {t(lang, 'Loading 3D model…', '3D মডেল লোড হচ্ছে…')}
                    </div>
                  }
                >
                  {dashboardCharacter ? (
                    <div className="relative h-[460px] sm:h-[480px] rounded-2xl overflow-hidden border border-stone-800" style={{ background: '#050807' }}>
                      <Personnel3DExplorer
                        key={dashboardCharacter.id}
                        character={dashboardCharacter}
                        selectedId={dashboardHotspot}
                        onSelect={setDashboardHotspot}
                      />
                    </div>
                  ) : (
                    <ArmyGuideCommander3D
                      initialStance="at-ease"
                      initialHeadgear="beret"
                      heightClass="h-[460px] sm:h-[480px]"
                      showControls={true}
                      onSaluteComplete={() => setCommanderSalutes((prev) => prev + 1)}
                    />
                  )}
                </Suspense>
              </Gated3D>
              <p className="text-[11px] leading-relaxed text-stone-500">
                {t(lang,
                  'Procedural illustrative 3D guide models — not photoreal scans and not the real people in the Personnel photographs. Documented uniform colours only; no invented insignia.',
                  'প্রসিডিউরাল ইলাস্ট্রেটিভ 3D গাইড মডেল — ফটোরিয়াল স্ক্যান নয় এবং পার্সোনেল ছবির আসল ব্যক্তি নন। শুধু নথিভুক্ত ইউনিফর্মের রঙ; কোনো বানানো ইনসিগনিয়া নয়।')}
              </p>
            </div>

            {/* Right 5 Cols: Tactical Intelligence Briefing & Actions */}
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-800 text-[11px] font-mono text-emerald-300">
                  <Shield className="w-3.5 h-3.5 text-[#c5a059]" />
                  <span>{dashboardCharacter ? t(lang, "PERSONNEL IN FOCUS // THREE FORCES 3D", "কর্মী ফোকাসে // তিন বাহিনীর 3D") : "OFFICER IN FOCUS // BMA COMMISSION"}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100 font-display break-words">
                  {dashboardCharacter ? (
                    <>{t(lang, dashboardCharacter.service.replace('Bangladesh ', '').toUpperCase(), dashboardCharacter.serviceBn)} <span className="text-[#c5a059]">//</span> 3D PERSONNEL</>
                  ) : (
                    <>ARMY GUIDE <span className="text-[#c5a059]">//</span> COMMANDER TANVIR</>
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                  {dashboardCharacter
                    ? t(lang, dashboardCharacter.tagline, dashboardCharacter.taglineBn)
                    : 'Your tactical digital mentor throughout the Go BD Army showcase. Inspect uniform insignia, explore verified weapon systems, or practice aptitude in the ISSB simulator.'}
                </p>
              </div>

              {/* Commander speech / selected Personnel hotspot briefing */}
              <div className="p-4 rounded-2xl bg-[#09110c] border border-emerald-900/80 space-y-2 shadow-inner">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#c5a059]">
                  <div className="flex items-center gap-2 min-w-0">
                    <Radio className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
                    <span className="font-bold break-words">
                      {dashboardCharacter
                        ? t(lang, dashboardCharacter.designation.toUpperCase(), dashboardCharacter.designationBn)
                        : 'TACTICAL COMMS DISPATCH'}
                    </span>
                  </div>
                  {!dashboardCharacter && (
                    <button
                      onClick={() => soundEngine.playRadioChirp()}
                      className="min-h-11 shrink-0 px-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer text-[10px]"
                      title="Play Comms Transmission Squelch"
                    >
                      Audio Squelch
                    </button>
                  )}
                </div>
                {dashboardCharacter ? (
                  <>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      {dashboardHotspotData
                        ? `${t(lang, dashboardHotspotData.name, dashboardHotspotData.nameBn)} — ${dashboardHotspotData.description}`
                        : t(lang, 'Tap a numbered marker on the model to inspect documented kit, or open the full Personnel Explorer for photo dialogue and every hotspot.', 'নথিভুক্ত কিট দেখতে মডেলের নম্বরযুক্ত মার্কারে ট্যাপ করুন, অথবা ছবির সংলাপ ও সব হটস্পটের জন্য পূর্ণ পার্সোনেল এক্সপ্লোরার খুলুন।')}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveView('personnel')}
                      className="min-h-11 w-full px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-100 border border-emerald-700/60 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {t(lang, 'Open Personnel Explorer', 'পার্সোনেল এক্সপ্লোরার খুলুন')}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-stone-300 italic leading-relaxed">
                      "Stand firm, be disciplined, and remain ever vigilant in service of the Motherland. Whether serving in the riverine delta, coastal EEZ, or deployed under the UN flag, our commitment is absolute."
                    </p>
                    <div className="text-[11px] text-stone-500 font-mono pt-1 border-t border-stone-800/80 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>Duty Station: AHQ Dhaka Cantonment</span>
                      <span className="text-emerald-400 whitespace-nowrap tabular-nums">Salutes Exchanged: {commanderSalutes}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Quick Launch Action Cards */}
              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-stone-500">
                  Direct Field Actions
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setActiveView('simulator')}
                    className="p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-rose-800 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-rose-400 font-bold text-xs mb-1">
                      <Timer className="w-4 h-4" />
                      <span>ISSB Simulator</span>
                    </div>
                    <div className="text-[11px] text-stone-400 leading-snug">
                      120s real-time officer cadet screening battery.
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveView('archive')}
                    className="p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-amber-700 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-[#c5a059] font-bold text-xs mb-1">
                      <Camera className="w-4 h-4" />
                      <span>Museum Archive</span>
                    </div>
                    <div className="text-[11px] text-stone-400 leading-snug">
                      28 credited photos with 3D flip inspection — author and licence on every card.
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveView('ranks')}
                    className="p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-emerald-700 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs mb-1">
                      <Award className="w-4 h-4" />
                      <span>Rank Hierarchy</span>
                    </div>
                    <div className="text-[11px] text-stone-400 leading-snug">
                      Commissioned, JCO, and NCO shoulder boards.
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveView('compare')}
                    className="p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-sky-700 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-sky-400 font-bold text-xs mb-1">
                      <SlidersHorizontal className="w-4 h-4" />
                      <span>Compare Matrix</span>
                    </div>
                    <div className="text-[11px] text-stone-400 leading-snug">
                      Side-by-side technical evaluation.
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key National Defense Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-[#090f0c] border border-stone-800">
          <div className="space-y-1 min-w-0">
            <div className="text-xl min-[375px]:text-2xl sm:text-3xl leading-tight break-words font-bold font-mono text-[#c5a059] tabular-nums">
              4th Largest
            </div>
            <div className="text-xs text-stone-400 font-medium leading-snug break-words">UN Peacekeeping Contributor Worldwide</div>
            <div className="text-[11px] text-stone-500 font-mono leading-snug break-words tabular-nums">4,003 personnel · UN Data Hub, 31 Jul 2026</div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-xl min-[375px]:text-2xl sm:text-3xl leading-tight break-words font-bold font-mono text-emerald-400 tabular-nums">
              118,813 km²
            </div>
            <div className="text-xs text-stone-400 font-medium leading-snug break-words">Sovereign Maritime EEZ Defended</div>
            <div className="text-[11px] text-stone-500 font-mono">Bay of Bengal Coastline & Sea</div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-xl min-[375px]:text-2xl sm:text-3xl leading-tight break-words font-bold font-mono text-sky-400 tabular-nums">
              24 / 7 QRA
            </div>
            <div className="text-xs text-stone-400 font-medium leading-snug break-words">Air Defense Scramble Coverage</div>
            <div className="text-[11px] text-stone-500 font-mono">Integrated Military-Civil Radars</div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-xl min-[375px]:text-2xl sm:text-3xl leading-tight break-words font-bold font-mono text-stone-200 tabular-nums">
              1971
            </div>
            <div className="text-xs text-stone-400 font-medium leading-snug break-words">Liberation War Foundation</div>
            <div className="text-[11px] text-stone-500 font-mono">Formed During Mukti Bahini Epoch</div>
          </div>
        </div>
      </section>

      {/* 3. Featured Defense Forces Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <div>
            <h2 className="text-2xl font-bold text-stone-100 font-display">Bangladesh Armed Forces — Service Guides</h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Complete 5-part guides: what we have, how each service is organised, what we gain, and Forces Goal 2030
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {forces.map((f) => (
              <button
                key={f.id}
                onClick={() => navigateToForce(f.id)}
                className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-emerald-950 border border-stone-800 hover:border-emerald-700/60 text-xs font-medium text-stone-200 hover:text-[#c5a059] transition-colors cursor-pointer"
              >
                {f.name.replace('Bangladesh ', '')} Guide
              </button>
            ))}
            <button
              onClick={() => setActiveView('forces')}
              className="flex items-center gap-1 text-xs text-[#c5a059] hover:underline font-medium pl-1 cursor-pointer"
            >
              <span>All Forces</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {forces.map((force) => (
            <div
              key={force.id}
              onClick={() => navigateToForce(force.id)}
              className="group relative rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
            >
              {/* Force Banner Image */}
              <div className="relative h-48 overflow-hidden bg-stone-900">
                <ItemImage
                  variant="banner"
                  src={force.bannerImage}
                  alt={force.name}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090f0c] via-black/40 to-transparent" />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm text-[11px] font-mono text-stone-300 border border-stone-700/60">
                  Est. {force.established}
                </div>
              </div>

              {/* Force Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs text-stone-400 font-display">{force.nativeName}</div>
                  <h3 className="text-xl font-bold text-stone-100 font-display group-hover:text-[#c5a059] transition-colors">
                    {force.name}
                  </h3>
                  <div className="mt-2 text-xs italic text-[#c5a059]/90 border-l-2 border-[#c5a059] pl-2.5">
                    "{force.motto}"
                  </div>
                  <p className="text-xs text-stone-400 mt-3 line-clamp-3 leading-relaxed">
                    {force.overview}
                  </p>

                  {/* Vector Color Palette Preview */}
                  <div className="pt-3">
                    <ForceVectorPaletteViewer forceId={force.id} compact={true} />
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between text-xs">
                  <span className="text-stone-400 font-mono text-[11px] truncate pr-2">
                    {force.commanderTitle}
                  </span>
                  <span className="text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1 shrink-0">
                    <span>Open Service Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Museum & Historical Archive Exhibition Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#0a1810] via-[#09120c] to-[#070e0a] border border-[#c5a059]/50 p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 text-xs font-mono font-bold text-[#c5a059] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bangladesh Military Museum & Historical Archive</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100 font-display">
              28 Credited Historical Photographs & Interactive 3D Dossiers
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Explore credited archival photos of Bangladesh Navy missile warships, MiG-29 supersonic fighters, 1st Para Commando "The Cheetahs" operators, heroic flood rescue operations, and historic commanders. Click to flip each card and read the story and photo credit behind each photograph.
            </p>
          </div>

          <button
            onClick={() => setActiveView('archive')}
            className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-xs transition-all shadow-xl hover:shadow-[#c5a059]/30 shrink-0 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Open Historical Museum Gallery</span>
          </button>
        </div>

        {/* 4 Preview Exhibition Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {previewArchivalExhibits.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedExhibit(item)}
              className="group rounded-xl bg-[#090f0c] border border-stone-800 hover:border-[#c5a059]/70 overflow-hidden shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <ItemImage
                  variant="museum"
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 font-mono text-[9px] text-[#c5a059] border border-[#c5a059]/40">
                  {item.accessionNumber}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#090f0c] via-transparent to-transparent" />
              </div>

              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-emerald-400 uppercase">
                    {item.force}
                  </div>
                  <h4 className="text-xs font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors line-clamp-1 font-display">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-stone-400 line-clamp-2 mt-1 leading-relaxed">
                    {item.curatorialSummary}
                  </p>
                </div>

                <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-stone-500 font-mono">{item.era}</span>
                  <span className="text-[#c5a059] font-medium flex items-center gap-1 group-hover:underline">
                    <span>Read Dossier</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Quick Jump Navigation Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-stone-800 pb-3">
          <h2 className="text-2xl font-bold text-stone-100 font-display">Showcase Modules</h2>
          <p className="text-xs text-stone-400 mt-0.5">Direct access to the eight specialized digital wings and historical archive</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3.5">
          {[
            {
              title: 'Historical Archive',
              desc: '28 photos & flip dossiers',
              icon: Camera,
              view: 'archive' as const,
              color: 'text-[#c5a059]',
            },
            {
              title: 'Rank Hierarchy',
              desc: 'Researched insignia & equivalence',
              icon: Award,
              view: 'ranks' as const,
              color: 'text-emerald-400',
            },
            {
              title: 'Posts & Roles',
              desc: 'Pilots, divers & commanders',
              icon: Users,
              view: 'posts' as const,
              color: 'text-[#c5a059]',
            },
            {
              title: 'Uniform Catalog',
              desc: 'Camo, dress white & flight suits',
              icon: Shirt,
              view: 'uniforms' as const,
              color: 'text-sky-400',
            },
            {
              title: 'Badges & Medals',
              desc: 'Bir Sreshtho & flight wings',
              icon: Shield,
              view: 'badges' as const,
              color: 'text-amber-400',
            },
            {
              title: 'Equipment & Gear',
              desc: 'Tanks, frigates & jet fighters',
              icon: Plane,
              view: 'equipment' as const,
              color: 'text-indigo-400',
            },
            {
              title: 'Careers & ISSB',
              desc: 'BMA, BNA & BAF academies',
              icon: Compass,
              view: 'careers' as const,
              color: 'text-rose-400',
            },
            {
              title: 'History',
              desc: '1971 to today — the story',
              icon: History,
              view: 'history' as const,
              color: 'text-amber-400',
            },
          ].map((mod, idx) => (
            <button
              key={idx}
              onClick={() => setActiveView(mod.view)}
              className="p-4 rounded-xl bg-[#090f0c] hover:bg-stone-900 border border-stone-800 hover:border-stone-700 text-left transition-all group cursor-pointer flex flex-col justify-between h-36"
            >
              <div className={`p-2 rounded-lg bg-stone-900 w-fit ${mod.color}`}>
                <mod.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors">
                  {mod.title}
                </div>
                <div className="text-[11px] text-stone-400 mt-0.5 line-clamp-1">{mod.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive ISSB Exam Simulator Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden border border-emerald-800/60 bg-gradient-to-r from-[#09150e] via-[#0b1c13] to-[#08120c] p-6 sm:p-8 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#c5a059] uppercase tracking-wider">
              <Timer className="w-4 h-4 text-rose-400" />
              <span>Real-Time Examination Simulator</span>
              <span>·</span>
              <span className="text-emerald-400 font-bold">Subtle Web Audio Alerts</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display">
              Candidate Aptitude & Tactical Reaction Simulator
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Step into the ISSB examination atmosphere with real-time countdown clocks, audio alerts for urgent time thresholds, procedural task completion chimes, and tactical officer decision-making drills.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              onClick={() => setActiveView('simulator')}
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-xs transition-all shadow-xl hover:shadow-[#c5a059]/30 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-stone-950" />
              <span>Launch Live Simulator</span>
            </button>
          </div>
        </div>
      </section>

      {/* Sister project: ISSB Bro — officer preparation companion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-[#0a1810] via-[#09120c] to-[#070e0a] border border-emerald-800/60 p-6 sm:p-8 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#c5a059] uppercase tracking-wider">
              <Compass className="w-4 h-4" />
              <span>Sister Project · Prepare to Serve</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display">
              Want to become an officer? Prepare with ISSB Bro
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              ISSB Bro is the complete preparation companion from the same maker — eligibility checker, preliminary written mocks for Army, Navy and Air Force, medical self-check, PAT fitness plan and the 4-day ISSB. A separate, independent prep site — not an official ISSB or Armed Forces website.
            </p>
          </div>
          <a href="https://issbbro-three.vercel.app" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-xs transition-all shadow-xl hover:shadow-[#c5a059]/30 shrink-0 cursor-pointer">
            <span>Open ISSB Bro</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* 5. Spotlight: Featured Ranks & Equipment */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Featured Ranks */}
          <div className="p-6 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
              <div>
                <h3 className="text-lg font-bold text-stone-100 font-display">Featured Rank Insignias</h3>
                <div className="text-xs text-stone-400">Commissioned hierarchy across the forces</div>
                <div className="text-[10px] text-stone-500 leading-snug">Researched Bangladesh insignia for 38 of 53 ranks, credited; 10 BAF officers labelled schematic band pattern; never invented</div>
              </div>
              <button
                onClick={() => setActiveView('ranks')}
                className="text-xs text-[#c5a059] hover:underline"
              >
                View Catalog
              </button>
            </div>

            <div className="space-y-3">
              {featuredRanks.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedRank(r)}
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-900/40 hover:bg-stone-800/60 border border-stone-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <InsigniaView rank={r} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-stone-200 leading-snug break-words">{r.name}</div>
                      <div className="text-xs text-stone-400">
                        {r.force} · {r.careerLevel}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-500" />
                </div>
              ))}
            </div>
          </div>

          {/* Featured Equipment */}
          <div className="p-6 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
              <div>
                <h3 className="text-lg font-bold text-stone-100 font-display">Defense Assets & Gear</h3>
                <div className="text-xs text-stone-400">Air, naval and land equipment</div>
              </div>
              <button
                onClick={() => setActiveView('equipment')}
                className="text-xs text-[#c5a059] hover:underline"
              >
                View Equipment
              </button>
            </div>

            <div className="space-y-3">
              {featuredEquipment.map((eq) => (
                <div
                  key={eq.id}
                  onClick={() => setSelectedEquipment(eq)}
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-900/40 hover:bg-stone-800/60 border border-stone-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <ItemImage
                  variant="thumb"
                  src={eq.image}
                  alt={eq.name}
                  className="w-12 h-10 rounded-lg bg-black"
                />
                    <div>
                      <div className="text-sm font-semibold text-stone-200 line-clamp-1">{eq.name}</div>
                      <div className="text-xs text-stone-400">
                        {eq.force} · {eq.category}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Public Source & Accuracy Footer Disclaimer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-4 rounded-xl bg-stone-900/30 border border-stone-800/60 text-center text-xs text-stone-400 space-y-1">
          <div className="font-semibold text-stone-300">Public Information & Transparency Policy</div>
          <p className="max-w-3xl mx-auto leading-relaxed">
            Go BD Army displays verified, publicly accessible educational information regarding the structure, history, insignia, and openly documented capabilities of the Bangladesh Armed Forces. No sensitive operational deployments, real-time tactical positions, or classified materials are hosted.
          </p>
        </div>
      </section>

      {personnelOpen && (
        <ModalShell
          onClose={() => setPersonnelOpen(false)}
          label={t(lang, 'Personnel — choose a service', 'কর্মী পরিচিতি — বাহিনী বেছে নিন')}
          className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-2xl bg-[#090f0c] border border-[#c5a059]/50 shadow-2xl p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
                {t(lang, 'Fast access', 'দ্রুত প্রবেশ')}
              </div>
              <h2 className="text-2xl font-extrabold text-stone-100 font-display leading-tight break-words">
                {t(lang, 'Personnel', 'কর্মী পরিচিতি')}
              </h2>
              <p className="text-xs text-stone-400 leading-relaxed mt-1">
                {t(lang, 'Meet the Army, Navy and Air Force characters, inspect their uniform hotspots, then continue in the full Personnel Explorer.', 'সেনা, নৌ ও বিমান বাহিনীর চরিত্রদের দেখুন, ইউনিফর্মের হটস্পট পরীক্ষা করুন, তারপর পূর্ণ পার্সোনেল এক্সপ্লোরারে যান।')}
              </p>
            </div>
            <button
              type="button"
              data-modal-close
              onClick={() => setPersonnelOpen(false)}
              aria-label={t(lang, 'Close Personnel pop-up', 'কর্মী পরিচিতি বন্ধ করুন')}
              className="min-h-11 min-w-11 shrink-0 flex items-center justify-center rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
            {PERSONNEL_CHARACTERS.map((c) => {
              const choice = { icon: c.id === 'army-soldier' ? Shield : c.id === 'navy-sailor' ? Anchor : Plane, en: c.service.replace('Bangladesh ', ''), bn: c.serviceBn, lineEn: c.designation, lineBn: c.designationBn };
              const photo = personnelPhoto(c);
              return (
              <button
                key={choice.en}
                type="button"
                onClick={() => { setPersonnelOpen(false); setActiveView('personnel'); }}
                className="min-h-11 overflow-hidden rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 hover:border-[#c5a059]/70 text-left transition-colors cursor-pointer"
              >
                <ItemImage src={photo.image} alt={t(lang, c.designation, c.designationBn)} variant="portrait" credit={photo.imageCredit} className="aspect-[16/10] w-full" imgStyle={{ objectPosition: c.focal }} />
                <span className="block p-3">
                <choice.icon className="w-5 h-5 text-[#c5a059] mb-1.5" />
                <span className="block text-sm font-bold text-stone-100 leading-snug">{t(lang, choice.en, choice.bn)}</span>
                <span className="block text-[11px] text-stone-400 leading-snug mt-1">{t(lang, choice.lineEn, choice.lineBn)}</span>
                </span>
              </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => { setPersonnelOpen(false); setActiveView('personnel'); }}
            className="min-h-11 w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-sm transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>{t(lang, 'Open Personnel Explorer', 'পার্সোনেল এক্সপ্লোরার খুলুন')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </ModalShell>
      )}
    </div>
  );
};
