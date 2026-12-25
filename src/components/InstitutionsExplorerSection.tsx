import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, MapPin, ExternalLink, ShieldCheck, Landmark, Plus, Minus, RotateCcw } from 'lucide-react';
import type { Map as MapLibreMap, Marker as MapLibreMarker } from 'maplibre-gl';
import { useLang, t } from '../utils/i18n';
import { type InstitutionRecord, type InstitutionService, type BroadRegion } from '../data/institutionsData';
import { TOP100_INSTITUTIONS, INSTITUTION_IMAGES } from '../data/institutionsTop100';

/**
 * Top 100 Bangladesh Armed Forces infrastructure map (owner design,
 * 19 Dec 2026; MapLibre upgrade 24 Dec 2026): Google Maps-like
 * vector map (MapLibre GL JS, BSD-3; OpenFreeMap keyless tiles,
 * OpenStreetMap data) with image/colour pins, click a pin for a
 * short note beside (laptop) / below (phone). No card compilation
 * on the dashboard. Pins sit at schematic broad-division positions
 * only — never precise facility locations, not a locator and not
 * live tracking. Zoom/pinch stays inside the map (cooperative
 * gestures); the rest of the website never zooms.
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

/** Schematic anchors (% of map) — broad division position only.
 *  lx/ly = division-name label position, offset from the pin cluster
 *  anchor so neighbouring labels (Dhaka / Mymensingh) never collide. */
const REGIONS: { id: BroadRegion; en: string; bn: string; x: number; y: number; lx: number; ly: number; lng: number; lat: number; labelLng: number; labelLat: number }[] = [
  { id: 'rangpur', en: 'Rangpur', bn: 'রংপুর', x: 23, y: 13, lx: 23, ly: 7.5, lng: 89.25, lat: 25.75, labelLng: 88.62, labelLat: 25.98 },
  { id: 'rajshahi', en: 'Rajshahi', bn: 'রাজশাহী', x: 22, y: 34, lx: 19, ly: 27.5, lng: 88.6, lat: 24.37, labelLng: 88.38, labelLat: 24.88 },
  { id: 'mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ', x: 51, y: 32, lx: 43, ly: 25.5, lng: 90.4, lat: 24.75, labelLng: 89.9, labelLat: 24.98 },
  { id: 'sylhet', en: 'Sylhet', bn: 'সিলেট', x: 76, y: 34, lx: 78, ly: 27.5, lng: 91.87, lat: 24.9, labelLng: 91.32, labelLat: 25.28 },
  { id: 'dhaka', en: 'Dhaka', bn: 'ঢাকা', x: 48, y: 46, lx: 39, ly: 53.5, lng: 90.41, lat: 23.81, labelLng: 89.8, labelLat: 23.42 },
  { id: 'khulna', en: 'Khulna', bn: 'খুলনা', x: 29, y: 63, lx: 26, ly: 56.5, lng: 89.59, lat: 22.82, labelLng: 89.1, labelLat: 22.42 },
  { id: 'barishal', en: 'Barishal', bn: 'বরিশাল', x: 52, y: 72, lx: 52, ly: 77, lng: 90.36, lat: 22.7, labelLng: 90.36, labelLat: 22.22 },
  { id: 'chattogram', en: 'Chattogram', bn: 'চট্টগ্রাম', x: 77, y: 65, lx: 81, ly: 57.5, lng: 91.78, lat: 22.36, labelLng: 92.38, labelLat: 23.08 },
  { id: 'nationwide-online', en: 'Online', bn: 'অনলাইন', x: 50, y: 95, lx: 50, ly: 91, lng: 90.41, lat: 23.81, labelLng: 90.41, labelLat: 23.81 },
];

/** Short pin label for deep zoom — full name stays on tap/hover and
 *  in the detail note. Keeps pills small so they stop overlapping. */
const shortPinLabel = (name: string): string => {
  const short = name
    .replace(/^Bangladesh /, '')
    .replace(/ \(official[^)]*\)/i, '')
    .replace('Combined Military Hospital', 'CMH')
    .replace('Cantonment', 'Cantt.')
    .replace('Headquarters', 'HQ')
    .replace('University', 'Univ.');
  const cap = /[^\x00-\x7F]/.test(short) ? 18 : 26;
  if (short.length <= cap) return short;
  const cut = short.slice(0, cap);
  const atWord = cut.lastIndexOf(' ');
  return `${(atWord > cap * 0.55 ? cut.slice(0, atWord) : cut).trim()}…`;
};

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
  const [zoomLevel, setZoomLevel] = useState(5.6);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapObjRef = useRef<MapLibreMap | null>(null);
  const mapStartedRef = useRef(false);
  const markersRef = useRef(new Map<string, { marker: MapLibreMarker; el: HTMLButtonElement }>());
  const [mapInView, setMapInView] = useState(false);

  useEffect(() => {
    const el = mapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setMapInView(true); return; }
    const observer = new IntersectionObserver(
      (entries) => setMapInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '240px 0px' }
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
  const regionCounts = useMemo(() => {
    const m = new Map<string, number>();
    TOP100_INSTITUTIONS.forEach((r) => m.set(r.region, (m.get(r.region) ?? 0) + 1));
    return m;
  }, []);

  const select = (id: string, scroll = false) => {
    setSelectedId(id);
    if (scroll && typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  };
  const selectRef = useRef(select);
  selectRef.current = select;

  /** Schematic pin positions: golden-angle spread around each broad
   *  division anchor. Broad area only — never a facility location. */
  const pinCoords = useMemo(() => {
    const perRegion = new Map<string, number>();
    const coords = new Map<string, [number, number]>();
    for (const r of TOP100_INSTITUTIONS) {
      const i = perRegion.get(r.region) ?? 0;
      perRegion.set(r.region, i + 1);
      const anchor = REGIONS.find((x) => x.id === r.region) ?? REGIONS[4];
      const angle = i * 2.39996;
      const radius = i === 0 ? 0 : Math.min(0.55, 0.085 * Math.sqrt(i));
      coords.set(r.id, [anchor.lng + Math.cos(angle) * radius, anchor.lat + Math.sin(angle) * radius * 0.85]);
    }
    return coords;
  }, []);

  const pinsGeoJson = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: TOP100_INSTITUTIONS.filter((r) => r.region !== 'nationwide-online').map((r, idx) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: pinCoords.get(r.id) ?? [90.41, 23.81] },
        properties: {
          id: r.id,
          rank: idx + 1,
          service: r.service,
          hasPhoto: Boolean(INSTITUTION_IMAGES[r.id]),
          match: matchIds.has(r.id),
          shortEn: shortPinLabel(r.officialName),
          shortBn: shortPinLabel(r.nameBn),
        },
      })),
    }),
    [pinCoords, matchIds]
  );

  const divisionsGeoJson = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: REGIONS.filter((r) => r.id !== 'nationwide-online').map((r) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [r.labelLng, r.labelLat] as [number, number] },
        properties: {
          labelEn: `${r.en} · ${regionCounts.get(r.id) ?? 0}`,
          labelBn: `${r.bn} · ${regionCounts.get(r.id) ?? 0}`,
        },
      })),
    }),
    [regionCounts]
  );
  const pinsGeoJsonRef = useRef(pinsGeoJson);
  pinsGeoJsonRef.current = pinsGeoJson;
  const divisionsGeoJsonRef = useRef(divisionsGeoJson);
  divisionsGeoJsonRef.current = divisionsGeoJson;
  const langRef = useRef(lang);
  langRef.current = lang;

  const BD_BOUNDS: [[number, number], [number, number]] = [[88.0, 20.65], [92.75, 26.7]];

  // MapLibre GL JS (BSD-3) + OpenFreeMap keyless vector tiles
  // (OpenStreetMap data, attribution shown on the map). Lazy-loaded
  // only when the section nears the viewport. Cooperative gestures:
  // one finger scrolls the page, pinch/Ctrl+wheel zooms the map —
  // the rest of the website never zooms.
  useEffect(() => {
    if (!mapInView || mapStartedRef.current || !mapRef.current) return;
    mapStartedRef.current = true;
    let cancelled = false;
    (async () => {
      try {
        const [maplibregl, workerUrl] = await Promise.all([
          import('maplibre-gl'),
          import('maplibre-gl/dist/maplibre-gl-worker.mjs?url').then((m) => m.default),
          import('maplibre-gl/dist/maplibre-gl.css'),
        ]);
        if (cancelled || !mapRef.current) return;
        // Vite does not emit MapLibre v6's module worker automatically.
        maplibregl.setWorkerUrl(workerUrl);
        const map = new maplibregl.Map({
          container: mapRef.current,
          style: 'https://tiles.openfreemap.org/styles/liberty',
          bounds: BD_BOUNDS,
          fitBoundsOptions: { padding: 14 },
          maxBounds: [[86.8, 19.8], [93.9, 27.6]],
          minZoom: 5,
          maxZoom: 11,
          cooperativeGestures: true,
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
        mapObjRef.current = map;
        map.on('error', () => { if (!map.loaded()) setMapError(true); });
        map.on('zoom', () => {
          const z = Math.round(map.getZoom() * 10) / 10;
          setZoomLevel((prev) => (prev === z ? prev : z));
          const size = z < 6.5 ? 22 : z < 8 ? 28 : 34;
          markersRef.current.forEach(({ el }) => {
            el.style.width = `${size}px`;
            el.style.height = `${size}px`;
          });
        });
        map.on('load', () => {
          if (cancelled) return;
          map.addSource('divisions', { type: 'geojson', data: divisionsGeoJsonRef.current });
          map.addSource('pins', { type: 'geojson', data: pinsGeoJsonRef.current });
          map.addLayer({
            id: 'division-labels', type: 'symbol', source: 'divisions', maxzoom: 7.4,
            layout: {
              'text-field': ['get', langRef.current === 'bn' ? 'labelBn' : 'labelEn'],
              'text-font': ['Noto Sans Bold'], 'text-size': 12.5,
              'text-allow-overlap': false, 'text-ignore-placement': false,
            },
            paint: { 'text-color': '#14532d', 'text-halo-color': '#ffffff', 'text-halo-width': 1.6 },
          });
          map.addLayer({
            id: 'pins-circle', type: 'circle', source: 'pins',
            filter: ['!', ['get', 'hasPhoto']],
            paint: {
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 4, 8, 6, 11, 8],
              'circle-color': ['match', ['get', 'service'], 'army', '#059669', 'navy', '#0284c7', 'air-force', '#7c3aed', '#d97706'],
              'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1.5,
              'circle-opacity': ['case', ['get', 'match'], 0.95, 0.15],
              'circle-stroke-opacity': ['case', ['get', 'match'], 1, 0.2],
            },
          });
          map.addLayer({
            id: 'pins-selected', type: 'circle', source: 'pins',
            filter: ['==', ['get', 'id'], 'issb'],
            paint: {
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 11, 8, 15, 11, 19],
              'circle-color': 'rgba(197,160,89,0.18)',
              'circle-stroke-color': '#b8860b', 'circle-stroke-width': 3,
            },
          });
          map.addLayer({
            id: 'pins-label', type: 'symbol', source: 'pins', minzoom: 7.4,
            layout: {
              'text-field': ['get', langRef.current === 'bn' ? 'shortBn' : 'shortEn'],
              'text-font': ['Noto Sans Bold'], 'text-size': 11,
              'text-anchor': 'bottom', 'text-offset': [0, -1.15],
              'text-allow-overlap': false, 'text-ignore-placement': false,
              'text-optional': true, 'symbol-sort-key': ['get', 'rank'],
            },
            paint: {
              'text-color': '#12241a', 'text-halo-color': '#ffffff', 'text-halo-width': 1.5,
              'text-opacity': ['case', ['get', 'match'], 1, 0.15],
            },
          });
          const onPinClick = (e: { features?: { properties?: Record<string, unknown> }[] }) => {
            const id = e.features?.[0]?.properties?.id;
            if (typeof id === 'string') selectRef.current(id);
          };
          map.on('click', 'pins-circle', onPinClick);
          map.on('click', 'pins-label', onPinClick);
          for (const layer of ['pins-circle', 'pins-label']) {
            map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
            map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
          }
          // Photo pins: sharp screen-size HTML markers (never scaled
          // into blur), credited free-licence images.
          const SERVICE_HEX: Record<string, string> = { army: '#059669', navy: '#0284c7', 'air-force': '#7c3aed', joint: '#d97706' };
          for (const r of TOP100_INSTITUTIONS) {
            const img = INSTITUTION_IMAGES[r.id];
            const coord = pinCoords.get(r.id);
            if (!img || !coord || r.region === 'nationwide-online') continue;
            const el = document.createElement('button');
            el.type = 'button';
            el.setAttribute('aria-label', t(langRef.current, r.officialName, r.nameBn));
            el.title = t(langRef.current, r.officialName, r.nameBn);
            el.style.cssText = `width:22px;height:22px;border-radius:9999px;overflow:hidden;padding:0;cursor:pointer;background:${SERVICE_HEX[r.service] ?? '#78716c'};border:2px solid ${SERVICE_HEX[r.service] ?? '#78716c'};box-shadow:0 2px 8px rgba(0,0,0,0.45);transition:opacity .2s`;
            const im = document.createElement('img');
            im.src = img.src;
            im.alt = '';
            im.loading = 'lazy';
            im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
            im.onerror = () => { im.style.display = 'none'; };
            el.appendChild(im);
            el.addEventListener('click', (ev) => { ev.stopPropagation(); selectRef.current(r.id); });
            const marker = new maplibregl.Marker({ element: el }).setLngLat(coord).addTo(map);
            markersRef.current.set(r.id, { marker, el });
          }
          setMapReady(true);
        });
      } catch {
        if (!cancelled) setMapError(true);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapInView]);

  useEffect(() => () => {
    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current.clear();
    mapObjRef.current?.remove();
    mapObjRef.current = null;
  }, []);

  // Filter/search -> pin dimming (source data + photo markers)
  useEffect(() => {
    const map = mapObjRef.current;
    if (mapReady && map) {
      const src = map.getSource('pins') as { setData?: (d: unknown) => void } | undefined;
      src?.setData?.(pinsGeoJson);
    }
    markersRef.current.forEach(({ el }, id) => {
      const on = matchIds.has(id);
      el.style.opacity = on ? '1' : '0.18';
      el.style.pointerEvents = on ? 'auto' : 'none';
    });
  }, [pinsGeoJson, matchIds, mapReady]);

  // Selected pin ring + photo marker highlight
  useEffect(() => {
    const map = mapObjRef.current;
    if (mapReady && map?.getLayer('pins-selected')) {
      map.setFilter('pins-selected', ['==', ['get', 'id'], selected.id]);
    }
    markersRef.current.forEach(({ el }, id) => {
      const active = id === selected.id;
      el.style.boxShadow = active ? '0 0 0 3px #c5a059, 0 2px 10px rgba(0,0,0,0.5)' : '0 2px 8px rgba(0,0,0,0.45)';
      el.style.zIndex = active ? '5' : '';
    });
  }, [selected.id, mapReady]);

  // Language -> label fields + marker names
  useEffect(() => {
    const map = mapObjRef.current;
    if (mapReady && map) {
      if (map.getLayer('pins-label')) map.setLayoutProperty('pins-label', 'text-field', ['get', lang === 'bn' ? 'shortBn' : 'shortEn']);
      if (map.getLayer('division-labels')) map.setLayoutProperty('division-labels', 'text-field', ['get', lang === 'bn' ? 'labelBn' : 'labelEn']);
    }
    markersRef.current.forEach(({ el }, id) => {
      const r = TOP100_INSTITUTIONS.find((x) => x.id === id);
      if (r) { el.setAttribute('aria-label', t(lang, r.officialName, r.nameBn)); el.title = t(lang, r.officialName, r.nameBn); }
    });
  }, [lang, mapReady]);

  const zoomToRegion = (id: BroadRegion | 'all') => {
    setZoomRegion(id);
    const map = mapObjRef.current;
    if (!map) return;
    if (id === 'all') { map.fitBounds(BD_BOUNDS, { padding: 14, duration: 900 }); return; }
    const a = regionLabel(id);
    if (!a) return;
    map.flyTo({ center: [a.lng, a.lat], zoom: id === 'dhaka' || id === 'chattogram' ? 8.4 : 7.9, duration: 900 });
  };
  const zoomStep = (dir: 1 | -1) => {
    const map = mapObjRef.current;
    if (!map) return;
    if (dir > 0) map.zoomIn({ duration: 350 }); else map.zoomOut({ duration: 350 });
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
          {/* MapLibre vector map with image/colour pins */}
          <div className="lg:col-span-3 space-y-2">
            <div
              className="keep-dark relative w-full h-[520px] sm:h-[600px] lg:h-[640px] rounded-2xl border border-emerald-900/80 bg-[#e8f0e9] overflow-hidden"
              role="group"
              aria-label={t(lang, 'Bangladesh map, Top 100 infrastructure pins by broad region. Schematic, not precise locations, not live tracking', 'বাংলাদেশ মানচিত্র, বিস্তৃত এলাকা অনুযায়ী শীর্ষ ১০০ অবকাঠামো পিন। নকশাগত, সুনির্দিষ্ট অবস্থান নয়, লাইভ ট্র্যাকিং নয়')}
            >
              {/* Explicit size: MapLibre CSS sets position:relative on
                  its container, which would override absolute inset-0
                  and collapse the height to 0. */}
              <div ref={mapRef} className="h-full w-full" />
              {!mapReady && !mapError && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0c1610]/85 text-sm font-semibold text-emerald-100" role="status">
                  {t(lang, 'Loading map…', 'মানচিত্র লোড হচ্ছে…')}
                </div>
              )}
              {mapError && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-[#0c1610]/92 px-6 text-center" role="alert">
                  <p className="text-sm font-bold text-amber-200">
                    ⚠ {t(lang, 'Map could not load — check internet and reload.', 'মানচিত্র লোড হয়নি — ইন্টারনেট দেখে আবার লোড করুন।')}
                  </p>
                  <p className="text-xs text-stone-300">
                    {t(lang, 'Search above still works — tap a name for its short note.', 'উপরের খোঁজ এখনো কাজ করবে — নামে চাপ দিলে ছোট নোট আসবে।')}
                  </p>
                </div>
              )}
              <span className="absolute left-3 top-3 z-40 inline-flex min-h-11 items-center rounded-xl border border-stone-700 bg-black/60 px-3 text-[11px] font-bold uppercase tracking-wide text-emerald-200 backdrop-blur-sm pointer-events-none">
                {t(lang, 'Not live tracking', 'লাইভ ট্র্যাকিং নয়')}
              </span>
              <div className="absolute right-3 top-3 z-40 flex flex-col gap-1.5">
                <button type="button" aria-label={t(lang, 'Zoom in', 'বড় করুন')} onClick={() => zoomStep(1)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-900/90 text-stone-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
                <button type="button" aria-label={t(lang, 'Zoom out', 'ছোট করুন')} onClick={() => zoomStep(-1)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-900/90 text-stone-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059]">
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
              <span className="absolute bottom-14 left-3 z-40 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-semibold text-stone-100 pointer-events-none">
                {zoomLevel < 7.4
                  ? t(lang, 'Pinch or + to zoom — names appear', 'পিঞ্চ বা + দিয়ে জুম — নাম আসবে')
                  : t(lang, 'Tap a pin — full name + note', 'পিনে চাপ দিন — পুরো নাম + নোট')}
              </span>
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
                'Photo pins use credited free-licence images; colour dots are under update for a proper image. Colours: Army green, Navy blue, Air Force violet, Joint amber. Online portals are in search, not pinned.',
                'ছবির পিনে কৃতিত্বসহ ফ্রি-লাইসেন্স ছবি; রঙিন বিন্দু সঠিক ছবির জন্য আপডেট চলছে। রঙ: সেনা সবুজ, নৌ নীল, বিমান বেগুনি, যৌথ হলুদ। অনলাইন পোর্টাল খোঁজে আছে, পিনে নয়।'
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
            'Vector map: MapLibre GL JS (BSD-3) with OpenFreeMap keyless tiles, OpenStreetMap data (attribution on map). Pins are schematic broad-area positions. Under update: Top 100 priority infrastructures only on this dashboard map; the full documented dataset will be presented elsewhere. Broad locations only — no coordinates, addresses, layouts or readiness. ISSB is the official selection board; ISSB Bro is a separate independent preparation resource. Independent educational showcase, not an official source.',
            'ভেক্টর মানচিত্র: MapLibre GL JS (BSD-3), OpenFreeMap চাবিহীন টাইল, OpenStreetMap তথ্য (মানচিত্রে কৃতিত্ব)। পিন নকশাগত বিস্তৃত-এলাকা অবস্থান। আপডেট চলছে: এই ড্যাশবোর্ড মানচিত্রে শুধু শীর্ষ ১০০ অগ্রাধিকার অবকাঠামো; পূর্ণ নথিভুক্ত তথ্যভাণ্ডার অন্যত্র উপস্থাপন করা হবে। শুধু বিস্তৃত অবস্থান — কোনো স্থানাঙ্ক, ঠিকানা, বিন্যাস বা প্রস্তুতির তথ্য নয়। ISSB অফিসিয়াল নির্বাচন পর্ষদ; ISSB Bro আলাদা স্বাধীন প্রস্তুতি মাধ্যম। স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়।'
          )}
        </footer>
      </section>
    </div>
  );
};
