import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, MapPin, ExternalLink, ShieldCheck, Landmark, Pause, Play, Plus, Minus, RotateCcw } from 'lucide-react';
import { useLang, t } from '../utils/i18n';
import { type InstitutionRecord, type InstitutionService, type BroadRegion } from '../data/institutionsData';
import { TOP100_INSTITUTIONS, INSTITUTION_IMAGES } from '../data/institutionsTop100';
import { DIVISION_SHAPES, BANGLADESH_VIEWBOX } from '../data/bangladeshMap';

/**
 * Top 100 Bangladesh Armed Forces infrastructure map (owner design,
 * 19 Dec 2026): one Bangladesh map with image pins, click a pin for a
 * short note beside (laptop) / below (phone). No card compilation on
 * the dashboard. Pins cluster by broad division/area only — schematic
 * positions, never precise locations, not a facility locator and not
 * live tracking. A subtle educational radar sweep is integrated over
 * the map; it can be paused and respects reduced-motion.
 */

const SERVICES: { id: InstitutionService | 'all'; en: string; bn: string }[] = [
  { id: 'all', en: 'All', bn: 'সব' },
  { id: 'army', en: 'Army', bn: 'সেনাবাহিনী' },
  { id: 'navy', en: 'Navy', bn: 'নৌবাহিনী' },
  { id: 'air-force', en: 'Air Force', bn: 'বিমান বাহিনী' },
  { id: 'joint', en: 'Joint', bn: 'যৌথ' },
];

const CATEGORY_LABEL: Record<InstitutionRecord['category'], { en: string; bn: string }> = {
  'education-training': { en: 'Education & Training', bn: 'শিক্ষা ও প্রশিক্ষণ' },
  'issb-selection': { en: 'ISSB Selection', bn: 'ISSB নির্বাচন' },
  'medical-welfare': { en: 'Medical & Welfare', bn: 'চিকিৎসা ও কল্যাণ' },
  'museum-heritage': { en: 'Museum & Heritage', bn: 'জাদুঘর ও ঐতিহ্য' },
  recruitment: { en: 'Recruitment', bn: 'নিয়োগ' },
  'cantonment-presence': { en: 'Cantonment & Presence', bn: 'সেনানিবাস ও উপস্থিতি' },
};

/** Schematic anchors (% of map) — broad division position only. */
const REGIONS: { id: BroadRegion; en: string; bn: string; x: number; y: number }[] = [
  { id: 'rangpur', en: 'Rangpur', bn: 'রংপুর', x: 23, y: 13 },
  { id: 'rajshahi', en: 'Rajshahi', bn: 'রাজশাহী', x: 22, y: 34 },
  { id: 'mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ', x: 51, y: 32 },
  { id: 'sylhet', en: 'Sylhet', bn: 'সিলেট', x: 76, y: 34 },
  { id: 'dhaka', en: 'Dhaka', bn: 'ঢাকা', x: 48, y: 46 },
  { id: 'khulna', en: 'Khulna', bn: 'খুলনা', x: 29, y: 63 },
  { id: 'barishal', en: 'Barishal', bn: 'বরিশাল', x: 52, y: 72 },
  { id: 'chattogram', en: 'Chattogram', bn: 'চট্টগ্রাম', x: 77, y: 65 },
  { id: 'nationwide-online', en: 'Online', bn: 'অনলাইন', x: 50, y: 95 },
];

const ACCESS_LABEL: Record<InstitutionRecord['publicAccessibility'], { en: string; bn: string }> = {
  'publicly-accessible': { en: 'Publicly accessible', bn: 'জনসাধারণের জন্য উন্মুক্ত' },
  restricted: { en: 'Restricted entry', bn: 'সীমাবদ্ধ প্রবেশ' },
  'appointment-required': { en: 'By call-up / appointment', bn: 'ডাক/অ্যাপয়েন্টমেন্ট অনুযায়ী' },
  unknown: { en: 'Public access unknown', bn: 'জনপ্রবেশ অজানা' },
  'not-applicable': { en: 'Online service', bn: 'অনলাইন সেবা' },
};

const SERVICE_PIN: Record<string, string> = {
  army: 'bg-emerald-400',
  navy: 'bg-sky-400',
  'air-force': 'bg-violet-400',
  joint: 'bg-amber-300',
};
const SERVICE_RING: Record<string, string> = {
  army: 'ring-emerald-400',
  navy: 'ring-sky-400',
  'air-force': 'ring-violet-400',
  joint: 'ring-amber-300',
};

const chip = (active: boolean) =>
  `min-h-11 shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] ${
    active
      ? 'bg-[#c5a059] text-stone-950 border-[#c5a059]'
      : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-[#c5a059]/60 hover:text-white'
  }`;

export const InstitutionsExplorerSection: React.FC = () => {
  const lang = useLang();
  const [query, setQuery] = useState('');
  const [service, setService] = useState<InstitutionService | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>('issb');
  const [zoomRegion, setZoomRegion] = useState<BroadRegion | 'all'>('all');
  // Map viewport: scale + pan offset (% of map box). Zoom reveals
  // more detail (division labels -> pin names); pan by drag, pinch
  // or buttons. Broad-region schematic pins only, never precise.
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; scale: number; moved: boolean } | null>(null);
  const suppressClickUntil = useRef(0);
  const detailRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInView, setMapInView] = useState(true);
  const [sweepPaused, setSweepPaused] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const el = mapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setMapInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOP100_INSTITUTIONS.filter((r) => {
      if (service !== 'all' && r.service !== service) return false;
      if (!q) return true;
      const hay = [r.officialName, r.nameBn, ...r.alternativeNames, r.shortDescription, r.shortDescriptionBn, r.districtOrBroadArea ?? '']
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [query, service]);

  const matchIds = useMemo(() => new Set(matches.map((r) => r.id)), [matches]);
  const selected = TOP100_INSTITUTIONS.find((r) => r.id === selectedId) ?? matches[0] ?? TOP100_INSTITUTIONS[0];
  const selectedRank = TOP100_INSTITUTIONS.findIndex((r) => r.id === selected.id) + 1;
  const selectedImage = INSTITUTION_IMAGES[selected.id];
  const regionLabel = (id: BroadRegion) => REGIONS.find((x) => x.id === id);
  const serviceLabel = (id: string) => SERVICES.find((s) => s.id === id);

  const spread = 1 + (view.scale - 1) * 0.45;
  const detailLevel = view.scale >= 2.1 ? 2 : view.scale >= 1.45 ? 1 : 0;
  /** Deterministic cluster offsets around each broad-region anchor; spread widens as you zoom so clusters expand. */
  const pins = useMemo(() => {
    const perRegion = new Map<string, number>();
    return TOP100_INSTITUTIONS.map((r) => {
      const i = perRegion.get(r.region) ?? 0;
      perRegion.set(r.region, i + 1);
      const anchor = REGIONS.find((x) => x.id === r.region) ?? REGIONS[4];
      const angle = i * 2.39996; // golden angle spread
      const radius = i === 0 ? 0 : Math.min(13, 1.95 * Math.sqrt(i)) * spread;
      return {
        record: r,
        x: Math.min(95, Math.max(5, anchor.x + Math.cos(angle) * radius)),
        y: Math.min(96, Math.max(4, anchor.y + Math.sin(angle) * radius * 0.9)),
      };
    });
  }, [spread]);

  // At deep zoom, name labels appear — greedily, only where they do
  // not collide on screen, highest priority first.
  const labelIds = useMemo(() => {
    if (detailLevel < 2) return new Set<string>();
    const accepted: { x: number; y: number }[] = [];
    const ids = new Set<string>();
    for (const pin of pins) {
      if (!matchIds.has(pin.record.id)) continue;
      const sx = view.tx + pin.x * view.scale;
      const sy = view.ty + pin.y * view.scale;
      if (sx < 4 || sx > 96 || sy < 6 || sy > 96) continue;
      if (accepted.some((a) => Math.abs(a.x - sx) < 24 && Math.abs(a.y - sy) < 7)) continue;
      accepted.push({ x: sx, y: sy });
      ids.add(pin.record.id);
      if (ids.size >= 14) break;
    }
    return ids;
  }, [detailLevel, pins, matchIds, view]);

  const select = (id: string, scroll = false) => {
    setSelectedId(id);
    if (scroll && typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  };

  const clampView = (v: { scale: number; tx: number; ty: number }) => {
    const scale = Math.min(4, Math.max(1, v.scale));
    const min = -(scale - 1) * 100;
    return { scale, tx: Math.min(0, Math.max(min, v.tx)), ty: Math.min(0, Math.max(min, v.ty)) };
  };
  const zoomAt = (nextScale: number, cx = 50, cy = 50) =>
    setView((v) => {
      const scale = Math.min(4, Math.max(1, nextScale));
      // keep the point under (cx,cy)% fixed while scaling
      const px = (cx - v.tx) / v.scale;
      const py = (cy - v.ty) / v.scale;
      return clampView({ scale, tx: cx - px * scale, ty: cy - py * scale });
    });
  const zoomToRegion = (id: BroadRegion | 'all') => {
    setZoomRegion(id);
    if (id === 'all') { setView({ scale: 1, tx: 0, ty: 0 }); return; }
    const a = regionLabel(id) ?? { x: 50, y: 50 };
    const scale = 2.3;
    setView(clampView({ scale, tx: 50 - a.x * scale, ty: 50 - a.y * scale }));
  };
  const viewRef = useRef(view);
  viewRef.current = view;

  // Zoom stays INSIDE the map section only (owner, 24 Dec): native
  // non-passive listeners scoped to the map element stop the browser
  // page-zooming on pinch / Ctrl+wheel / Safari gesture events.
  // React synthetic handlers are passive in some browsers, so their
  // preventDefault() cannot stop page zoom. Nothing outside the map
  // element is affected — the rest of the website never zooms.
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const onWheelNative = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * 100;
      const cy = ((e.clientY - rect.top) / rect.height) * 100;
      zoomAt(viewRef.current.scale * (e.deltaY < 0 ? 1.15 : 0.87), cx, cy);
    };
    const onTouchMoveNative = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const onGestureNative = (e: Event) => e.preventDefault();
    el.addEventListener('wheel', onWheelNative, { passive: false });
    el.addEventListener('touchmove', onTouchMoveNative, { passive: false });
    el.addEventListener('gesturestart', onGestureNative);
    el.addEventListener('gesturechange', onGestureNative);
    el.addEventListener('gestureend', onGestureNative);
    return () => {
      el.removeEventListener('wheel', onWheelNative);
      el.removeEventListener('touchmove', onTouchMoveNative);
      el.removeEventListener('gesturestart', onGestureNative);
      el.removeEventListener('gesturechange', onGestureNative);
      el.removeEventListener('gestureend', onGestureNative);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pinScale = (detailLevel === 0 ? 0.72 : 1) / Math.sqrt(view.scale);
  const regionCounts = useMemo(() => {
    const m = new Map<string, number>();
    TOP100_INSTITUTIONS.forEach((r) => m.set(r.region, (m.get(r.region) ?? 0) + 1));
    return m;
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: view.scale, moved: true };
    } else {
      gesture.current = { dist: 0, scale: view.scale, moved: false };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (gesture.current.dist > 0) {
        const cx = (((a.x + b.x) / 2 - rect.left) / rect.width) * 100;
        const cy = (((a.y + b.y) / 2 - rect.top) / rect.height) * 100;
        zoomAt(gesture.current.scale * (dist / gesture.current.dist), cx, cy);
      }
      suppressClickUntil.current = Date.now() + 250;
      return;
    }
    const dx = ((e.clientX - prev.x) / rect.width) * 100;
    const dy = ((e.clientY - prev.y) / rect.height) * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.4 && view.scale > 1) {
      if (gesture.current) gesture.current.moved = true;
      suppressClickUntil.current = Date.now() + 250;
      setView((v) => clampView({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
    }
  };
  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) gesture.current = null;
  };

  return (
    <div className="max-w-6xl mx-auto px-4">
      <section
        id="institutions-explorer"
        aria-label={t(lang, 'Top 100 Bangladesh Armed Forces infrastructure map', 'শীর্ষ ১০০ বাংলাদেশ সশস্ত্র বাহিনীর অবকাঠামো মানচিত্র')}
        className="rounded-3xl border border-emerald-900/70 bg-gradient-to-b from-[#0c1610] to-[#070b09] shadow-2xl p-4 sm:p-6 space-y-4"
      >
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-950 border border-amber-700/70 px-3 py-1 text-[11px] font-bold text-amber-200">
              ⚠ {t(lang, 'Under update — not complete yet, will be completed', 'আপডেট চলছে — এখনো সম্পূর্ণ নয়, সম্পূর্ণ করা হবে')}
            </span>
            <span className="text-[11px] font-mono text-stone-500">
              {t(lang, 'Top 100 priority infrastructures', 'শীর্ষ ১০০ অগ্রাধিকার অবকাঠামো')}
            </span>
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold text-stone-100 leading-tight">
            {t(lang, 'Top 100 Armed Forces Infrastructure Map', 'শীর্ষ ১০০ সশস্ত্র বাহিনীর অবকাঠামো মানচিত্র')}
          </h2>
          <p className="text-sm text-stone-400 max-w-3xl leading-relaxed">
            {t(
              lang,
              'Tap a pin for a short note. Zoom in — more detail appears. Broad areas only, not precise locations.',
              'পিনে চাপ দিন ছোট নোটের জন্য। জুম করুন — আরও বিবরণ আসবে। শুধু বিস্তৃত এলাকা, সুনির্দিষ্ট অবস্থান নয়।'
            )}
          </p>
        </header>

        {/* Compact search + service filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <label className="flex flex-1 items-center gap-2 rounded-2xl border border-stone-700 bg-stone-900 px-3.5 focus-within:ring-2 focus-within:ring-[#c5a059]">
            <Search className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t(lang, 'Search Top 100 institutions', 'শীর্ষ ১০০ প্রতিষ্ঠান খুঁজুন')}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'Search, e.g. BMA, ISSB, জাদুঘর…', 'খুঁজুন, যেমন BMA, ISSB, জাদুঘর…')}
              className="min-h-11 w-full bg-transparent text-base text-stone-100 placeholder:text-stone-500 focus:outline-none"
            />
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0" role="group" aria-label={t(lang, 'Service filter', 'বাহিনী ফিল্টার')}>
            {SERVICES.map((s) => (
              <button key={s.id} type="button" aria-pressed={service === s.id} onClick={() => setService(s.id)} className={chip(service === s.id)}>
                {t(lang, s.en, s.bn)}
              </button>
            ))}
          </div>
        </div>

        {query.trim() && (
          <div className="flex flex-wrap items-center gap-1.5" role="status">
            <span className="text-xs text-stone-500">
              {matches.length} {t(lang, 'match in Top 100', 'টি মিল শীর্ষ ১০০-এ')}
            </span>
            {matches.slice(0, 8).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => select(r.id, true)}
                className="min-h-11 rounded-full border border-emerald-800 bg-emerald-950 px-3 py-1.5 text-xs font-semibold text-emerald-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
              >
                {t(lang, r.officialName, r.nameBn)}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
          {/* Bangladesh map with image pins */}
          <div className="lg:col-span-3 space-y-2">
            <div
              ref={mapRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endPointer}
              onPointerCancel={endPointer}
              className="radar-panel keep-dark relative w-full aspect-[100/138] max-h-[760px] rounded-2xl border border-emerald-900/80 bg-[#060a08] overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(52,211,153,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.06) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
              role="group"
              aria-label={t(lang, 'Bangladesh map, Top 100 infrastructure pins by broad region. Schematic, not precise locations, not live tracking', 'বাংলাদেশ মানচিত্র, বিস্তৃত এলাকা অনুযায়ী শীর্ষ ১০০ অবকাঠামো পিন। নকশাগত, সুনির্দিষ্ট অবস্থান নয়, লাইভ ট্র্যাকিং নয়')}
            >
              <div
                className="absolute inset-0 will-change-transform"
                style={{ transform: `translate(${view.tx}%, ${view.ty}%) scale(${view.scale})`, transformOrigin: '0 0' }}
              >
                {/* Subtle educational sweep over the map */}
                <div
                  aria-hidden="true"
                  className="gobd-map-sweep pointer-events-none absolute left-1/2 top-[47%] z-[5] aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(52,211,153,0.20) 0deg, rgba(52,211,153,0.05) 42deg, transparent 70deg, transparent 360deg)',
                    animationPlayState: sweepPaused || !mapInView ? 'paused' : 'running',
                  }}
                />
                {/* Full Bangladesh shape with division boundaries
                    (geoBoundaries ADM1, CC0; generalised outline) */}
                <svg viewBox={BANGLADESH_VIEWBOX} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-[6] w-full h-full" aria-hidden="true">
                  {DIVISION_SHAPES.map((d) => (
                    <path
                      key={d.id}
                      d={d.path}
                      fill={zoomRegion === d.id ? 'rgba(52,211,153,0.34)' : 'rgba(22,84,54,0.50)'}
                      stroke="rgba(110,231,183,0.65)"
                      strokeWidth={0.55 / view.scale}
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
                {REGIONS.map((r) => (
                  <span
                    key={r.id}
                    aria-hidden="true"
                    className="absolute z-[25] font-bold uppercase tracking-wide text-emerald-100/90 pointer-events-none whitespace-nowrap rounded-full px-1.5 py-0.5 [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]"
                    style={{ left: `${r.x}%`, top: `${r.y}%`, fontSize: `${(detailLevel === 0 ? 10 : 12) * pinScale}px`, transform: 'translate(-50%,-330%)' }}
                  >
                    {t(lang, r.en, r.bn)}{detailLevel === 0 && r.id !== 'nationwide-online' ? ` · ${regionCounts.get(r.id) ?? 0}` : ''}
                  </span>
                ))}
                {pins.map(({ record: r, x, y }) => {
                  const active = r.id === selected.id;
                  const dim = !matchIds.has(r.id);
                  const img = INSTITUTION_IMAGES[r.id];
                  return (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${t(lang, r.officialName, r.nameBn)} — ${regionLabel(r.region) ? t(lang, regionLabel(r.region)!.en, regionLabel(r.region)!.bn) : r.region}`}
                      title={t(lang, r.officialName, r.nameBn)}
                      onClick={() => { if (Date.now() < suppressClickUntil.current) return; select(r.id); }}
                      className={`absolute w-8 h-8 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] rounded-full transition-opacity ${dim ? 'opacity-20 pointer-events-none' : 'opacity-100'}`}
                      style={{ left: `${x}%`, top: `${y}%`, zIndex: active ? 30 : img ? 15 : 10, transform: `translate(-50%,-100%) scale(${pinScale})`, transformOrigin: '50% 100%' }}
                    >
                      {(active || labelIds.has(r.id)) && (
                        <span className={`pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[130%] max-w-[150px] truncate whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-lg ${active ? 'bg-[#c5a059] text-stone-950' : 'bg-black/70 text-emerald-50'}`}>
                          {t(lang, r.officialName, r.nameBn)}
                        </span>
                      )}
                      {img ? (
                        <span
                          className={`relative mx-auto block h-6 w-6 overflow-hidden rounded-full ring-2 ${SERVICE_PIN[r.service] ?? 'bg-stone-300'} ${active ? 'ring-[#c5a059] scale-125' : SERVICE_RING[r.service] ?? 'ring-stone-300'} shadow-[0_2px_8px_rgba(0,0,0,0.7)] transition-transform`}
                        >
                          <img src={img.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className={`mx-auto mt-2 block rounded-full border border-stone-950/70 ${active ? 'h-4 w-4 bg-[#c5a059] shadow-[0_0_0_6px_rgba(197,160,89,0.35)]' : `h-3 w-3 ${SERVICE_PIN[r.service] ?? 'bg-stone-300'}`}`}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`mx-auto block h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent ${active ? 'border-t-[#c5a059]' : img ? 'border-t-stone-100/90' : 'border-t-stone-400/70'}`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Map controls */}
              <div className="absolute right-3 top-3 z-40 flex flex-col gap-1.5">
                <button type="button" aria-label={t(lang, 'Zoom in', 'বড় করুন')} onClick={() => zoomAt(view.scale * 1.45)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-900/90 text-stone-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
                <button type="button" aria-label={t(lang, 'Zoom out', 'ছোট করুন')} onClick={() => zoomAt(view.scale / 1.45)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-900/90 text-stone-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t(lang, 'Reset map view', 'মানচিত্র রিসেট')}
                  onClick={() => zoomToRegion('all')}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-900/90 text-stone-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <span aria-hidden="true" className="absolute bottom-3 right-3 z-40 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-bold text-emerald-100">
                {Math.round(view.scale * 100)}%
              </span>
              {view.scale === 1 && (
                <span className="absolute bottom-3 left-3 z-40 rounded-lg bg-black/55 px-2 py-1 text-[11px] font-semibold text-stone-200">
                  {t(lang, 'Pinch or + to zoom', 'পিঞ্চ বা + দিয়ে জুম')}
                </span>
              )}
              <button
                type="button"
                aria-pressed={sweepPaused}
                onClick={() => setSweepPaused((v) => !v)}
                className="absolute left-3 top-3 z-40 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-700 bg-black/60 px-3 text-[11px] font-bold uppercase tracking-wide text-emerald-200 backdrop-blur-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
              >
                {sweepPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
                {t(lang, 'Not live tracking', 'লাইভ ট্র্যাকিং নয়')}
              </button>
            </div>

            {/* Region zoom row */}
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={t(lang, 'Zoom to broad region', 'বিস্তৃত এলাকায় জুম')}>
              <button type="button" aria-pressed={zoomRegion === 'all'} onClick={() => zoomToRegion('all')} className={chip(zoomRegion === 'all')}>
                {t(lang, 'Whole Bangladesh', 'সমগ্র বাংলাদেশ')}
              </button>
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={zoomRegion === r.id}
                  onClick={() => zoomToRegion(zoomRegion === r.id ? 'all' : r.id)}
                  className={chip(zoomRegion === r.id)}
                >
                  <MapPin className="inline w-3 h-3 mr-1 -mt-0.5" aria-hidden="true" />
                  {t(lang, r.en, r.bn)}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">
              {t(
                lang,
                'Photo pins use credited free-licence images; colour dots are under update for a proper image. Colours: Army green, Navy blue, Air Force violet, Joint amber.',
                'ছবির পিনে কৃতিত্বসহ ফ্রি-লাইসেন্স ছবি; রঙিন বিন্দু সঠিক ছবির জন্য আপডেট চলছে। রঙ: সেনা সবুজ, নৌ নীল, বিমান বেগুনি, যৌথ হলুদ।'
              )}
            </p>
          </div>

          {/* Short note beside (laptop) / below (phone) */}
          <div ref={detailRef} className="lg:col-span-2 overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/60 scroll-mt-24" aria-live="polite">
            {selectedImage ? (
              <figure className="relative flex min-h-44 items-center justify-center bg-stone-950/70 sm:min-h-52"><span aria-hidden="true" className="absolute px-6 text-center text-xs text-stone-500">{selectedImage.alt}</span>
                <img key={selected.id} src={selectedImage.src} alt={selectedImage.alt} loading="lazy" decoding="async" className="h-44 w-full object-cover sm:h-52" onError={(e) => { e.currentTarget.style.opacity = '0'; }} />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-2 pt-8 text-[11px] text-stone-200">
                  {selectedImage.credit}
                </figcaption>
              </figure>
            ) : (
              <div className="flex h-32 flex-col items-center justify-center gap-2 bg-stone-950/70 px-4 text-center">
                <Landmark className="w-8 h-8 text-[#c5a059]" aria-hidden="true" />
                <p className="text-[11px] font-bold text-amber-200">
                  ⚠ {t(lang, 'Under update — proper image not added yet, will be completed', 'আপডেট চলছে — সঠিক ছবি এখনো যোগ হয়নি, সম্পূর্ণ করা হবে')}
                </p>
              </div>
            )}
            <div className="space-y-3 p-4 sm:p-5">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#c5a059]">
                  #{selectedRank} · {t(lang, 'Top 100 priority', 'শীর্ষ ১০০ অগ্রাধিকার')}
                </p>
                <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-stone-100 leading-snug">
                  {t(lang, selected.officialName, selected.nameBn)}
                </h3>
                <p className="text-xs text-stone-500">{lang === 'bn' ? selected.officialName : selected.nameBn}</p>
              </div>
              <p className="text-sm text-stone-300 leading-relaxed">{t(lang, selected.shortDescription, selected.shortDescriptionBn)}</p>
              <ul className="space-y-1.5 text-xs text-stone-400 leading-relaxed">
                <li>
                  <strong className="text-stone-200">{t(lang, 'Service', 'বাহিনী')}:</strong>{' '}
                  {serviceLabel(selected.service) ? t(lang, serviceLabel(selected.service)!.en, serviceLabel(selected.service)!.bn) : selected.service}
                  {' · '}
                  {t(lang, CATEGORY_LABEL[selected.category].en, CATEGORY_LABEL[selected.category].bn)}
                </li>
                <li>
                  <strong className="text-stone-200">{t(lang, 'Broad location', 'বিস্তৃত অবস্থান')}:</strong>{' '}
                  {regionLabel(selected.region) ? t(lang, regionLabel(selected.region)!.en, regionLabel(selected.region)!.bn) : selected.region}
                  {selected.districtOrBroadArea ? ` · ${selected.districtOrBroadArea}` : ''}
                </li>
                <li>
                  <strong className="text-stone-200">{t(lang, 'Public access', 'জনপ্রবেশ')}:</strong>{' '}
                  {t(lang, ACCESS_LABEL[selected.publicAccessibility].en, ACCESS_LABEL[selected.publicAccessibility].bn)}
                </li>
                {selected.historicalContext && (
                  <li>
                    <strong className="text-stone-200">{t(lang, 'History', 'ইতিহাস')}:</strong> {selected.historicalContext}
                  </li>
                )}
              </ul>
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {selected.verificationStatus === 'verified'
                  ? t(lang, 'Verified from official source', 'অফিসিয়াল উৎস থেকে যাচাই করা')
                  : t(lang, 'Partially verified — details being confirmed', 'আংশিক যাচাই করা — বিবরণ নিশ্চিত করা হচ্ছে')}
                {' · '}{selected.lastVerifiedAt}
              </p>
              <div className="flex flex-wrap gap-2">
                {selected.officialWebsite && (
                  <a
                    href={selected.officialWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 px-3.5 rounded-xl bg-[#c5a059] text-stone-950 text-xs font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {t(lang, 'Official website', 'অফিসিয়াল ওয়েবসাইট')}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="sr-only">({t(lang, 'opens in new tab', 'নতুন ট্যাবে খুলবে')})</span>
                  </a>
                )}
                {selected.sourceReferences.slice(0, 1).map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 px-3.5 rounded-xl bg-stone-900 border border-stone-700 text-xs font-bold text-[#c5a059] underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]"
                  >
                    {t(lang, 'Source', 'উৎস')}: {s.title}
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    <span className="sr-only">({t(lang, 'opens in new tab', 'নতুন ট্যাবে খুলবে')})</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="text-xs text-stone-500 leading-relaxed">
          {t(
            lang,
            'Map shape: geoBoundaries Bangladesh divisions (CC0), generalised outline. Under update: Top 100 priority infrastructures only on this dashboard map; the full documented dataset will be presented elsewhere. Broad locations only — no coordinates, addresses, layouts or readiness. ISSB is the official selection board; ISSB Bro is a separate independent preparation resource. Independent educational showcase, not an official source.',
            'মানচিত্রের আকৃতি: geoBoundaries বাংলাদেশ বিভাগ (CC0), সাধারণীকৃত রূপরেখা। আপডেট চলছে: এই ড্যাশবোর্ড মানচিত্রে শুধু শীর্ষ ১০০ অগ্রাধিকার অবকাঠামো; পূর্ণ নথিভুক্ত তথ্যভাণ্ডার অন্যত্র উপস্থাপন করা হবে। শুধু বিস্তৃত অবস্থান — কোনো স্থানাঙ্ক, ঠিকানা, বিন্যাস বা প্রস্তুতির তথ্য নয়। ISSB অফিসিয়াল নির্বাচন পর্ষদ; ISSB Bro আলাদা স্বাধীন প্রস্তুতি মাধ্যম। স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়।'
          )}
        </footer>
      </section>
    </div>
  );
};
