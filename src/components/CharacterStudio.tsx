import React, { Suspense, useRef, useState } from 'react';
import { Anchor, Maximize, Plane, RotateCcw, Shield, ZoomIn, ZoomOut } from 'lucide-react';
import { PERSONNEL_CHARACTERS } from '../data/personnelData';
import { GUIDE_ANIMATIONS, type GuideAnimation } from './guideAnimations';
import { useLang, t } from '../utils/i18n';

/**
 * Character Studio — unified three-character experience.
 *
 * Commander Tanvir (Army) reuses the existing ArmyGuideCommander3D with
 * its full controls; Naval Officer / Air Force Pilot reuse the
 * Personnel3DExplorer figures, now gesture-capable via the shared
 * animation state machine. One character is mounted at a time (lazy
 * chunks, disposed on switch). All three are fictional educational
 * representations — no official uniform/insignia detail is invented.
 * The floating guide panel remains the assistant; this is a destination.
 */
const ArmyGuideCommander3D = React.lazy(() =>
  import('./ArmyGuideCommander3D').then((m) => ({ default: m.ArmyGuideCommander3D })));
const Personnel3DExplorer = React.lazy(() =>
  import('./Personnel3DExplorer').then((m) => ({ default: m.Personnel3DExplorer })));

const STUDIO_CHARACTERS = [
  { id: 'army-soldier', name: 'Commander Tanvir', nameBn: 'কমান্ডার তানভীর', Icon: Shield },
  { id: 'navy-sailor', name: 'Naval Officer', nameBn: 'নৌ কর্মকর্তা', Icon: Anchor },
  { id: 'air-force-pilot', name: 'Air Force Pilot', nameBn: 'বিমানবাহিনীর পাইলট', Icon: Plane },
] as const;

export const CharacterStudio: React.FC = () => {
  const lang = useLang();
  const [characterId, setCharacterId] = useState<(typeof STUDIO_CHARACTERS)[number]['id']>('army-soldier');
  const [gesture, setGesture] = useState<{ name: GuideAnimation; nonce: number } | null>(null);
  const [zoomSignal, setZoomSignal] = useState<{ step: number; nonce: number } | null>(null);
  const [hotspotId, setHotspotId] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const character = PERSONNEL_CHARACTERS.find((c) => c.id === characterId) ?? PERSONNEL_CHARACTERS[0];
  const studio = STUDIO_CHARACTERS.find((c) => c.id === characterId) ?? STUDIO_CHARACTERS[0];
  const hotspot = character.hotspots.find((h) => h.id === hotspotId) ?? null;
  const isCommander = characterId === 'army-soldier';

  const selectCharacter = (id: typeof characterId) => {
    setCharacterId(id);
    setHotspotId(null);
    setGesture(null);
  };
  const fireGesture = (name: GuideAnimation) =>
    setGesture((g) => ({ name, nonce: (g?.nonce ?? 0) + 1 }));
  const toggleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void el.requestFullscreen?.().catch(() => undefined);
  };
  const resetAll = () => {
    setHotspotId(null);
    fireGesture('idle');
    setResetNonce((n) => n + 1);
  };

  const btn =
    'min-h-11 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer border border-stone-700 bg-stone-900/70 text-stone-200 hover:border-[#c5a059] transition-colors';

  return (
    <section aria-label={t(lang, 'Character Studio', 'ক্যারেক্টার স্টুডিও')} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono font-bold tracking-[0.25em] text-[#c5a059]">
            {t(lang, 'CHARACTER STUDIO · FICTIONAL EDUCATIONAL FIGURES', 'ক্যারেক্টার স্টুডিও · কাল্পনিক শিক্ষামূলক চরিত্র')}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-stone-100 mt-1">
            {t(lang, studio.name, studio.nameBn)}
            <span className="text-stone-400 text-base sm:text-lg"> · {t(lang, character.service, character.serviceBn)}</span>
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
            {t(lang,
              'Procedural 3D figures for learning — drag to rotate, pinch or scroll to zoom, tap markers to inspect documented kit. Not real people, not official insignia.',
              'শেখার জন্য প্রসিডিউরাল 3D চরিত্র — ঘোরাতে টানুন, জুম করতে পিঞ্চ/স্ক্রল করুন, নথিভুক্ত কিট দেখতে মার্কারে চাপ দিন। আসল মানুষ নয়, অফিসিয়াল ব্যাজ নয়।')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, 'Choose character', 'চরিত্র বেছে নিন')}>
          {STUDIO_CHARACTERS.map(({ id, name, nameBn, Icon }) => (
            <button key={id} onClick={() => selectCharacter(id)} aria-pressed={id === characterId}
              className={btn}
              style={id === characterId ? { background: '#c5a059', color: '#161006', borderColor: '#c5a059' } : undefined}>
              <span className="inline-flex items-center gap-1.5"><Icon className="w-4 h-4" />{t(lang, name, nameBn)}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={stageRef} className="relative rounded-3xl overflow-hidden border border-stone-800"
        style={{ background: 'radial-gradient(70% 90% at 50% 30%, #14231a 0%, #070b09 70%)' }}>
        <div className="relative h-[520px] sm:h-[600px]">
          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center text-xs text-stone-300" role="status">
              {t(lang, 'Loading 3D character…', '3D চরিত্র লোড হচ্ছে…')}
            </div>
          }>
            {isCommander ? (
              <div key={`cmd-${resetNonce}`} className="absolute inset-0 p-2 sm:p-4">
                <ArmyGuideCommander3D heightClass="h-full" />
              </div>
            ) : (
              <Personnel3DExplorer
                key={`${character.id}-${resetNonce}`}
                character={character}
                selectedId={hotspotId}
                onSelect={setHotspotId}
                gesture={gesture}
                zoomSignal={zoomSignal}
              />
            )}
          </Suspense>
        </div>

        {!isCommander && (
          <div className="relative border-t border-stone-800 bg-[#060a08]/95 p-3 space-y-2">
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5" role="group"
              aria-label={t(lang, 'Character gestures', 'চরিত্রের অঙ্গভঙ্গি')}>
              {GUIDE_ANIMATIONS.map((a) => (
                <button key={a.name} onClick={() => fireGesture(a.name)} className={btn}>
                  {a.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={btn} onClick={() => setZoomSignal((z) => ({ step: 1, nonce: (z?.nonce ?? 0) + 1 }))}
                aria-label={t(lang, 'Zoom in', 'জুম ইন')}><ZoomIn className="w-4 h-4 inline" /></button>
              <button className={btn} onClick={() => setZoomSignal((z) => ({ step: -1, nonce: (z?.nonce ?? 0) + 1 }))}
                aria-label={t(lang, 'Zoom out', 'জুম আউট')}><ZoomOut className="w-4 h-4 inline" /></button>
              <button className={btn} onClick={toggleFullscreen}>
                <Maximize className="w-4 h-4 inline mr-1" />{t(lang, 'Fullscreen', 'ফুলস্ক্রিন')}
              </button>
              <button className={btn} onClick={resetAll}>
                <RotateCcw className="w-4 h-4 inline mr-1" />{t(lang, 'Reset camera & posture', 'ক্যামেরা ও ভঙ্গি রিসেট')}
              </button>
            </div>
          </div>
        )}
        {isCommander && (
          <div className="relative border-t border-stone-800 bg-[#060a08]/95 p-3 flex flex-wrap gap-2">
            <button className={btn} onClick={toggleFullscreen}>
              <Maximize className="w-4 h-4 inline mr-1" />{t(lang, 'Fullscreen', 'ফুলস্ক্রিন')}
            </button>
            <button className={btn} onClick={resetAll}>
              <RotateCcw className="w-4 h-4 inline mr-1" />{t(lang, 'Reset camera & posture', 'ক্যামেরা ও ভঙ্গি রিসেট')}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-stone-800 bg-stone-950/60 p-4">
          <h3 className="text-sm font-extrabold text-stone-100">{t(lang, character.designation, character.designationBn)}</h3>
          <p className="text-xs text-stone-400 mt-1 leading-relaxed">{t(lang, character.tagline, character.taglineBn)}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {character.hotspots.map((h) => (
              <button key={h.id} onClick={() => setHotspotId(h.id === hotspotId ? null : h.id)}
                aria-pressed={h.id === hotspotId} className={btn}
                style={h.id === hotspotId ? { background: '#c5a059', color: '#161006', borderColor: '#c5a059' } : undefined}>
                {t(lang, h.name, h.nameBn)}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-800 bg-stone-950/60 p-4" aria-live="polite">
          {hotspot ? (
            <>
              <h3 className="text-sm font-extrabold text-stone-100">{t(lang, hotspot.name, hotspot.nameBn)}</h3>
              <p className="text-xs text-stone-300 mt-1 leading-relaxed">{hotspot.purpose}</p>
              <p className="text-xs text-stone-400 mt-2 leading-relaxed">{hotspot.description}</p>
              <p className="text-[10px] font-mono text-stone-500 mt-2">
                {hotspot.sourceLabel} ·{' '}
                <a href={hotspot.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] underline">
                  {t(lang, 'Source', 'উৎস')}
                </a>
              </p>
            </>
          ) : (
            <p className="text-xs text-stone-400 leading-relaxed">
              {t(lang,
                'Uniform inspection: choose a kit item to read what it is for, what open sources document, and what is honestly not documented.',
                'ইউনিফর্ম পরীক্ষা: একটি কিট বেছে নিন — কী কাজে লাগে, খোলা উৎসে কী নথিভুক্ত, আর কী সৎভাবে নথিভুক্ত নয়।')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
