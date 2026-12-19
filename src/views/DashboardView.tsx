import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { useLang, t } from '../utils/i18n';
import { useShowcase } from '../context/ShowcaseContext';
import { InsigniaView } from '../components/InsigniaView';
import { ForceVectorPaletteViewer } from '../components/ForceVectorPaletteViewer';
import { soundEngine } from '../utils/audio';
import {
  Shield,
  Award,
  History,
  Anchor,
  Plane,
  Users,
  Compass,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Search,
  Timer,
  Play,
  Camera,
  Sparkles,
  Radio,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ItemImage } from '../components/ItemImage';
import { ModalShell } from '../components/ModalShell';
import { PERSONNEL_CHARACTERS, personnelPhoto } from '../data/personnelData';
import { GUIDE_ANIMATIONS, type GuideAnimation } from '../components/guideAnimations';
import { rankInsignia } from '../data/rankInsigniaData';
import { InstitutionsExplorerSection } from '../components/InstitutionsExplorerSection';

// Lazy-loaded: the Three.js commander chunk stays out of the initial bundle
// so the dashboard stays fast on mobile; it loads when the section renders.
const ArmyGuideCommander3D = lazy(() =>
  import('../components/ArmyGuideCommander3D').then((m) => ({
    default: m.ArmyGuideCommander3D,
  }))
);
const Personnel3DExplorer = lazy(() =>
  import('../components/Personnel3DExplorer').then((m) => ({
    default: m.Personnel3DExplorer,
  }))
);

type DashboardCharacterId = (typeof PERSONNEL_CHARACTERS)[number]['id'];

const DASHBOARD_3D_CHARACTERS = [
  {
    id: 'army-soldier' as const,
    tab: 'Army', tabBn: 'সেনাবাহিনী', Icon: Shield,
    name: 'Infantry Soldier', nameBn: 'পদাতিক সৈনিক',
    eyebrow: 'SOLDIER IN FOCUS // FIELD DRESS', eyebrowBn: 'ফোকাসে সৈনিক // মাঠের পোশাক',
    headingA: 'ARMY GUIDE', headingABn: 'সেনা গাইড', headingB: 'INFANTRY SOLDIER', headingBBn: 'পদাতিক সৈনিক',
    description: 'Flip to the Army soldier to inspect the documented woodland combat dress, helmet, vest and boots with the numbered markers, then try the same compact gestures. Commander Tanvir keeps his own section above.',
    descriptionBn: 'সেনা সৈনিকে ফ্লিপ করে নম্বরযুক্ত মার্কারে নথিভুক্ত উডল্যান্ড কমব্যাট পোশাক, হেলমেট, ভেস্ট ও বুট পরীক্ষা করুন, তারপর একই সংক্ষিপ্ত অঙ্গভঙ্গি চেষ্টা করুন। কমান্ডার তানভীর ওপরে নিজের সেকশনেই থাকেন।',
    quote: 'Train hard, look after your buddy, and know your kit.',
    quoteBn: 'কঠোর প্রশিক্ষণ নিন, সঙ্গীর খেয়াল রাখুন এবং নিজের কিট চিনুন।',
    duty: 'Learning station: field training', dutyBn: 'শেখার স্টেশন: মাঠ প্রশিক্ষণ',
  },
  {
    id: 'navy-sailor' as const,
    tab: 'Navy', tabBn: 'নৌবাহিনী', Icon: Anchor,
    name: 'Naval Officer', nameBn: 'নৌ কর্মকর্তা',
    eyebrow: 'SAILOR IN FOCUS // WORKING RIG AT SEA', eyebrowBn: 'ফোকাসে নাবিক // সমুদ্রে কর্মপোশাক',
    headingA: 'NAVY GUIDE', headingABn: 'নৌ গাইড', headingB: 'NAVAL OFFICER', headingBBn: 'নৌ কর্মকর্তা',
    description: 'Flip to the Navy guide to inspect the documented working rig, helmet, life vest and branch badges with the numbered markers, then try the same compact gestures.',
    descriptionBn: 'নৌ গাইডে ফ্লিপ করে নম্বরযুক্ত মার্কারে নথিভুক্ত কর্মপোশাক, হেলমেট, লাইফ ভেস্ট ও শাখা ব্যাজ পরীক্ষা করুন, তারপর একই সংক্ষিপ্ত অঙ্গভঙ্গি চেষ্টা করুন।',
    quote: 'Know your station, watch the sea, and look after the sailor beside you.',
    quoteBn: 'নিজের স্টেশন জানুন, সমুদ্রের দিকে নজর রাখুন এবং পাশের নাবিকের খেয়াল রাখুন।',
    duty: 'Learning station: deck duties in the Bay of Bengal', dutyBn: 'শেখার স্টেশন: বঙ্গোপসাগরে ডেকের দায়িত্ব',
  },
  {
    id: 'air-force-pilot' as const,
    tab: 'Air Force', tabBn: 'বিমানবাহিনী', Icon: Plane,
    name: 'Air Force Pilot', nameBn: 'বিমানবাহিনীর পাইলট',
    eyebrow: 'PILOT IN FOCUS // FLYING COVERALL', eyebrowBn: 'ফোকাসে পাইলট // ফ্লাইং কভারঅল',
    headingA: 'AIR FORCE GUIDE', headingABn: 'বিমানবাহিনী গাইড', headingB: 'AIR FORCE PILOT', headingBBn: 'বিমানবাহিনীর পাইলট',
    description: 'Flip to the Air Force guide to inspect the documented flying coverall, rank bands and aircrew kit with the numbered markers, then try the same compact gestures.',
    descriptionBn: 'বিমানবাহিনীর গাইডে ফ্লিপ করে নম্বরযুক্ত মার্কারে নথিভুক্ত ফ্লাইং কভারঅল, র‍্যাংক ব্যান্ড ও এয়ারক্রু কিট পরীক্ষা করুন, তারপর একই সংক্ষিপ্ত অঙ্গভঙ্গি চেষ্টা করুন।',
    quote: 'Prepare carefully, check every system, and respect the sky you serve in.',
    quoteBn: 'যত্নে প্রস্তুতি নিন, প্রতিটি ব্যবস্থা পরীক্ষা করুন এবং যে আকাশে সেবা করেন তাকে সম্মান করুন।',
    duty: 'Learning station: aircrew briefing room', dutyBn: 'শেখার স্টেশন: এয়ারক্রু ব্রিফিং রুম',
  },
];

const DASHBOARD_GESTURE_LABELS_BN: Record<GuideAnimation, string> = {
  idle: 'স্থির', welcome: 'স্বাগতম', salute: 'স্যালুট', explain: 'ব্যাখ্যা',
  point: 'ইশারা', think: 'ভাবনা', goodbye: 'বিদায়',
};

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
  children: React.ReactNode | ((paused: boolean) => React.ReactNode);
}> = ({ label, placeholderClassName, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [inViewport, setInViewport] = useState(false);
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
        const entry = entries[0];
        if (!entry) return;
        // Load a little before arrival, then keep observing so the scene
        // pauses rendering once scrolled off-screen (state stays mounted).
        if (entry.isIntersecting) setNearViewport(true);
        setInViewport(entry.isIntersecting);
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldLoad = nearViewport && (!reducedMotion || optedIn);

  return (
    <div ref={ref}>
      {shouldLoad ? (
        typeof children === 'function' ? children(!inViewport) : children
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
    posts,
    careers,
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
  // ISSB Mission Gateway pop-up: picture card pops in once when scrolled
  // into view; reduced-motion users get it instantly with no transform.
  const issbGatewayRef = useRef<HTMLDivElement>(null);
  const [issbInView, setIssbInView] = useState(false);
  useEffect(() => {
    const el = issbGatewayRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setIssbInView(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setIssbInView(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Dashboard 3D: Commander Tanvir keeps his OWN section and is never
  // replaced by the flip models. The separate three-force section flips
  // Army Soldier / Navy / Air Force. Exactly one model is mounted at a
  // time for phone performance; the inactive section shows a load card.
  const [dashboardViewer, setDashboardViewer] = useState<'tanvir' | 'forces'>('tanvir');
  const [dashboardCharacterId, setDashboardCharacterId] = useState<DashboardCharacterId>('army-soldier');
  const [dashboardGesture, setDashboardGesture] = useState<{ name: GuideAnimation; nonce: number } | null>(null);
  const [dashboardHotspotId, setDashboardHotspotId] = useState<string | null>(null);
  const dashboardCharacter = PERSONNEL_CHARACTERS.find((c) => c.id === dashboardCharacterId) ?? PERSONNEL_CHARACTERS[0];
  const dashboardGuide = DASHBOARD_3D_CHARACTERS.find((c) => c.id === dashboardCharacterId) ?? DASHBOARD_3D_CHARACTERS[0];
  const DashboardGuideIcon = dashboardGuide.Icon;
  const dashboardHotspot = dashboardCharacter.hotspots.find((h) => h.id === dashboardHotspotId) ?? null;
  const selectDashboardCharacter = (id: DashboardCharacterId) => {
    setDashboardViewer('forces');
    setDashboardCharacterId(id);
    setDashboardGesture(null);
    setDashboardHotspotId(null);
  };
  const onDashboardTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + DASHBOARD_3D_CHARACTERS.length) % DASHBOARD_3D_CHARACTERS.length;
    selectDashboardCharacter(DASHBOARD_3D_CHARACTERS[next].id);
    document.getElementById(`dashboard-3d-tab-${DASHBOARD_3D_CHARACTERS[next].id}`)?.focus();
  };

  // One featured rank per force — the previous level filter picked Army ranks only.
  const featuredRanks = ['army-general', 'navy-admiral', 'air-chief-marshal']
    .map((id) => ranks.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const featuredEquipment = equipment.slice(0, 3);
  const previewArchivalExhibits = archivalExhibits.slice(0, 4);
  // Mockup V1.1 photography-first hero/services/collections: existing
  // catalogue Bangladesh photos only, credit shown on every card.
  const heroItem = equipment.find((e) => e.id === 'equip-durjoy-tank') ?? equipment[0];
  const serviceCards = [
    { forceId: 'army', item: equipment.find((e) => e.id === 'equip-durjoy-tank') },
    { forceId: 'navy', item: equipment.find((e) => e.id === 'equip-bns-prottoy') },
    { forceId: 'air-force', item: equipment.find((e) => e.id === 'equip-mig-29') },
  ].map((c) => ({ ...c, force: forces.find((f) => f.id === c.forceId) })).filter((c) => c.item && c.force);
  const rankCardInsignia = rankInsignia('Bangladesh Army', 'General');
  const badgeCard = badges.find((b) => b.id === 'badge-biman-bahini-padak') ?? badges.find((b) => b.image);
  const careerCard = careers.find((c) => c.image);
  const personnelCardPhoto = personnelPhoto(PERSONNEL_CHARACTERS[0]);
  const collectionCards = [
    { view: 'equipment' as const, label: t(lang, 'Equipment', 'সরঞ্জাম'), sub: t(lang, '147 records', '১৪৭টি রেকর্ড'), image: heroItem?.image, credit: heroItem?.photoCredit, alt: heroItem?.name },
    { view: 'ranks' as const, label: t(lang, 'Ranks', 'পদমর্যাদা'), sub: t(lang, '53 ranks, one list', '৫৩টি পদ, এক তালিকা'), image: rankCardInsignia.url, credit: rankCardInsignia.author ? `${rankCardInsignia.author}, ${rankCardInsignia.licence} — via Wikimedia Commons` : undefined, alt: 'Bangladesh Army General insignia' },
    { view: 'uniforms' as const, label: t(lang, 'Uniforms', 'ইউনিফর্ম'), sub: t(lang, '23 entries', '২৩টি এন্ট্রি'), image: uniforms[0]?.image, credit: uniforms[0]?.imageCredit, alt: uniforms[0]?.name },
    { view: 'badges' as const, label: t(lang, 'Badges & Medals', 'ব্যাজ ও পদক'), sub: t(lang, '41 badges', '৪১টি ব্যাজ'), image: badgeCard?.image, credit: badgeCard?.imageCredit, alt: badgeCard?.name },
    { view: 'posts' as const, label: t(lang, 'Posts & Roles', 'পদ ও ভূমিকা'), sub: t(lang, `${posts.length} posts + organisation`, `${posts.length}টি পদ + সংগঠন`), image: personnelCardPhoto.image, credit: personnelCardPhoto.imageCredit, alt: PERSONNEL_CHARACTERS[0].designation },
    { view: 'history' as const, label: t(lang, 'History', 'ইতিহাস'), sub: t(lang, '47 milestones', '৪৭টি মাইলফলক'), image: archivalExhibits[0]?.image, credit: archivalExhibits[0]?.photoCredit, alt: archivalExhibits[0]?.title },
    { view: 'archive' as const, label: t(lang, 'Museum', 'জাদুঘর'), sub: t(lang, '28 credited photos', '২৮টি কৃতিত্বসহ ছবি'), image: archivalExhibits[1]?.image, credit: archivalExhibits[1]?.photoCredit, alt: archivalExhibits[1]?.title },
    { view: 'careers' as const, label: t(lang, 'Careers & ISSB', 'ক্যারিয়ার ও ISSB'), sub: t(lang, '9 pathways', '৯টি পথ'), image: careerCard?.image, credit: careerCard?.imageCredit, alt: careerCard?.title },
  ];

  return (
    <div className="space-y-12 sm:space-y-16 py-4 sm:py-6 pb-20">
      {/* 1. Hero — photography-first (mockup V1.1), existing credited photo.
          Revision: short mockup headline, one primary CTA, disclaimer/credit
          as caption below the photo so the image stays the hero. */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="keep-dark relative overflow-hidden rounded-3xl border border-stone-800 bg-[#0b100f] shadow-2xl">
            {heroItem && (
              <div className="absolute inset-0" aria-hidden="true">
                <ItemImage src={heroItem.image} alt={heroItem.name} variant="banner" credit={heroItem.photoCredit}
                  className="h-full w-full" imgClassName="opacity-80" />
              </div>
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#060907]/95 via-[#060907]/65 to-[#060907]/45" />
            <div className="relative flex min-h-[400px] sm:min-h-[480px] flex-col justify-end p-5 sm:p-8 lg:p-10 max-w-3xl">
              <div className="text-[11px] sm:text-xs font-mono tracking-[0.14em] uppercase text-[#e8cf8f]">
                {t(lang, 'Bangladesh Armed Forces', 'বাংলাদেশ সশস্ত্র বাহিনী')}<span className="hidden sm:inline">{t(lang, ' · বাংলাদেশ সশস্ত্র বাহিনী', ' · Bangladesh Armed Forces')}</span>
              </div>
              <h1 className="mt-2 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-stone-100 tracking-tight font-display text-balance leading-[1.05]">
                {t(lang, 'Discover the strength, history & spirit.', 'শক্তি, ইতিহাস ও চেতনা আবিষ্কার করুন।')}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-stone-200 leading-relaxed max-w-xl">
                {t(lang, 'People, history and technology — explore visually, understand deeply.', 'মানুষ, ইতিহাস ও প্রযুক্তি — দেখে ঘুরুন, গভীরভাবে বুঝুন।')}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button onClick={() => setActiveView('explore')} className="min-h-11 flex items-center gap-2 px-6 py-3 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-sm uppercase tracking-wide cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <span>{t(lang, 'Start Exploring', 'ঘুরে দেখা শুরু করুন')}</span><ArrowRight className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setPersonnelOpen(true)} className="min-h-11 inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#e8cf8f] underline-offset-4 hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] rounded-lg">
                  <Users className="w-4 h-4" /><span>{t(lang, 'Meet the Personnel', 'কর্মীদের সঙ্গে পরিচিত হোন')}</span>
                </button>
              </div>
            </div>
          </div>
          <p className="mt-2.5 flex flex-wrap gap-x-2 text-[11px] leading-relaxed text-stone-500">
            <span>{t(lang, 'Independent educational project — not an official website, not affiliated with or endorsed by the Bangladesh Armed Forces.', 'স্বাধীন শিক্ষামূলক প্রকল্প — অফিসিয়াল ওয়েবসাইট নয়, বাংলাদেশ সশস্ত্র বাহিনীর সঙ্গে সম্পৃক্ত বা অনুমোদিত নয়।')}</span>
            {heroItem?.photoCredit ? <span>{heroItem.name}: {heroItem.photoCredit}</span> : null}
          </p>
        </div>

        {/* Explore the Forces — large photography cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display">{t(lang, 'Explore the Forces', 'বাহিনীগুলো ঘুরে দেখুন')}</h2>
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {serviceCards.map(({ forceId, item, force }, i) => (
              <button key={forceId} onClick={() => navigateToForce(forceId)}
                className={`keep-dark group relative overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] ${i === 2 ? 'col-span-2 lg:col-span-1' : ''}`}>
                <ItemImage src={item!.image} alt={item!.name} variant="banner" credit={item!.photoCredit}
                  className="aspect-[4/3] lg:aspect-[16/10] w-full" imgClassName="group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-3 pt-10">
                  <span className="block text-lg sm:text-xl font-bold leading-tight text-stone-100 font-display">{t(lang, force!.name.replace('Bangladesh ', ''), force!.nativeName)}</span>
                  <span className="block text-[11px] leading-snug text-stone-300 line-clamp-2">{item!.name} · {item!.photoCredit}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#e8cf8f]">{t(lang, 'Explore', 'দেখুন')}<ArrowRight className="w-3.5 h-3.5" /></span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Discover Collections */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display">{t(lang, 'Discover Collections', 'সংগ্রহ আবিষ্কার করুন')}</h2>
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {collectionCards.map((c) => (
              <button key={c.view} onClick={() => setActiveView(c.view)}
                className="keep-dark group relative overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                {c.image && <ItemImage src={c.image} alt={c.alt ?? c.label} variant="banner" credit={c.credit} className="aspect-[4/3] w-full" imgClassName="group-hover:scale-105 transition-transform duration-500" />}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pb-3 pt-10">
                  <span className="block text-base sm:text-lg font-bold text-stone-100 font-display">{c.label}</span>
                  <span className="block text-[11px] leading-snug text-stone-200">{c.sub}</span>
                  {c.credit ? <span className="block text-[10px] leading-snug text-stone-400 line-clamp-2">{c.credit}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ISSB Bro Mission Gateway — owner redesign 19 Dec 2026: real
            legal original commissioned-officer/cadet photos (credited, no
            AI, no political person) in corner square/circle boxes,
            preparation beside, indigo/sky theme (not gold/red/green),
            picture card pops up when scrolled into view. One gateway only. */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10">
          <div ref={issbGatewayRef} className="guide-panel relative overflow-hidden rounded-[1.75rem] border-2 border-sky-300/50 bg-[#0b1026] shadow-[0_24px_70px_-24px_rgba(56,130,246,0.55)] ring-1 ring-indigo-300/20">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-300" />
            <div aria-hidden="true" className="absolute -right-24 -top-28 h-72 w-72 rounded-full border border-sky-300/25" />
            <div aria-hidden="true" className="absolute -left-24 -top-32 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
            <div aria-hidden="true" className="absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl" />

            <div className="relative grid gap-6 p-4 pt-5 sm:p-8 sm:pt-9 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)] lg:items-center lg:gap-10">
              <div className="text-left">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-sky-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-indigo-950 shadow-lg shadow-black/25">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t(lang, 'Your next step', 'আপনার পরের ধাপ')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-sky-200">
                    <Compass className="h-4 w-4 text-cyan-300" />
                    {t(lang, 'Mission Gateway', 'মিশন গেটওয়ে')}
                  </span>
                </div>

                <h2 className="mt-3 max-w-3xl text-[2rem] sm:mt-4 font-extrabold leading-[1.02] tracking-tight text-white font-display sm:text-5xl">
                  {t(lang, 'Want to become an officer?', 'অফিসার হতে চান?')}
                  <span className="mt-1 block text-cyan-300">
                    {t(lang, 'Prepare with ISSB Bro', 'ISSB Bro-তে প্রস্তুতি নিন')}
                  </span>
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-indigo-100/90 sm:text-base">
                  {t(lang, 'These are real commissioned-officer cadets of Bangladesh — the destination ISSB selection leads to. Prepare beside them, step by step.', 'এরা বাংলাদেশের আসল কমিশন্ড অফিসার ক্যাডেট — ISSB নির্বাচন যেখানে পৌঁছে দেয়। তাদের পাশে ধাপে ধাপে প্রস্তুতি নিন।')}
                </p>

                <div className="mt-4 flex max-w-2xl items-stretch gap-0 sm:mt-5" role="img"
                  aria-label={t(lang, 'Go BD Army: know and understand. Then ISSB Bro: practise and prepare.', 'Go BD Army: জানা ও বোঝা। তারপর ISSB Bro: অনুশীলন ও প্রস্তুতি।')}>
                  <div className="min-w-0 flex-1 rounded-2xl border border-sky-200/25 bg-indigo-950/70 px-3 py-2.5 sm:px-4">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-sky-300">{t(lang, 'Know', 'জানা')}</div>
                    <div className="mt-0.5 truncate text-sm font-extrabold uppercase tracking-wide text-white font-display sm:text-base">Go BD Army</div>
                    <div className="text-xs font-semibold text-indigo-100">জানা ও বোঝা</div>
                  </div>
                  <div aria-hidden="true" className="relative flex w-9 shrink-0 items-center justify-center sm:w-12">
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-sky-400/60 to-cyan-300" />
                    <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-sky-300/70 bg-[#0b1026] text-cyan-300 shadow-[0_0_18px_rgba(56,189,248,0.45)]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 rounded-2xl border border-cyan-300/60 bg-cyan-300/10 px-3 py-2.5 sm:px-4">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-cyan-300">{t(lang, 'Prepare', 'প্রস্তুতি')}</div>
                    <div className="mt-0.5 truncate text-sm font-extrabold uppercase tracking-wide text-white font-display sm:text-base">ISSB Bro</div>
                    <div className="text-xs font-semibold text-indigo-100">অনুশীলন ও প্রস্তুতি</div>
                  </div>
                </div>

                <ul className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 text-left sm:flex sm:flex-wrap" aria-label={t(lang, 'ISSB Bro preparation features', 'ISSB Bro প্রস্তুতির সুবিধা')}>
                  {[
                    { icon: Shield, label: t(lang, 'Eligibility checker', 'যোগ্যতা যাচাই') },
                    { icon: Timer, label: t(lang, 'Preliminary mocks', 'প্রিলিমিনারি মক') },
                    { icon: Award, label: t(lang, 'Medical + PAT plan', 'মেডিকেল + PAT পরিকল্পনা') },
                    { icon: Compass, label: t(lang, '4-Day ISSB practice', '৪ দিনের ISSB অনুশীলন') },
                  ].map(({ icon: Icon, label }) => (
                    <li key={label} className="flex min-h-9 items-center gap-2 rounded-xl sm:min-h-11 border border-sky-200/20 bg-indigo-950/70 px-3 py-1.5 text-xs font-semibold leading-snug text-white sm:text-sm">
                      <Icon className="h-4 w-4 shrink-0 text-cyan-300" />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-2.5 flex max-w-2xl items-start sm:mt-4 gap-2 text-[11px] leading-relaxed text-indigo-100/80 sm:text-xs">
                  <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>{t(lang, 'Independent prep site — not an official ISSB or Armed Forces website.', 'স্বাধীন প্রস্তুতি সাইট — অফিসিয়াল ISSB বা সশস্ত্র বাহিনীর ওয়েবসাইট নয়।')}</span>
                </p>
              </div>

              {/* Pop-up picture card: real cadet photos in corner boxes */}
              <div className={`relative mx-auto w-full max-w-md px-2 transition-all duration-700 ease-out motion-reduce:transition-none ${issbInView ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-10 scale-90 opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100'}`}>
                <div className="relative rounded-[1.75rem] border border-sky-300/40 bg-indigo-950/80 p-3 shadow-[0_24px_60px_-20px_rgba(56,189,248,0.6)]">
                  <ItemImage
                    src="https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_%C2%B7_Military_Graduation_%26_Passing_Out_Parade_(Long-Course_of_Officers).jpg?width=1024"
                    alt={t(lang, 'Bangladesh Military Academy passing-out parade cadets, 2023', 'বাংলাদেশ মিলিটারি একাডেমির পাসিং-আউট প্যারেডের ক্যাডেট, ২০২৩')}
                    variant="banner"
                    credit="Lal Shôbuz Bengal Tigers, CC BY-SA 4.0 — BMA passing-out parade cadets, via Wikimedia Commons"
                    className="aspect-[4/3] w-full rounded-3xl"
                  />
                  <span className="absolute left-5 top-5 rounded-full bg-indigo-950/85 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-sky-200">{t(lang, 'Army · BMA', 'সেনা · BMA')}</span>
                  {/* corner circle — Navy */}
                  <div className="absolute -right-2 -top-5 h-24 w-24 sm:h-28 sm:w-28">
                    <ItemImage
                      src="https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh%20Naval%20Academy%20Winter%20President%27s%20Parade%202021-12-20%20Cadet%20Md%20Motasin%20Sifat%20receives%20Sword%20of%20Honour%20from%20Admiral%20M%20Shaheen%20Iqbal%20%28PID-0025543%29.jpg?width=1024"
                      alt={t(lang, 'Bangladesh Naval Academy cadet receives Sword of Honour, 2021', 'বাংলাদেশ নৌ একাডেমির ক্যাডেট সোর্ড অব অনার গ্রহণ করছেন, ২০২১')}
                      variant="portrait"
                      credit="Press Information Department, public domain — BNA Sword of Honour 2021, via Wikimedia Commons"
                      className="h-full w-full rounded-full border-4 border-sky-300 shadow-xl"
                    />
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sky-400 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-indigo-950">{t(lang, 'Navy · BNA', 'নৌ · BNA')}</span>
                  </div>
                  {/* corner square — Air Force */}
                  <div className="absolute -bottom-6 -left-2 h-24 w-24 rotate-[-4deg] sm:h-28 sm:w-28">
                    <ItemImage
                      src="https://commons.wikimedia.org/wiki/Special:FilePath/BAFA%20Cadets%20at%20training.jpg?width=1024"
                      alt={t(lang, 'Bangladesh Air Force Academy cadets at training', 'বাংলাদেশ বিমান বাহিনী একাডেমির ক্যাডেটদের প্রশিক্ষণ')}
                      variant="portrait"
                      credit="Bangladesh Air Force (uploader credit as on Commons), CC BY-SA 4.0 — BAFA cadets at training, via Wikimedia Commons"
                      className="h-full w-full rounded-2xl border-4 border-cyan-300 shadow-xl"
                    />
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cyan-300 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-indigo-950">{t(lang, 'Air Force · BAFA', 'বিমান · BAFA')}</span>
                  </div>
                  <p className="mt-10 pl-24 sm:pl-28 pr-1 text-[10px] leading-relaxed text-indigo-100/70">
                    {t(lang, 'Real photos, credited: BMA Lal Shôbuz Bengal Tigers CC BY-SA 4.0 · BNA Press Information Department, public domain · BAFA Bangladesh Air Force CC BY-SA 4.0 — via Wikimedia Commons. No AI images.', 'আসল ছবি, কৃতিত্বসহ: BMA Lal Shôbuz Bengal Tigers CC BY-SA 4.0 · BNA প্রেস ইনফরমেশন ডিপার্টমেন্ট, পাবলিক ডোমেইন · BAFA বাংলাদেশ বিমান বাহিনী CC BY-SA 4.0 — উইকিমিডিয়া কমন্স থেকে। কোনো AI ছবি নয়।')}
                  </p>
                </div>

                <div className="mt-8 text-center">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-[0.28em] text-sky-200">
                    {t(lang, 'Army · Navy · Air Force', 'সেনা · নৌ · বিমান বাহিনী')}
                  </div>
                  <div className="mt-1 text-4xl font-extrabold uppercase leading-none tracking-tight text-white font-display sm:text-5xl">
                    ISSB <span className="text-cyan-300">Bro</span>
                  </div>
                  <a
                    href="https://issbbro-three.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(lang, 'Open ISSB Bro (opens in a new tab)', 'ISSB Bro খুলুন (নতুন ট্যাবে খুলবে)')}
                    className="group mt-3.5 flex min-h-[52px] sm:min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-sky-400 px-6 py-3.5 text-base font-extrabold uppercase tracking-wide text-indigo-950 shadow-[0_16px_35px_-12px_rgba(56,189,248,0.9)] transition hover:bg-cyan-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
                  >
                    <span>{t(lang, 'Open ISSB Bro', 'ISSB Bro খুলুন')}</span>
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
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

        {/* Infrastructure explorer — replaces the old radar section */}
        <InstitutionsExplorerSection />
      </section>

      {/* 2. Interactive 3D Guides — Commander Tanvir keeps his OWN
          section (he is never replaced by the flip models), and the
          three-force Army/Navy/Air Force figures flip in a separate
          section below. Exactly one 3D model is mounted at a time for
          phone performance: the inactive section shows a load card. */}
      <section id="army-guide-section" aria-label={t(lang, 'Interactive 3D Guides', 'ইন্টারঅ্যাক্টিভ 3D গাইড')} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Section 1 — Commander Tanvir (his own section, always here) */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-b from-[#0c1610] to-[#070b09] border border-emerald-900/60 shadow-2xl relative overflow-hidden p-4 sm:p-5 space-y-3">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#c5a059]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[11px] font-extrabold text-[#c5a059]">01</span>
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-stone-100">{t(lang, 'Commander Tanvir', 'কমান্ডার তানভীর')}</h3>
              <span className="hidden text-[11px] text-stone-500 sm:inline">{t(lang, 'Army Guide · your mentor', 'সেনা গাইড · আপনার মেন্টর')}</span>
            </div>
            <p className="hidden text-[11px] font-mono text-stone-500 leading-snug sm:block">
              {t(lang, 'Drag to rotate 360° · One model at a time', 'ঘোরাতে টানুন ৩৬০° · একবারে একটি মডেল')}
            </p>
            {dashboardViewer === 'tanvir' ? (
              <Gated3D
                label={t(lang, 'Interactive 3D Guide — Commander Tanvir', 'ইন্টারঅ্যাক্টিভ 3D গাইড — কমান্ডার তানভীর')}
                placeholderClassName="h-[500px] sm:h-[600px] lg:h-[480px] rounded-2xl bg-stone-900/60 border border-stone-800"
              >
                {(paused) => (
                  <Suspense
                    fallback={
                      <div className="h-[500px] sm:h-[600px] lg:h-[480px] rounded-2xl bg-stone-900/60 border border-stone-800 flex items-center justify-center text-xs text-stone-400" role="status">
                        {t(lang, 'Loading Commander Tanvir…', 'কমান্ডার তানভীর লোড হচ্ছে…')}
                      </div>
                    }
                  >
                    <ArmyGuideCommander3D
                      key="dashboard-tanvir"
                      initialStance="at-ease"
                      initialHeadgear="beret"
                      heightClass="h-[500px] sm:h-[600px] lg:h-[480px]"
                      showControls={true}
                      paused={paused}
                      onSaluteComplete={() => setCommanderSalutes((prev) => prev + 1)}
                    />
                  </Suspense>
                )}
              </Gated3D>
            ) : (
              <button type="button" onClick={() => setDashboardViewer('tanvir')}
                className="flex h-[240px] sm:h-[280px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-emerald-900/70 bg-black/30 px-4 text-center cursor-pointer hover:border-[#c5a059] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                <Shield className="h-10 w-10 text-[#c5a059]" aria-hidden="true" />
                <span className="text-base font-extrabold text-stone-100">{t(lang, 'Commander Tanvir', 'কমান্ডার তানভীর')}</span>
                <span className="max-w-sm text-xs leading-relaxed text-stone-400">
                  {t(lang, 'Paused while a three-force model is loaded, so your phone stays smooth. Tap to bring Commander Tanvir back.', 'ফোন মসৃণ রাখতে তিন-বাহিনীর মডেল চলার সময় বিরতি দেওয়া হয়েছে। কমান্ডার তানভীরকে ফিরিয়ে আনতে চাপ দিন।')}
                </span>
                <span className="mt-1 rounded-xl bg-[#c5a059] px-4 py-2 text-xs font-extrabold text-stone-950">
                  {t(lang, 'Load Commander Tanvir', 'কমান্ডার তানভীর লোড করুন')}
                </span>
              </button>
            )}
          </div>

          {/* Section 2 — Meet your guides (Tanvir briefing always visible) */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#0c1610] to-[#070b09] border border-emerald-900/60 shadow-2xl relative overflow-hidden p-4 sm:p-5 space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[11px] font-extrabold text-[#c5a059]">02</span>
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-stone-100">{t(lang, 'Meet your guides', 'আপনার গাইডদের জানুন')}</h3>
              <span className="hidden text-[11px] text-stone-500 sm:inline">{t(lang, 'Briefing', 'ব্রিফিং')}</span>
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-800 text-[11px] font-mono text-emerald-300">
                <Shield className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>{t(lang, 'OFFICER IN FOCUS // BMA COMMISSION', 'ফোকাসে কর্মকর্তা // BMA কমিশন')}</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-extrabold text-stone-100 font-display">
                {t(lang, 'ARMY GUIDE', 'সেনা গাইড')} <span className="text-[#c5a059]">//</span> {t(lang, 'COMMANDER TANVIR', 'কমান্ডার তানভীর')}
              </h2>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                {t(lang, 'Your tactical digital mentor throughout the Go BD Army showcase. Inspect uniform insignia, explore verified weapon systems, or practice aptitude in the ISSB simulator.', 'Go BD Army প্রদর্শনীজুড়ে আপনার কৌশলগত ডিজিটাল মেন্টর। ইউনিফর্মের ব্যাজ পরীক্ষা করুন, যাচাই করা অস্ত্রব্যবস্থা দেখুন, বা ISSB সিমুলেটরে যোগ্যতা অনুশীলন করুন।')}
              </p>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-[#09110c] border border-emerald-900/80 space-y-2 shadow-inner">
              <div className="flex items-center justify-between text-xs font-mono text-[#c5a059]">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="font-bold">TACTICAL COMMS DISPATCH</span>
                </div>
                <button
                  onClick={() => soundEngine.playRadioChirp()}
                  className="p-1 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer text-[10px]"
                  title="Play Comms Transmission Squelch"
                >
                  Audio Squelch
                </button>
              </div>
              <p className="text-xs text-stone-300 italic leading-relaxed">
                "{t(lang, 'Stand firm, be disciplined, and remain ever vigilant in service of the Motherland. Whether serving in the riverine delta, coastal EEZ, or deployed under the UN flag, our commitment is absolute.', 'দৃঢ় থাকুন, শৃঙ্খলাবদ্ধ থাকুন এবং মাতৃভূমির সেবায় সর্বদা সতর্ক থাকুন। নদীবিধৌত বদ্বীপ, উপকূলীয় EEZ বা জাতিসংঘের পতাকার অধীনে—আমাদের অঙ্গীকার অটল।')}"
              </p>
              <div className="text-[11px] text-stone-500 font-mono pt-1 border-t border-stone-800/80 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{t(lang, 'Duty Station: AHQ Dhaka Cantonment', 'দায়িত্বস্থল: AHQ ঢাকা ক্যান্টনমেন্ট')}</span>
                <span className="text-emerald-400 whitespace-nowrap tabular-nums">{t(lang, 'Salutes Exchanged', 'স্যালুট বিনিময়')}: {commanderSalutes}</span>
              </div>
            </div>
            <div className="border-t border-stone-800 pt-3 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
                {t(lang, 'Three-force guide selected below', 'নিচে বেছে নেওয়া তিন-বাহিনীর গাইড')}
              </div>
              <div className="text-sm font-extrabold text-stone-100">
                {t(lang, dashboardGuide.headingA, dashboardGuide.headingABn)} <span className="text-[#c5a059]">//</span> {t(lang, dashboardGuide.headingB, dashboardGuide.headingBBn)}
              </div>
              <p className="text-xs leading-relaxed text-stone-400">{t(lang, dashboardGuide.description, dashboardGuide.descriptionBn)}</p>
              <p className="text-[11px] font-mono text-stone-500">{t(lang, dashboardGuide.duty, dashboardGuide.dutyBn)} · {t(lang, 'Fictional educational figure', 'কাল্পনিক শিক্ষামূলক চরিত্র')}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Section 3 — Three-force 3D guides: Army / Navy / Air Force flip.
              Separate from Commander Tanvir above; these schematic figures
              carry an honest under-update notation, not final imagery. */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-b from-[#0c1610] to-[#070b09] border border-emerald-900/60 shadow-2xl relative overflow-hidden p-4 sm:p-5 space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[11px] font-extrabold text-[#c5a059]">03</span>
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-stone-100">{t(lang, 'Three-force 3D guides', 'তিন-বাহিনীর 3D গাইড')}</h3>
              <span className="hidden text-[11px] text-stone-500 sm:inline">{t(lang, 'Flip Army · Navy · Air Force', 'সেনা · নৌ · বিমান ফ্লিপ করুন')}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-emerald-900/70 bg-black/30 p-1.5" role="tablist"
              aria-label={t(lang, 'Choose three-force 3D guide model', 'তিন-বাহিনীর 3D গাইড মডেল বেছে নিন')}>
              {DASHBOARD_3D_CHARACTERS.map(({ id, tab, tabBn, name, nameBn, Icon }, index) => {
                const active = dashboardViewer === 'forces' && id === dashboardCharacterId;
                return (
                  <button key={id} id={`dashboard-3d-tab-${id}`} type="button" role="tab"
                    aria-selected={active} aria-controls="dashboard-3d-panel"
                    tabIndex={active || (dashboardViewer !== 'forces' && index === 0) ? 0 : -1}
                    onClick={() => selectDashboardCharacter(id)}
                    onKeyDown={(e) => onDashboardTabKeyDown(e, index)}
                    className={`min-h-11 rounded-xl px-2 py-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${active ? 'bg-[#c5a059] text-stone-950 shadow-lg shadow-black/25' : 'bg-stone-900/70 text-stone-300 hover:bg-emerald-950 hover:text-emerald-100 border border-stone-800'}`}>
                    <span className="flex items-center justify-center gap-1.5 leading-tight">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t(lang, tab, tabBn)}</span>
                    </span>
                    <span className={`mt-0.5 hidden text-[10px] font-semibold leading-tight sm:block ${active ? 'text-stone-800' : 'text-stone-500'}`}>
                      {t(lang, name, nameBn)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div id="dashboard-3d-panel" role="tabpanel" aria-label={t(lang, dashboardGuide.name, dashboardGuide.nameBn)}>
              {dashboardViewer === 'forces' ? (
                <Gated3D
                  label={t(lang, `Three-force 3D Guide — ${dashboardGuide.name}`, `তিন-বাহিনীর 3D গাইড — ${dashboardGuide.nameBn}`)}
                  placeholderClassName="h-[500px] sm:h-[600px] lg:h-[480px] rounded-2xl bg-stone-900/60 border border-stone-800"
                >
                  {(paused) => (
                    <Suspense
                      fallback={
                        <div className="h-[500px] sm:h-[600px] lg:h-[480px] rounded-2xl bg-stone-900/60 border border-stone-800 flex items-center justify-center text-xs text-stone-400" role="status">
                          {t(lang, `Loading ${dashboardGuide.name}…`, `${dashboardGuide.nameBn} লোড হচ্ছে…`)}
                        </div>
                      }
                    >
                      <div key={`dashboard-${dashboardCharacter.id}`} className="flex h-[500px] sm:h-[600px] lg:h-[480px] flex-col overflow-hidden rounded-2xl border border-stone-800"
                        style={{ background: 'radial-gradient(70% 90% at 50% 30%, #14231a 0%, #070b09 70%)' }}>
                        <div className="relative min-h-0 flex-1">
                          <div role="note" aria-label={t(lang, 'Under update, not complete yet', 'আপডেট চলছে, এখনো সম্পূর্ণ নয়')} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 border-t border-amber-500/70 bg-amber-950/90 px-3 py-1.5 text-center text-[11px] sm:text-xs font-extrabold leading-snug text-amber-100 shadow-lg">
                            ⚠ Under update — not complete yet · আপডেট চলছে — এখনো সম্পূর্ণ নয়
                          </div>
                          <Personnel3DExplorer
                            character={dashboardCharacter}
                            selectedId={dashboardHotspotId}
                            onSelect={setDashboardHotspotId}
                            gesture={dashboardGesture}
                          />
                        </div>
                        <div className="border-t border-stone-800 bg-[#060a08]/95 p-2.5 sm:p-3">
                          <div className="grid grid-cols-4 gap-1.5" role="group"
                            aria-label={t(lang, `${dashboardGuide.name} gestures`, `${dashboardGuide.nameBn} অঙ্গভঙ্গি`)}>
                            {GUIDE_ANIMATIONS.map((a) => (
                              <button key={a.name} type="button"
                                onClick={() => setDashboardGesture((g) => ({ name: a.name, nonce: (g?.nonce ?? 0) + 1 }))}
                                className="min-h-11 rounded-lg border border-stone-700 bg-stone-900/80 px-1 py-2 text-[11px] sm:text-xs font-bold text-stone-200 transition-colors hover:border-[#c5a059] hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                                {t(lang, a.label, DASHBOARD_GESTURE_LABELS_BN[a.name])}
                              </button>
                            ))}
                            <div className="flex min-h-11 items-center justify-center rounded-lg border border-emerald-900/80 bg-emerald-950/50 px-1 text-center text-[10px] font-semibold leading-tight text-emerald-200">
                              {t(lang, 'Tap markers to inspect kit', 'কিট দেখতে মার্কারে চাপ দিন')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Suspense>
                  )}
                </Gated3D>
              ) : (
                <button type="button" onClick={() => setDashboardViewer('forces')}
                  className="flex h-[240px] sm:h-[280px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-emerald-900/70 bg-black/30 px-4 text-center cursor-pointer hover:border-[#c5a059] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                  <DashboardGuideIcon className="h-10 w-10 text-[#c5a059]" aria-hidden="true" />
                  <span className="text-base font-extrabold text-stone-100">{t(lang, dashboardGuide.name, dashboardGuide.nameBn)}</span>
                  <span className="max-w-sm text-xs leading-relaxed text-stone-400">
                    {t(lang, 'Army, Navy and Air Force guides flip here. Tap a tab above, or load the selected model — Commander Tanvir stays in his own section above.', 'সেনা, নৌ ও বিমানবাহিনীর গাইড এখানে ফ্লিপ হয়। ওপরে ট্যাবে চাপ দিন, বা বেছে নেওয়া মডেল লোড করুন — কমান্ডার তানভীর ওপরে নিজের সেকশনেই থাকেন।')}
                  </span>
                  <span className="mt-1 rounded-xl bg-[#c5a059] px-4 py-2 text-xs font-extrabold text-stone-950">
                    {t(lang, 'Load three-force model', 'তিন-বাহিনীর মডেল লোড করুন')}
                  </span>
                </button>
              )}
            </div>
            <div role="note" className="rounded-xl border border-amber-700/70 bg-amber-950/50 px-3 py-2 text-[11px] sm:text-xs font-semibold leading-relaxed text-amber-200">
              {t(lang, 'Under update — not complete yet. This 3D model may not work properly or look good yet; it will be completed. Please be aware — we are keeping it visible while we improve it, not removing it. Schematic figure and salute are not official; uniform details are documented.', 'আপডেট চলছে — এখনো সম্পূর্ণ নয়। এই 3D মডেল এখনো ঠিকমতো কাজ নাও করতে পারে বা দেখতে ভালো নাও লাগতে পারে; এটি সম্পূর্ণ করা হবে। অনুগ্রহ করে সচেতন থাকুন — আমরা এটি সরিয়ে না দিয়ে দৃশ্যমান রেখে উন্নত করছি। নকশা মূর্তি ও স্যালুট অফিসিয়াল নয়; ইউনিফর্মের বিবরণ নথিভুক্ত।')}
            </div>
          </div>

          {/* Section 4 — Inspect the kit (three-force markers) */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#0c1610] to-[#070b09] border border-emerald-900/60 shadow-2xl relative overflow-hidden p-4 sm:p-5 space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[11px] font-extrabold text-[#c5a059]">04</span>
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-stone-100">{t(lang, 'Inspect the kit', 'কিট পরীক্ষা করুন')}</h3>
              <span className="hidden text-[11px] text-stone-500 sm:inline">{t(lang, 'Tap a numbered marker', 'নম্বরযুক্ত মার্কারে চাপ দিন')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t(lang, 'Kit items', 'কিটের জিনিস')}>
              {dashboardCharacter.hotspots.map((h) => (
                <button key={h.id} type="button" aria-pressed={h.id === dashboardHotspotId}
                  onClick={() => { setDashboardViewer('forces'); setDashboardHotspotId(h.id === dashboardHotspotId ? null : h.id); }}
                  className={`min-h-11 rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] ${h.id === dashboardHotspotId ? 'border-[#c5a059] bg-[#c5a059] text-stone-950' : 'border-stone-700 bg-stone-900/80 text-stone-200 hover:border-[#c5a059] hover:text-white'}`}>
                  {t(lang, h.name, h.nameBn)}
                </button>
              ))}
            </div>
            <div aria-live="polite">
              {dashboardHotspot ? (
                <>
                  <h3 className="text-sm font-extrabold text-stone-100">{t(lang, dashboardHotspot.name, dashboardHotspot.nameBn)}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-300">{dashboardHotspot.purpose}</p>
                  <p className="mt-2 text-[10px] font-mono text-stone-500">
                    {dashboardHotspot.sourceLabel} ·{' '}
                    <a href={dashboardHotspot.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] underline">
                      {t(lang, 'Source', 'উৎস')}
                    </a>
                  </p>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-stone-400">
                  {t(lang, 'Tap a numbered marker on the three-force model, or a kit chip above, to inspect documented kit here.', 'নথিভুক্ত কিট এখানে দেখতে তিন-বাহিনীর মডেলের নম্বরযুক্ত মার্কারে, বা ওপরের কিট চিপে চাপ দিন।')}
                </p>
              )}
              <p className="mt-3 rounded-xl border border-amber-700/70 bg-amber-950/50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-amber-200">
                {t(lang, 'Under update — not complete yet. Where a model or image is not proper yet, it stays visible with this notice and will be completed, instead of being shown as final or removed.', 'আপডেট চলছে — এখনো সম্পূর্ণ নয়। যেখানে মডেল বা ছবি এখনো সঠিক নয়, সেখানে চূড়ান্ত হিসেবে না দেখিয়ে বা সরিয়ে না দিয়ে এই নোটিশসহ দৃশ্যমান রাখা হয়েছে এবং সম্পূর্ণ করা হবে।')}
              </p>
            </div>
          </div>
        </div>

        {/* Section 5 — Direct field actions */}
        <div className="rounded-3xl bg-gradient-to-b from-[#0c1610] to-[#070b09] border border-emerald-900/60 shadow-2xl relative overflow-hidden p-4 sm:p-5 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[11px] font-extrabold text-[#c5a059]">05</span>
            <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-stone-100">{t(lang, 'Next steps', 'পরের ধাপ')}</h3>
            <span className="hidden text-[11px] text-stone-500 sm:inline">{t(lang, 'Jump to a tool', 'টুলে যান')}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <button
              onClick={() => setActiveView('simulator')}
              className="p-2.5 sm:p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-rose-800 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs mb-1">
                <Timer className="w-4 h-4" />
                <span>ISSB Simulator</span>
              </div>
              <div className="hidden sm:block text-[11px] text-stone-400 leading-snug">
                120s real-time officer cadet screening battery.
              </div>
            </button>
            <button
              onClick={() => setActiveView('archive')}
              className="p-2.5 sm:p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-amber-700 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-[#c5a059] font-bold text-xs mb-1">
                <Camera className="w-4 h-4" />
                <span>Museum Archive</span>
              </div>
              <div className="hidden sm:block text-[11px] text-stone-400 leading-snug">
                28 credited photos with 3D flip inspection — author and licence on every card.
              </div>
            </button>
            <button
              onClick={() => setActiveView('ranks')}
              className="p-2.5 sm:p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-emerald-700 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs mb-1">
                <Award className="w-4 h-4" />
                <span>Rank Hierarchy</span>
              </div>
              <div className="hidden sm:block text-[11px] text-stone-400 leading-snug">
                Commissioned, JCO, and NCO shoulder boards.
              </div>
            </button>
            <button
              onClick={() => setActiveView('compare')}
              className="p-2.5 sm:p-3 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-sky-700 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-sky-400 font-bold text-xs mb-1">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Compare Matrix</span>
              </div>
              <div className="hidden sm:block text-[11px] text-stone-400 leading-snug">
                Side-by-side technical evaluation.
              </div>
            </button>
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
            <h2 className="text-xl sm:text-3xl font-extrabold text-stone-100 font-display">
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

      {/* 5. Spotlight: Featured Ranks & Equipment */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Featured Ranks */}
          <div className="p-6 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
              <div>
                <h3 className="text-lg font-bold text-stone-100 font-display">Featured Rank Insignias</h3>
                <div className="text-xs text-stone-400">Commissioned hierarchy across the forces</div>
                <div className="text-[10px] text-stone-500 leading-snug">Researched Bangladesh insignia for 38 of 53 ranks, credited; 10 Air Force officers show labelled schematics; 2 unavailable, never invented</div>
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
