import React from 'react';
import { HISTORY_TIMELINE } from '../data/defenseData';
import { useShowcase } from '../context/ShowcaseContext';
import { ItemImage } from '../components/ItemImage';

const HERO_IMAGE =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_Commissioning_Parade_76th_BMA_Long_Course_2018-12-08_%28PID-0041236%29.jpg?width=1024';

export const HistoryView: React.FC = () => {
  const { setActiveView } = useShowcase();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
          gobdarmy · From 1971 to today
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          History of the Bangladesh Armed Forces
        </h1>
        <p className="text-sm text-stone-400 mt-2 max-w-2xl leading-relaxed">
          The story of the Army, Navy and Air Force — born in the Liberation War of 1971,
          and grown since into a three-dimensional force and one of the world’s leading
          contributors to United Nations peacekeeping.
        </p>
      </div>

      {/* Hero */}
      <div className="rounded-2xl overflow-hidden border border-stone-800">
        <ItemImage
          variant="banner"
          src={HERO_IMAGE}
          alt="Cadet officers at the Bangladesh Military Academy commissioning parade"
          className="absolute inset-0 h-64 sm:h-80"
          eager
        />
        <p className="text-[11px] text-stone-500 px-4 py-2 bg-[#090f0c]">
          Bangladesh Military Academy commissioning parade — Press Information Department,
          Government of Bangladesh (public domain, via Wikimedia Commons).
        </p>
      </div>

      <button onClick={() => setActiveView('archive')} className="w-full text-left rounded-2xl bg-[#090f0c] border border-emerald-800/60 p-5 hover:border-[#c5a059]/60 transition-colors cursor-pointer">
        <div className="text-xs font-mono uppercase text-emerald-400 tracking-widest">Visit in person · বাংলাদেশ সামরিক জাদুঘর</div>
        <div className="text-lg font-bold text-stone-100 font-display mt-1">Bangladesh Military Museum & Archive →</div>
        <p className="text-xs text-stone-400 mt-1">Galleries by floor, outdoor exhibits, opening hours, tickets and visitor rules — Bijoy Sarani, Farmgate.</p>
      </button>
      {/* Timeline */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-stone-100 font-display">Timeline</h2>
        <div className="relative pl-6 border-l border-stone-800 space-y-8">
          {HISTORY_TIMELINE.map((event) => (
            <div key={event.id} className="relative">
              <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-[#c5a059] border-2 border-[#060907]" />
              <div className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 space-y-1.5">
                <div className="text-xs font-mono text-[#c5a059] uppercase tracking-wider">
                  {event.date}
                </div>
                <h3 className="text-lg font-bold text-stone-100 font-display">{event.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{event.description}</p>
                <p className="text-[11px] text-stone-500 font-mono">Source: {event.source}</p>
                {event.lastVerified && (
                  <p className="text-[11px] text-stone-500 font-mono">Verified: {event.lastVerified}</p>
                )}
                {event.sourceUrl && (
                  <p className="text-[11px] font-mono">
                    <a href={event.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">
                      Open source ↗
                    </a>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Note */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-2">
        <h2 className="text-lg font-bold text-stone-100 font-display">About this timeline</h2>
        <p className="text-sm text-stone-400 leading-relaxed">
          Dates and facts are drawn from Wikipedia, official Bangladesh Armed Forces pages
          and UN sources, with the source shown under each event. Where sources disagree —
          for example the exact founding year of the Naval and Air Force academies — the
          event is left out rather than guessed. Corrections are welcome via GitHub issues.
        </p>
      </section>
    </div>
  );
};
