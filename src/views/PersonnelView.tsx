import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor, ArrowLeft, ChevronRight, ExternalLink, Info, Plane, Play,
  RotateCcw, Shield, SkipForward, Sparkles, X,
} from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext';
import { useLang, t } from '../utils/i18n';
import {
  PERSONNEL_CHARACTERS, PersonnelCharacter, PersonnelHotspot, personnelPhoto,
} from '../data/personnelData';

/**
 * Cinematic Personnel Experience V1.
 * Selection screen -> game-style dialogue screen (character left, panel
 * right, Continue / Replay / Skip) -> 2D equipment hotspots on the real,
 * credited photograph. The existing 3D module is untouched: the
 * "3D CHARACTER INSPECTION" button opens the dashboard's existing
 * Commander Tanvir section. Architecture is ready for a future GLB
 * character via personnelData.model3d — V1 generates no new 3D assets.
 */

const Personnel3DExplorer = React.lazy(() =>
  import('../components/Personnel3DExplorer').then((m) => ({ default: m.Personnel3DExplorer })));
const CharacterStudio = React.lazy(() =>
  import('../components/CharacterStudio').then((m) => ({ default: m.CharacterStudio })));
const OperatorLoadout = React.lazy(() =>
  import('../components/OperatorLoadout').then((m) => ({ default: m.OperatorLoadout })));

const SERVICE_ICON = { 'Bangladesh Army': Shield, 'Bangladesh Navy': Anchor, 'Bangladesh Air Force': Plane } as const;

const EVIDENCE_LABEL: Record<PersonnelHotspot['evidence'], [string, string]> = {
  photo: ['Visible in this photo', 'এই ছবিতে দেখা যাচ্ছে'],
  general: ['Documented kit — not clearly shown here', 'নথিভুক্ত কিট — এখানে স্পষ্ট নয়'],
  'not-documented': ['Not publicly documented — not guessed', 'সর্বজনীনভাবে নথিভুক্ত নয় — অনুমান করা হয়নি'],
};

export const PersonnelView: React.FC = () => {
  const { setActiveView, navigateToForce } = useShowcase();
  const lang = useLang();
  const [characterId, setCharacterId] = useState<PersonnelCharacter['id'] | null>(null);
  const [step, setStep] = useState(0);
  const [hotspotId, setHotspotId] = useState<string | null>(null);
  const [mode, setMode] = useState<'photo' | '3d'>('photo');
  const [showStudio, setShowStudio] = useState(false);
  // Deep link: #/personnel/operator-loadout opens the hybrid preview.
  const [showLoadout, setShowLoadout] = useState(
    () => typeof window !== 'undefined' && window.location.hash.includes('operator-loadout'));

  const character = useMemo(
    () => PERSONNEL_CHARACTERS.find((c) => c.id === characterId) ?? null,
    [characterId],
  );
  const hotspot = character?.hotspots.find((h) => h.id === hotspotId) ?? null;
  const lastStep = character ? character.dialogue.length - 1 : 0;

  const panelRef = useRef<HTMLDivElement>(null);
  // On stacked (mobile) layout the inspection panel sits below the
  // character, so bring the result into view after a marker/chip tap.
  const selectHotspot = (id: string | null) => {
    setHotspotId(id);
    if (id && typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  };

  const openCharacter = (id: PersonnelCharacter['id'], openMode: 'photo' | '3d' = 'photo') => {
    setCharacterId(id); setStep(0); setHotspotId(null); setMode(openMode);
  };
  const backToSelection = () => { setCharacterId(null); setStep(0); setHotspotId(null); setMode('photo'); };

  /** Open the EXISTING 3D experience (dashboard section) — never rebuilt here. */
  const open3D = useCallback(() => {
    setActiveView('dashboard');
    setTimeout(() => {
      document.getElementById('army-guide-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 160);
  }, [setActiveView]);

  // Keyboard: arrows move the dialogue, Escape closes the hotspot panel.
  useEffect(() => {
    if (!character) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHotspotId(null);
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, lastStep));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [character, lastStep]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <style>{`
        @keyframes personnel-kenburns { from { transform: scale(1.02) translateY(0); } to { transform: scale(1.12) translateY(-1.5%); } }
        @keyframes personnel-pulse { 0% { box-shadow: 0 0 0 0 rgba(197,160,89,.55); } 70% { box-shadow: 0 0 0 14px rgba(197,160,89,0); } 100% { box-shadow: 0 0 0 0 rgba(197,160,89,0); } }
        @keyframes personnel-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .personnel-kenburns { animation: personnel-kenburns 18s ease-in-out infinite alternate; }
        .personnel-hotspot { animation: personnel-pulse 2.2s ease-out infinite; }
        .personnel-rise { animation: personnel-rise .45s ease both; }
        @media (prefers-reduced-motion: reduce) {
          .personnel-kenburns, .personnel-hotspot, .personnel-rise { animation: none; }
        }
      `}</style>

      {showLoadout ? (
        <div className="personnel-rise">
          <button
            onClick={() => setShowLoadout(false)}
            className="mb-4 flex min-h-11 items-center gap-2 text-xs font-semibold text-stone-300 hover:text-[#c5a059] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t(lang, 'All personnel', 'সব সদস্য')}
          </button>
          <Suspense fallback={
            <div className="py-16 text-center text-xs text-stone-400" role="status">
              {t(lang, 'Loading Operator Loadout…', 'অপারেটর লোডআউট লোড হচ্ছে…')}
            </div>
          }>
            <OperatorLoadout />
          </Suspense>
        </div>
      ) : showStudio ? (
        <div className="personnel-rise">
          <button
            onClick={() => setShowStudio(false)}
            className="mb-4 flex min-h-11 items-center gap-2 text-xs font-semibold text-stone-300 hover:text-[#c5a059] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t(lang, 'All personnel', 'সব সদস্য')}
          </button>
          <Suspense fallback={
            <div className="py-16 text-center text-xs text-stone-400" role="status">
              {t(lang, 'Loading Character Studio…', 'ক্যারেক্টার স্টুডিও লোড হচ্ছে…')}
            </div>
          }>
            <CharacterStudio />
          </Suspense>
        </div>
      ) : !character ? (
        <>
          {/* ---------- Character selection ---------- */}
          <div className="text-center max-w-3xl mx-auto space-y-3 personnel-rise">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-950 border border-emerald-800 text-[11px] font-mono text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a059]" />
              {t(lang, 'CINEMATIC PERSONNEL EXPERIENCE · V1', 'সিনেমাটিক পার্সোনেল অভিজ্ঞতা · V1')}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-stone-100 font-display tracking-wide">
              {t(lang, 'CHOOSE YOUR', 'আপনার')} <span className="text-[#c5a059]">{t(lang, 'PERSONNEL', 'সদস্য বেছে নিন')}</span>
            </h1>
            <p className="text-sm text-stone-400 leading-relaxed">
              {t(lang,
                'Three services, three stories. Pick a character, hear the briefing, then inspect every piece of kit on the real photograph — with sources, and honest labels where open information ends.',
                'তিন বাহিনী, তিন গল্প। একজন সদস্য বেছে নিন, ব্রিফিং শুনুন, তারপর আসল ছবির ওপর প্রতিটি কিট পরীক্ষা করুন — উৎসসহ, আর খোলা তথ্য যেখানে শেষ সেখানে সৎ লেবেলসহ।')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
            {PERSONNEL_CHARACTERS.map((c, i) => {
              const photo = personnelPhoto(c);
              const Icon = SERVICE_ICON[c.service];
              return (
                <article
                  key={c.id}
                  className="group relative rounded-3xl overflow-hidden border border-stone-800 hover:border-[#c5a059]/70 transition-all duration-300 hover:-translate-y-1 personnel-rise"
                  style={{ animationDelay: `${i * 90}ms`, background: '#070b09' }}
                >
                  <div className="relative h-[420px] overflow-hidden">
                    <img
                      src={photo.image}
                      alt={`${c.designation} — ${photo.name}`}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      className="absolute inset-0 w-full h-full object-cover personnel-kenburns"
                      style={{ objectPosition: c.focal }}
                    />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(3,6,5,.97) 8%, rgba(3,6,5,.45) 48%, rgba(3,6,5,.05) 75%)' }} />
                    <div className="absolute top-4 left-4 flex items-center gap-2 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold tracking-widest"
                      style={{ background: 'rgba(3,6,5,.72)', color: c.accent, border: `1px solid ${c.accent}` }}>
                      <Icon className="w-3.5 h-3.5" />
                      {t(lang, c.service.toUpperCase(), c.serviceBn)}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-5 space-y-2">
                      <h2 className="text-xl font-extrabold font-display tracking-wide" style={{ color: '#fff' }}>
                        {t(lang, c.designation, c.designationBn)}
                      </h2>
                      <div className="h-0.5 w-16 rounded" style={{ background: c.accent }} />
                      <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,.82)' }}>
                        {t(lang, c.tagline, c.taglineBn)}
                      </p>
                      <button
                        onClick={() => openCharacter(c.id)}
                        className="mt-2 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer transition-transform hover:scale-[1.02]"
                        style={{ background: c.accent, color: '#06110b' }}
                        aria-label={`${t(lang, 'Explore', 'দেখুন')} — ${t(lang, c.designation, c.designationBn)}`}
                      >
                        <Play className="w-4 h-4" />
                        {t(lang, 'EXPLORE', 'দেখুন')}
                      </button>
                      <p className="text-[10px] leading-snug" style={{ color: 'rgba(255,255,255,.55)' }}>
                        {t(lang, 'Photo', 'ছবি')}: {photo.imageCredit}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => openCharacter('army-soldier', '3d')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#c5a059] hover:bg-[#d4af6e] text-[#161006] font-extrabold text-sm tracking-wide cursor-pointer"
            >
              3D CHARACTER INSPECTION <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowStudio(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[#c5a059]/70 text-[#c5a059] hover:bg-[#c5a059]/10 font-extrabold text-sm tracking-wide cursor-pointer"
            >
              {t(lang, 'CHARACTER STUDIO', 'ক্যারেক্টার স্টুডিও')} <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowLoadout(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-amber-500/80 text-amber-400 hover:bg-amber-500/10 font-extrabold text-sm tracking-wide cursor-pointer"
            >
              {t(lang, 'OPERATOR LOADOUT', 'অপারেটর লোডআউট')} <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={open3D}
              className="px-6 py-3 rounded-xl border border-stone-700 text-stone-200 hover:border-[#c5a059]/70 text-sm font-semibold cursor-pointer"
            >
              {t(lang, 'Commander Tanvir 3D Guide', 'কমান্ডার তানভীর 3D গাইড')}
            </button>
            <button
              onClick={() => setActiveView('uniforms')}
              className="px-6 py-3 rounded-xl border border-stone-700 text-stone-200 hover:border-[#c5a059]/70 text-sm font-semibold cursor-pointer"
            >
              {t(lang, 'Uniform Encyclopedia', 'ইউনিফর্ম বিশ্বকোষ')}
            </button>
          </div>
          <p className="mt-5 text-center text-[11px] text-stone-500 max-w-2xl mx-auto leading-relaxed">
            {t(lang,
              'Guide personas are illustrative — the photographs show real, credited Bangladesh Armed Forces personnel, who are not the named characters. Independent educational showcase, not an official source.',
              'গাইড চরিত্রগুলো উদাহরণমূলক — ছবিতে আসল, কৃতিত্বপ্রাপ্ত বাংলাদেশ সশস্ত্র বাহিনীর সদস্যরা আছেন, তাঁরা নামকরণ করা চরিত্র নন। স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়।')}
          </p>
        </>
      ) : (
        /* ---------- Character experience ---------- */
        <div className="personnel-rise">
          <button
            onClick={backToSelection}
            className="mb-4 flex min-h-11 items-center gap-2 text-xs font-semibold text-stone-300 hover:text-[#c5a059] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t(lang, 'All personnel', 'সব সদস্য')}
          </button>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {PERSONNEL_CHARACTERS.map((c) => (
              <button key={c.id} onClick={() => openCharacter(c.id, mode)}
                aria-pressed={c.id === character.id}
                className={`min-h-11 px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide cursor-pointer border transition-colors ${c.id === character.id ? '' : 'bg-stone-900/60 text-stone-200 border-stone-700 hover:border-[#c5a059]'}`}
                style={c.id === character.id ? { background: c.accent, color: '#06110b', borderColor: c.accent } : undefined}>
                {t(lang, c.service.replace('Bangladesh ', '').toUpperCase(), c.serviceBn)}
              </button>
            ))}
            <span className="flex-1" />
            {(['photo', '3d'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m}
                className={`min-h-11 px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide cursor-pointer border transition-colors ${mode === m ? '' : 'bg-stone-900/60 text-stone-200 border-stone-700 hover:border-[#c5a059]'}`}
                style={mode === m ? { background: '#c5a059', color: '#161006', borderColor: '#c5a059' } : undefined}>
                {m === 'photo' ? t(lang, 'PHOTO DIALOGUE', 'ছবির সংলাপ') : t(lang, '3D EXPLORER 2.0', '3D এক্সপ্লোরার 2.0')}
              </button>
            ))}
          </div>

          <div className="relative rounded-3xl overflow-hidden border border-stone-800" style={{ background: '#050807' }}>
            {/* Animated environmental backdrop: the same credited photo, blurred + slow zoom */}
            <img
              src={personnelPhoto(character).image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover personnel-kenburns"
              style={{ objectPosition: character.focal, filter: 'blur(6px) brightness(.45) saturate(1.1)' }}
            />
            <div className="absolute inset-0" style={{ background: `linear-gradient(100deg, rgba(3,6,5,.25), rgba(3,6,5,.88) 78%), radial-gradient(60% 80% at 25% 40%, ${character.accentSoft}, transparent)` }} />

            <div className="relative grid grid-cols-1 lg:grid-cols-2">
              {/* LEFT: character + hotspots */}
              <div className="relative min-h-[520px] lg:min-h-[640px]">
                {mode === '3d' ? (
                  <Suspense fallback={
                    <div className="absolute inset-0 flex items-center justify-center text-xs" style={{ color: 'rgba(255,255,255,.8)' }}>
                      {t(lang, 'Loading 3D character…', '3D চরিত্র লোড হচ্ছে…')}
                    </div>
                  }>
                    <Personnel3DExplorer character={character} selectedId={hotspotId} onSelect={selectHotspot} />
                  </Suspense>
                ) : (<>
                <img
                  src={personnelPhoto(character).image}
                  alt={`${character.designation} — ${personnelPhoto(character).name}`}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ objectPosition: character.focal }}
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(3,6,5,.92), transparent 42%), linear-gradient(to right, transparent 72%, rgba(3,6,5,.55))' }} />

                {character.hotspots.map((h, i) => (
                  <button
                    key={h.id}
                    onClick={() => selectHotspot(h.id === hotspotId ? null : h.id)}
                    aria-label={`${t(lang, 'Inspect', 'পরীক্ষা করুন')}: ${t(lang, h.name, h.nameBn)}`}
                    aria-pressed={h.id === hotspotId}
                    title={t(lang, h.name, h.nameBn)}
                    className={`personnel-hotspot absolute z-10 -translate-x-1/2 -translate-y-1/2 w-11 h-11 min-h-11 min-w-11 rounded-full flex items-center justify-center text-xs font-extrabold cursor-pointer transition-transform hover:scale-110 ${h.id === hotspotId ? 'scale-125' : ''}`}
                    style={{
                      left: `${h.x}%`, top: `${h.y}%`,
                      background: h.id === hotspotId ? '#c5a059' : 'rgba(3,6,5,.78)',
                      color: h.id === hotspotId ? '#161006' : '#fff',
                      border: `2px solid ${h.id === hotspotId ? '#fff' : character.accent}`,
                      animationDelay: `${i * 180}ms`,
                    }}
                  >
                    {i + 1}
                  </button>
                ))}

                </>)}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 pointer-events-none">
                  <div className="text-[10px] font-mono font-bold tracking-[0.25em]" style={{ color: character.accent }}>
                    {t(lang, character.service.toUpperCase(), character.serviceBn)}
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold font-display tracking-wide mt-1" style={{ color: '#fff' }}>
                    {t(lang, character.designation, character.designationBn)}
                  </h1>
                  <div className="h-1 w-24 rounded mt-2" style={{ background: character.accent }} />
                  <p className="text-[11px] mt-3 max-w-md leading-relaxed" style={{ color: 'rgba(255,255,255,.72)' }}>
                    {t(lang, 'Photo', 'ছবি')}: {personnelPhoto(character).imageCredit}
                    {personnelPhoto(character).photoContext ? ` · ${personnelPhoto(character).photoContext}` : ''}
                  </p>
                </div>
              </div>

              {/* RIGHT: dialogue / hotspot panel */}
              <div ref={panelRef} className="relative scroll-mt-4 p-5 sm:p-8 flex flex-col gap-5" style={{ color: '#fff' }}>
                {hotspot ? (
                  <div className="personnel-rise space-y-4" key={hotspot.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-mono font-bold tracking-[0.25em]" style={{ color: character.accent }}>
                          {t(lang, 'EQUIPMENT INSPECTION', 'সরঞ্জাম পরীক্ষা')} · {t(lang, character.service, character.serviceBn)}
                        </div>
                        <h2 className="text-2xl font-extrabold font-display mt-1">{t(lang, hotspot.name, hotspot.nameBn)}</h2>
                      </div>
                      <button onClick={() => setHotspotId(null)} aria-label={t(lang, 'Close equipment panel', 'সরঞ্জাম প্যানেল বন্ধ করুন')}
                        className="p-2 min-h-11 min-w-11 flex items-center justify-center shrink-0 rounded-lg cursor-pointer hover:bg-white/10" style={{ border: '1px solid rgba(255,255,255,.25)' }}>
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,.18)' }}>
                      {hotspot.evidence === 'photo' ? (
                        <img src={personnelPhoto(character).image} alt={t(lang, hotspot.name, hotspot.nameBn)}
                          className="w-full h-44 object-cover" style={{ objectPosition: `${hotspot.x}% ${hotspot.y}%` }} />
                      ) : (
                        <div className="w-full h-44 flex flex-col items-center justify-center gap-2 text-center px-6" style={{ background: 'rgba(255,255,255,.06)' }}>
                          <Info className="w-6 h-6" style={{ color: character.accent }} />
                          <p className="text-xs" style={{ color: 'rgba(255,255,255,.8)' }}>
                            {t(lang,
                              'No verified photo of this item is shown — a generic image would misrepresent it as authentic.',
                              'এই জিনিসের যাচাই করা ছবি দেখানো হয়নি — সাধারণ ছবি দিলে তা আসল বলে ভুল বোঝা যেত।')}
                          </p>
                        </div>
                      )}
                    </div>

                    <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold"
                      style={{ background: character.accentSoft, color: character.accent, border: `1px solid ${character.accent}` }}>
                      {t(lang, EVIDENCE_LABEL[hotspot.evidence][0], EVIDENCE_LABEL[hotspot.evidence][1])}
                    </span>

                    <div>
                      <h3 className="text-[11px] font-mono tracking-widest" style={{ color: 'rgba(255,255,255,.6)' }}>
                        {t(lang, 'GENERAL PURPOSE', 'সাধারণ উদ্দেশ্য')}
                      </h3>
                      <p className="text-sm mt-1 leading-relaxed">{hotspot.purpose}</p>
                    </div>
                    <div>
                      <h3 className="text-[11px] font-mono tracking-widest" style={{ color: 'rgba(255,255,255,.6)' }}>
                        {t(lang, 'DESCRIPTION', 'বর্ণনা')}
                      </h3>
                      <p className="text-sm mt-1 leading-relaxed" style={{ color: 'rgba(255,255,255,.88)' }}>{hotspot.description}</p>
                    </div>
                    <a href={hotspot.sourceUrl} target="_blank" rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold hover:underline" style={{ color: character.accent }}>
                      {t(lang, 'Reference source', 'তথ্যসূত্র')}: {hotspot.sourceLabel} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <div className="personnel-rise space-y-4" key={step}>
                    <div className="text-[10px] font-mono font-bold tracking-[0.25em]" style={{ color: character.accent }}>
                      {t(lang, 'BRIEFING', 'ব্রিফিং')} · {step + 1} / {character.dialogue.length}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
                      {t(lang, character.dialogue[step].title, character.dialogue[step].titleBn)}
                    </h2>
                    <div className="h-0.5 w-20 rounded" style={{ background: '#c5a059' }} />
                    <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,.96)', color: '#14201a' }}>
                      <p className="text-sm sm:text-base leading-relaxed">
                        {t(lang, character.dialogue[step].text, character.dialogue[step].textBn)}
                      </p>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,.7)' }}>
                      {t(lang,
                        'Tap a numbered marker on the character to inspect equipment at any time.',
                        'সরঞ্জাম দেখতে যেকোনো সময় চরিত্রের ওপর নম্বর দেওয়া মার্কারে চাপ দিন।')}
                    </p>
                  </div>
                )}

                {/* Dialogue controls — always available, like the reference */}
                <div className="mt-auto space-y-3">
                  <div className="flex gap-1.5" aria-hidden="true">
                    {character.dialogue.map((_, i) => (
                      <span key={i} className="h-1 flex-1 rounded"
                        style={{ background: i <= step ? character.accent : 'rgba(255,255,255,.22)' }} />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => { setHotspotId(null); setStep((s) => Math.min(s + 1, lastStep)); }}
                      disabled={step >= lastStep && !hotspot}
                      className="flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: '#c5a059', color: '#161006' }}
                    >
                      {t(lang, 'CONTINUE', 'এগিয়ে যান')} <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setStep(0); setHotspotId(null); }}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer hover:bg-white/10"
                      style={{ border: '1px solid rgba(255,255,255,.3)', color: '#fff' }}
                    >
                      <RotateCcw className="w-4 h-4" /> {t(lang, 'REPLAY', 'আবার দেখুন')}
                    </button>
                    <button
                      onClick={() => { setStep(lastStep); setHotspotId(null); }}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer hover:bg-white/10"
                      style={{ border: '1px solid rgba(255,255,255,.3)', color: '#fff' }}
                    >
                      <SkipForward className="w-4 h-4" /> {t(lang, 'SKIP INTRODUCTION', 'ভূমিকা বাদ দিন')}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button onClick={() => setMode(mode === '3d' ? 'photo' : '3d')}
                      className="min-h-11 px-4 py-2.5 rounded-xl font-extrabold text-xs tracking-wide cursor-pointer"
                      style={{ background: character.accent, color: '#06110b' }}>
                      {mode === '3d' ? t(lang, 'PHOTO DIALOGUE', 'ছবির সংলাপ') : '3D CHARACTER INSPECTION'}
                    </button>
                    <button onClick={open3D}
                      className="min-h-11 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer hover:bg-white/10"
                      style={{ border: '1px solid rgba(255,255,255,.3)', color: '#fff' }}>
                      {t(lang, 'Commander Tanvir 3D', 'কমান্ডার তানভীর 3D')}
                    </button>
                    <button
                      onClick={() => navigateToForce(
                        character.service === 'Bangladesh Army' ? 'army'
                          : character.service === 'Bangladesh Navy' ? 'navy' : 'air-force')}
                      className="min-h-11 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer hover:bg-white/10"
                      style={{ border: '1px solid rgba(255,255,255,.3)', color: '#fff' }}
                    >
                      {t(lang, `${character.service} guide`, `${character.serviceBn} গাইড`)}
                    </button>
                    <button onClick={() => setActiveView('uniforms')}
                      className="min-h-11 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer hover:bg-white/10"
                      style={{ border: '1px solid rgba(255,255,255,.3)', color: '#fff' }}>
                      {t(lang, 'Uniforms', 'ইউনিফর্ম')}
                    </button>
                  </div>
                  <p className="text-[10px] leading-relaxed" style={{ color: 'rgba(255,255,255,.55)' }}>
                    {t(lang,
                      'Illustrative guide persona — the photograph shows real, credited personnel, not this character. Markers are guide positions on the photo, not a technical diagram. The 3D figure is a procedural illustrative model in documented uniform colours — not a scanned person and not official insignia artwork.',
                      'উদাহরণমূলক গাইড চরিত্র — ছবিতে আসল, কৃতিত্বপ্রাপ্ত সদস্য আছেন, এই চরিত্র নন। মার্কারগুলো ছবির ওপর গাইড অবস্থান, কারিগরি নকশা নয়।')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hotspot index — same inspection, reachable without hunting markers (mobile/keyboard) */}
          <div className="mt-5 flex flex-wrap gap-2">
            {character.hotspots.map((h, i) => (
              <button
                key={h.id}
                onClick={() => selectHotspot(h.id === hotspotId ? null : h.id)}
                aria-pressed={h.id === hotspotId}
                className={`min-h-11 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-colors ${
                  h.id === hotspotId
                    ? 'bg-[#c5a059] text-[#161006] border-[#c5a059]'
                    : 'border-stone-700 text-stone-200 hover:border-[#c5a059]/70'
                }`}
              >
                {i + 1} · {t(lang, h.name, h.nameBn)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
