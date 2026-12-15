import React from 'react';
import { useLang, t } from '../utils/i18n';
import { useShowcase } from '../context/ShowcaseContext';
import { ForceVectorPaletteViewer } from '../components/ForceVectorPaletteViewer';
import { Shield, ArrowRight, MapPin, Users, Calendar, Flag, Award } from 'lucide-react';
import { ItemImage } from '../components/ItemImage';

export const ForcesView: React.FC = () => {
  const { forces, navigateToForce } = useShowcase();
  const lang = useLang();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-stone-800 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
            {t(lang, 'Sovereignty & National Security', 'সার্বভৌমত্ব ও জাতীয় নিরাপত্তা')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
            {t(lang, 'Bangladesh Defense Forces', 'বাংলাদেশ প্রতিরক্ষা বাহিনী')}
          </h1>
          <p className="text-sm text-stone-400 mt-2 max-w-2xl leading-relaxed">
            Explore complete guides to the three service branches of the Bangladesh Armed Forces:
            what each service has, how it is organised, what it does for Bangladesh, and its Forces Goal 2030 plans.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {forces.map((f) => (
            <button
              key={f.id}
              onClick={() => navigateToForce(f.id)}
              className="min-h-11 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-emerald-950 border border-stone-800 hover:border-emerald-700/60 text-xs font-semibold text-stone-200 hover:text-[#c5a059] transition-colors cursor-pointer"
            >
              {f.name.replace('Bangladesh ', '')} Guide
            </button>
          ))}
        </div>
      </div>

      {/* Force Showcase Cards */}
      <div className="space-y-8">
        {forces.map((force, index) => (
          <div
            key={force.id}
            className="rounded-2xl bg-[#090f0c] border border-stone-800 overflow-hidden shadow-xl hover:border-stone-700 transition-all grid grid-cols-1 lg:grid-cols-12 gap-0"
          >
            {/* Left: Force Hero Visual */}
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[380px] bg-stone-900 overflow-hidden">
              <ItemImage
                variant="banner"
                src={force.bannerImage}
                alt={force.name}
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="text-xs font-mono text-[#c5a059] uppercase tracking-wider">
                  Service Branch 0{index + 1}
                </div>
                <h3 className="text-2xl font-bold font-display">{force.name}</h3>
                <div className="text-sm font-display text-stone-300">{force.nativeName}</div>
              </div>
            </div>

            {/* Right: Force Service Identity & Key Specs */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                {/* Official Motto */}
                <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800">
                  <div className="text-[11px] font-mono text-stone-400 uppercase">Service Motto</div>
                  <div className="text-sm font-semibold text-stone-100 font-display mt-0.5">
                    "{force.motto}"
                  </div>
                  <div className="text-xs text-[#c5a059] font-display mt-0.5">{force.nativeMotto}</div>
                </div>

                {/* Overview */}
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  {force.overview}
                </p>

                {/* Key Attributes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="flex items-center gap-2 text-stone-300">
                    <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Est. {force.established}</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-300">
                    <Users className="w-4 h-4 text-[#c5a059] shrink-0" />
                    <span className="truncate">{force.commanderTitle}</span>
                  </div>
                  {force.chief && (
                    <div className="flex items-center gap-2 text-stone-300">
                      {force.chief.portrait ? (
                        <ItemImage
                variant="portrait"
                src={force.chief.portrait}
                alt={`Portrait of ${force.chief.rank} ${force.chief.name}`}
                className="w-8 h-8 rounded-full border border-stone-700 shrink-0"
              />
                      ) : (
                        <Award className="w-4 h-4 text-[#c5a059] shrink-0" />
                      )}
                      <span className="truncate">
                        {force.chief.rank} {force.chief.name} · since {force.chief.since}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-stone-300 sm:col-span-2">
                    <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="truncate">{force.headquarters}</span>
                  </div>
                </div>

                {/* 5-Section Guide Preview */}
                <div className="text-[11px] font-mono text-stone-400 bg-stone-950/60 border border-stone-800/80 rounded-xl px-3.5 py-2">
                  Guide includes: At a Glance · What We Have · How It Is Organised · What We Gain · Forces Goal 2030
                </div>

                {/* Vector Color Palette Preview */}
                <div className="pt-1">
                  <ForceVectorPaletteViewer forceId={force.id} compact={true} />
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-stone-800/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-stone-400">
                  {force.personnelEstimate.split('(')[0]}
                </span>
                <button
                  onClick={() => navigateToForce(force.id)}
                  className="min-h-11 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 text-xs font-semibold transition-all cursor-pointer"
                >
                  <span>Open Full Service Guide</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
