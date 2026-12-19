import React, { Suspense, useMemo, useRef, useState } from 'react';
import {
  Crosshair, Flashlight, Glasses, Hammer, HardHat, MoonStar, Radio,
  Rotate3d, Shield, Shirt, Target,
} from 'lucide-react';
import { useLang, t } from '../utils/i18n';
import { ItemImage } from './ItemImage';
import { PERSONNEL_CHARACTERS, personnelPhoto } from '../data/personnelData';
import {
  ALL_LOADOUT_SLOTS, LOADOUT_GEAR, LOADOUT_WEAPONS, LoadoutSlot, OPERATOR_ID,
} from '../data/operatorLoadoutData';

/**
 * Operator Loadout — hybrid preview (owner-approved 20 Dec 2026).
 * Top: cinematic operator sheet in the reference layout
 * (hero / Loadout-Gear-Operator ID panel / front+back).
 * Below: the existing procedural Three.js figure, rotatable, with
 * Front/Back/Hero camera presets and gear-slot highlighting.
 *
 * Honesty: hero = real credited catalogue photo; front/back + 3D are
 * labelled schematics (stylised, not photoreal, not official insignia);
 * slots without a separable 3D mesh/marker get an honest overlay
 * marker; no weapon model/spec is invented. See operatorLoadoutData.
 */

const Personnel3DExplorer = React.lazy(() =>
  import('./Personnel3DExplorer').then((m) => ({ default: m.Personnel3DExplorer })));

const SLOT_ICON: Record<string, React.FC<{ className?: string }>> = {
  'primary-rifle': Crosshair, sidearm: Target, helmet: HardHat,
  glasses: Glasses, 'plate-carrier': Shield, 'combat-shirt': Shirt,
  'night-vision': MoonStar, radio: Radio, torch: Flashlight, breacher: Hammer,
};

const AMBER = '#e8a33d';
const OLIVE = '#7fb069';

/** Procedural schematic figure (front or back). Plain shapes, no insignia. */
const SchematicFigure: React.FC<{ side: 'front' | 'back'; slot: LoadoutSlot | null }> = ({ side, slot }) => {
  const back = side === 'back';
  const marker = slot && slot.marker.side === side ? slot.marker : null;
  return (
    <div className="relative aspect-[10/17] w-full self-center">
      <svg viewBox="0 0 200 340" className="h-full w-full" role="img"
        aria-label={back ? 'Schematic back view' : 'Schematic front view'}>
        <defs>
          <linearGradient id={`op-bg-${side}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a201c" /><stop offset="100%" stopColor="#070a08" />
          </linearGradient>
        </defs>
        <rect width="200" height="340" fill={`url(#op-bg-${side})`} />
        <ellipse cx="100" cy="322" rx="62" ry="10" fill="#000" opacity="0.55" />
        {/* legs + boots */}
        <path d="M78 205 L72 300 L94 300 L98 225 L102 225 L106 300 L128 300 L122 205 Z" fill="#3a4d2c" />
        <rect x="66" y="298" width="32" height="14" rx="4" fill="#101210" />
        <rect x="102" y="298" width="32" height="14" rx="4" fill="#101210" />
        {/* knee pads */}
        <ellipse cx="84" cy="252" rx="11" ry="14" fill="#2e3a28" />
        <ellipse cx="116" cy="252" rx="11" ry="14" fill="#2e3a28" />
        {/* arms */}
        <path d="M58 118 Q38 170 48 222 L66 226 Q62 175 74 132 Z" fill="#42552f" />
        <path d="M142 118 Q162 170 152 222 L134 226 Q138 175 126 132 Z" fill="#42552f" />
        <circle cx="56" cy="230" r="9" fill="#171a17" />
        <circle cx="144" cy="230" r="9" fill="#171a17" />
        {/* torso / vest or backpack */}
        {back ? (
          <>
            <rect x="62" y="108" width="76" height="104" rx="14" fill="#8a6f4d" />
            <rect x="72" y="122" width="56" height="34" rx="8" fill="#775f40" />
            <rect x="72" y="166" width="56" height="34" rx="8" fill="#775f40" />
            {[132, 144, 176, 188].map((y) => (
              <line key={y} x1="72" y1={y} x2="128" y2={y} stroke="#5d4a32" strokeWidth="3" />
            ))}
            <line x1="138" y1="112" x2="150" y2="52" stroke="#222" strokeWidth="3" />
            <circle cx="150" cy="50" r="3" fill="#222" />
          </>
        ) : (
          <>
            <path d="M64 108 L136 108 L130 212 L70 212 Z" fill="#8a6f4d" />
            {[122, 140, 158].map((y) => (
              <line key={y} x1="68" y1={y} x2="132" y2={y} stroke="#6d573c" strokeWidth="4" />
            ))}
            <rect x="72" y="176" width="24" height="28" rx="4" fill="#775f40" />
            <rect x="104" y="176" width="24" height="28" rx="4" fill="#775f40" />
            {/* rifle diagonal (schematic silhouette) */}
            <g transform="rotate(38 100 180)">
              <rect x="92" y="92" width="13" height="150" rx="5" fill="#14161a" />
              <rect x="95" y="70" width="7" height="30" fill="#14161a" />
              <rect x="86" y="150" width="25" height="12" rx="3" fill="#1d2026" />
              <path d="M96 196 L112 196 L106 226 L94 222 Z" fill="#1d2026" />
            </g>
          </>
        )}
        {/* belt + holster */}
        <rect x="68" y="208" width="64" height="10" fill="#22261f" />
        {!back && <rect x="132" y="214" width="16" height="30" rx="4" fill="#2a2f26" />}
        {/* head, face cover, glasses, helmet */}
        <circle cx="100" cy="76" r="24" fill={back ? '#8a6f4d' : '#b07a52'} />
        {!back && <path d="M80 82 Q100 104 120 82 L118 98 Q100 112 82 98 Z" fill="#8a6f4d" />}
        {!back && <rect x="79" y="68" width="42" height="10" rx="5" fill={AMBER} opacity="0.92" />}
        <path d="M68 72 Q70 36 100 34 Q130 36 132 72 L124 78 Q100 68 76 78 Z" fill="#3a4d2c" />
        <rect x="64" y="70" width="72" height="8" rx="4" fill="#2e4023" />
        {!back && <rect x="88" y="40" width="24" height="14" rx="4" fill="#22261f" />}
      </svg>
      {marker && (
        <span aria-hidden="true" className="personnel-hotspot absolute z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-extrabold"
          style={{ left: `${marker.x}%`, top: `${marker.y}%`, background: AMBER, color: '#161006', border: '2px solid #fff' }}>
          ◉
        </span>
      )}
      <span className="absolute left-2 top-2 rounded-md px-2 py-1 text-[9px] font-mono font-bold tracking-widest"
        style={{ background: 'rgba(4,8,6,.82)', color: '#fff', border: '1px solid rgba(255,255,255,.35)' }}>
        {back ? 'BACK' : 'FRONT'} · SCHEMATIC
      </span>
    </div>
  );
};

export const OperatorLoadout: React.FC = () => {
  const lang = useLang();
  const army = useMemo(() => PERSONNEL_CHARACTERS.find((c) => c.id === 'army-soldier')!, []);
  const photo = personnelPhoto(army);
  const [slotId, setSlotId] = useState<string>('helmet');
  const [viewSignal, setViewSignal] = useState<{ rotY: number; dist?: number; nonce: number } | null>(null);
  const nonceRef = useRef(0);
  const slot = ALL_LOADOUT_SLOTS.find((s) => s.id === slotId) ?? null;

  const sendView = (view: 'front' | 'back' | 'hero') => {
    nonceRef.current += 1;
    setViewSignal({
      rotY: view === 'back' ? Math.PI : view === 'hero' ? 0.35 : 0,
      dist: view === 'hero' ? 5.2 : 7.2,
      nonce: nonceRef.current,
    });
  };

  const selectSlot = (s: LoadoutSlot) => {
    setSlotId(s.id);
    // Mapped slots focus via the explorer's own anchor; unmapped slots
    // rotate to their best side and show the honest overlay marker.
    if (!s.hotspotId) sendView(s.view);
  };

  const slotButton = (s: LoadoutSlot, wide = false) => {
    const Icon = SLOT_ICON[s.id] ?? Shield;
    const active = s.id === slotId;
    return (
      <button key={s.id} type="button" onClick={() => selectSlot(s)} aria-pressed={active}
        className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold cursor-pointer transition-colors ${wide ? 'w-full' : ''}`}
        style={{
          background: active ? AMBER : 'rgba(255,255,255,.06)',
          color: active ? '#161006' : '#f3efe6',
          border: `1px solid ${active ? AMBER : 'rgba(255,255,255,.22)'}`,
        }}>
        <Icon className="h-5 w-5 shrink-0" />
        <span className="min-w-0 flex-1 leading-tight">{t(lang, s.name, s.nameBn)}</span>
        <span aria-hidden="true" title={s.evidence}
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: s.evidence === 'documented' ? OLIVE : 'rgba(255,255,255,.45)' }} />
      </button>
    );
  };

  const segmentTitle = (en: string, bn: string) => (
    <h3 className="text-[10px] font-mono font-extrabold tracking-[0.3em]" style={{ color: AMBER }}>
      {t(lang, en, bn)}
    </h3>
  );

  return (
    <section aria-label={t(lang, 'Operator Loadout', 'অপারেটর লোডআউট')} className="space-y-5">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-lg px-3 py-1 text-[11px] font-mono font-bold"
          style={{ background: 'rgba(232,163,61,.14)', color: AMBER, border: `1px solid ${AMBER}` }}>
          <Rotate3d className="h-3.5 w-3.5" />
          {t(lang, 'OPERATOR LOADOUT · HYBRID PREVIEW', 'অপারেটর লোডআউট · হাইব্রিড প্রিভিউ')}
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold font-display tracking-wide text-stone-100">
          {t(lang, 'BUILD THE OPERATOR', 'অপারেটর তৈরি করুন')}
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-stone-400 leading-relaxed">
          {t(lang,
            'Game-style loadout sheet, honest version: real credited photo, schematic front/back, then a real rotatable 3D figure. Tap any gear slot to inspect it.',
            'গেম-স্টাইল লোডআউট শিট, সৎ সংস্করণ: আসল কৃতিত্বপ্রাপ্ত ছবি, স্কিম্যাটিক সামনে/পেছনে, তারপর আসল ঘোরানো যায় এমন 3D মূর্তি। যেকোনো গিয়ার স্লটে চাপ দিয়ে পরীক্ষা করুন।')}
        </p>
      </div>

      {/* ---------- Top: cinematic operator sheet ---------- */}
      <div className="keep-dark overflow-hidden rounded-3xl border border-stone-800"
        style={{ background: 'linear-gradient(160deg,#141a16,#050807 70%)', color: '#f3efe6' }}>
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.85fr_1fr]">
          {/* Hero — real credited photo */}
          <div className="relative min-h-[380px] lg:min-h-[560px]">
            <ItemImage src={photo.image} alt={`${army.designation} — ${photo.name}`}
              variant="banner" eager credit={photo.imageCredit}
              className="absolute inset-0 h-full w-full" imgStyle={{ objectPosition: army.focal }} />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(3,6,5,.94), transparent 45%), linear-gradient(to right, transparent 70%, rgba(3,6,5,.6))' }} />
            <span className="absolute left-3 top-3 rounded-md px-2 py-1 text-[9px] font-mono font-bold tracking-widest"
              style={{ background: 'rgba(4,8,6,.82)', color: OLIVE, border: `1px solid ${OLIVE}` }}>
              {t(lang, 'HERO · REAL PHOTO', 'হিরো · আসল ছবি')}
            </span>
            <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: 'linear-gradient(to top, rgba(3,6,5,.95) 55%, transparent)' }}>
              <div className="text-[10px] font-mono font-bold tracking-[0.25em]" style={{ color: OLIVE }}>
                {t(lang, 'BANGLADESH ARMY', army.serviceBn)}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold font-display" style={{ color: '#fff' }}>
                {t(lang, army.designation, army.designationBn)}
              </div>
              <p className="mt-2 text-[11px] leading-snug" style={{ color: 'rgba(255,255,255,.72)' }}>
                {t(lang, 'Photo', 'ছবি')}: {photo.imageCredit}
                {photo.photoContext ? ` · ${photo.photoContext}` : ''}
              </p>
            </div>
          </div>

          {/* Centre panel: Loadout / Gear / Operator ID */}
          <div className="flex flex-col gap-5 p-5" style={{ borderLeft: '1px solid rgba(255,255,255,.1)', borderRight: '1px solid rgba(255,255,255,.1)' }}>
            <div className="space-y-2">
              {segmentTitle('LOADOUT', 'লোডআউট')}
              {LOADOUT_WEAPONS.map((s) => slotButton(s, true))}
            </div>
            <div className="space-y-2">
              {segmentTitle('GEAR', 'গিয়ার')}
              <div className="grid grid-cols-2 gap-2">
                {LOADOUT_GEAR.map((s) => slotButton(s))}
              </div>
              <p className="text-[10px] leading-snug" style={{ color: 'rgba(255,255,255,.6)' }}>
                <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 rounded-full align-middle" style={{ background: OLIVE }} />
                {t(lang, 'Documented in this site’s catalogue', 'এই সাইটের ক্যাটালগে নথিভুক্ত')}
                {' · '}
                <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 rounded-full align-middle" style={{ background: 'rgba(255,255,255,.45)' }} />
                {t(lang, 'Illustrative slot — not claimed as standard issue', 'উদাহরণমূলক স্লট — স্ট্যান্ডার্ড ইস্যু বলে দাবি নয়')}
              </p>
            </div>
            <div className="mt-auto space-y-2">
              {segmentTitle('OPERATOR ID', 'অপারেটর আইডি')}
              <div className="rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.22)' }}>
                <div className="font-mono text-lg font-extrabold tracking-[0.2em]">{OPERATOR_ID.code}</div>
                <div aria-hidden="true" className="mt-1 flex h-6 items-stretch gap-[2px]">
                  {[3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 4, 2, 1, 1, 3, 1, 2, 4, 1, 2].map((w, i) => (
                    <span key={i} style={{ width: w, background: 'rgba(243,239,230,.85)' }} />
                  ))}
                </div>
                <p className="mt-1 text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>
                  {t(lang, OPERATOR_ID.label, OPERATOR_ID.labelBn)}
                </p>
              </div>
            </div>
          </div>

          {/* Front + back schematic views */}
          <div className="grid grid-cols-2 items-center min-h-[380px] lg:min-h-[560px]" style={{ background: 'linear-gradient(180deg,#1a201c,#070a08)' }}>
            <SchematicFigure side="front" slot={slot} />
            <SchematicFigure side="back" slot={slot} />
          </div>
        </div>

        {/* Selected slot note */}
        {slot && (
          <div className="flex flex-col gap-2 p-5 sm:flex-row sm:items-start sm:gap-4"
            style={{ borderTop: '1px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.04)' }}>
            <div className="shrink-0">
              <div className="text-base font-extrabold font-display">{t(lang, slot.name, slot.nameBn)}</div>
              <span className="mt-1 inline-block rounded-md px-2 py-0.5 text-[10px] font-mono font-bold"
                style={{
                  background: slot.evidence === 'documented' ? 'rgba(127,176,105,.18)' : 'rgba(255,255,255,.1)',
                  color: slot.evidence === 'documented' ? OLIVE : 'rgba(255,255,255,.75)',
                  border: `1px solid ${slot.evidence === 'documented' ? OLIVE : 'rgba(255,255,255,.3)'}`,
                }}>
                {slot.evidence === 'documented'
                  ? t(lang, 'DOCUMENTED', 'নথিভুক্ত')
                  : t(lang, 'ILLUSTRATIVE — NOT CLAIMED AS ISSUE', 'উদাহরণমূলক — ইস্যু বলে দাবি নয়')}
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,.88)' }}>
              {t(lang, slot.note, slot.noteBn)}
            </p>
          </div>
        )}
      </div>

      {/* ---------- Below: real interactive 3D ---------- */}
      <div className="keep-dark overflow-hidden rounded-3xl border border-stone-800"
        style={{ background: '#050807', color: '#f3efe6' }}>
        <div className="flex flex-wrap items-center gap-2 p-4">
          <h3 className="mr-2 text-sm font-extrabold font-display tracking-wide">
            {t(lang, 'REAL 3D — DRAG TO ROTATE', 'আসল 3D — ঘোরাতে টানুন')}
          </h3>
          {(['front', 'back', 'hero'] as const).map((v) => (
            <button key={v} type="button" onClick={() => sendView(v)}
              className="min-h-11 rounded-xl px-4 py-2 text-xs font-extrabold tracking-wide cursor-pointer"
              style={{ background: 'rgba(255,255,255,.07)', color: '#f3efe6', border: `1px solid ${AMBER}` }}>
              {v === 'front' ? t(lang, 'FRONT', 'সামনে') : v === 'back' ? t(lang, 'BACK', 'পেছনে') : t(lang, 'HERO', 'হিরো')}
            </button>
          ))}
          <span className="text-[11px]" style={{ color: 'rgba(255,255,255,.65)' }}>
            {t(lang, 'Schematic figure in documented colours — stylised, not photoreal.',
              'নথিভুক্ত রঙে স্কিম্যাটিক মূর্তি — স্টাইলাইজড, ফটোরিয়েল নয়।')}
          </span>
        </div>
        <div className="relative h-[480px] sm:h-[560px]">
          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center text-xs" role="status" style={{ color: 'rgba(255,255,255,.8)' }}>
              {t(lang, 'Loading 3D operator…', '3D অপারেটর লোড হচ্ছে…')}
            </div>
          }>
            <Personnel3DExplorer
              character={army}
              selectedId={slot?.hotspotId ?? null}
              viewSignal={viewSignal}
              onSelect={(id) => {
                const found = ALL_LOADOUT_SLOTS.find((s) => s.hotspotId === id);
                if (found) setSlotId(found.id);
              }}
            />
          </Suspense>
          {slot && !slot.hotspotId && (
            <>
              <span aria-hidden="true" className="personnel-hotspot absolute z-20 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-sm font-extrabold pointer-events-none"
                style={{ left: `${slot.marker.x}%`, top: `${Math.min(88, slot.marker.y + 6)}%`, background: AMBER, color: '#161006', border: '2px solid #fff' }}>
                ◉
              </span>
              <span className="absolute bottom-3 left-3 z-20 max-w-[calc(100%-1.5rem)] rounded-xl px-3 py-2 text-[11px] font-bold leading-snug"
                style={{ background: 'rgba(4,8,6,.88)', color: '#fff', border: `1px solid ${AMBER}` }}>
                {t(lang, slot.name, slot.nameBn)} —{' '}
                {t(lang, 'schematic marker only (no separable 3D mesh for this slot)',
                  'শুধু স্কিম্যাটিক মার্কার (এই স্লটের আলাদা 3D মেশ নেই)')}
              </span>
            </>
          )}
        </div>
      </div>

      <p className="text-center text-[11px] text-stone-500 max-w-2xl mx-auto leading-relaxed">
        {t(lang,
          'Preview only — independent educational showcase, not an official source. The hero photograph shows real, credited personnel; front/back and 3D figures are illustrative schematics, not official insignia artwork.',
          'শুধু প্রিভিউ — স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়। হিরো ছবিতে আসল, কৃতিত্বপ্রাপ্ত সদস্য আছেন; সামনে/পেছনে ও 3D মূর্তি উদাহরণমূলক স্কিম্যাটিক, অফিসিয়াল ইনসিগনিয়া আর্টওয়ার্ক নয়।')}
      </p>
    </section>
  );
};
