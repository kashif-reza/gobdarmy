import React, { useState, useEffect } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { SERVICE_GUIDES } from '../data/serviceGuidesData';
import { InsigniaView } from '../components/InsigniaView';
import { ForceVectorPaletteViewer } from '../components/ForceVectorPaletteViewer';
import {
  ArrowLeft,
  ArrowDown,
  Award,
  Shirt,
  Shield,
  Users,
  MapPin,
  ExternalLink,
  ChevronRight,
  Building2,
  Compass,
  Layers,
  HeartHandshake,
  Rocket,
  BookOpen,
  Anchor,
  Plane,
  CheckCircle2,
} from 'lucide-react';

export const ForceDetailView: React.FC = () => {
  const {
    selectedForceId,
    navigateToForce,
    forces,
    ranks,
    posts,
    uniforms,
    badges,
    equipment,
    setActiveView,
    setSelectedRank,
    setSelectedPost,
    setSelectedUniform,
    setSelectedBadge,
    setSelectedEquipment,
  } = useShowcase();

  const [activeTab, setActiveTab] = useState<'ranks' | 'uniforms' | 'equipment' | 'roles' | 'badges' | 'bases'>('ranks');
  const [selectedInventoryGroup, setSelectedInventoryGroup] = useState<string>('all');

  const force = forces.find((f) => f.id === selectedForceId) || forces[0];
  const guide = SERVICE_GUIDES[(force.id as 'army' | 'navy' | 'air-force')] || SERVICE_GUIDES.army;

  useEffect(() => {
    setSelectedInventoryGroup('all');
  }, [force.id]);

  // Filtered collections for this force
  const forceRanks = ranks.filter((r) => r.force === force.name);
  const forcePosts = posts.filter((p) => p.force === force.name);
  const forceUniforms = uniforms.filter((u) => u.force === force.name);
  const forceBadges = badges.filter((b) => b.force === force.name || b.force === 'Joint / Armed Forces');
  const forceEquipment = equipment.filter((e) => e.force === force.name);

  const visibleGroups =
    selectedInventoryGroup === 'all'
      ? guide.whatWeHave
      : guide.whatWeHave.filter((g) => g.id === selectedInventoryGroup);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
      {/* Top Breadcrumb, Service Switcher & Official Portal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => setActiveView('forces')}
          className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-white transition-colors cursor-pointer w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Forces</span>
        </button>

        {/* Direct Service Guide Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'army', label: 'Army Guide', icon: Shield },
            { id: 'navy', label: 'Navy Guide', icon: Anchor },
            { id: 'air-force', label: 'Air Force Guide', icon: Plane },
          ].map((svc) => {
            const Icon = svc.icon;
            const active = force.id === svc.id;
            return (
              <button
                key={svc.id}
                onClick={() => navigateToForce(svc.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#c5a059] text-stone-950 font-bold'
                    : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{svc.label}</span>
              </button>
            );
          })}

          <a
            href={guide.atAGlance.officialPortal}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-xs text-[#c5a059] hover:border-[#c5a059]/60 transition-colors"
          >
            <span>Official Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Force Header Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#090f0c]">
        <div className="relative h-64 sm:h-80 overflow-hidden bg-stone-900">
          <img
            src={force.bannerImage}
            alt={force.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090f0c] via-black/55 to-black/20" />

          <div className="absolute bottom-5 left-5 right-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-xs font-mono uppercase text-[#c5a059] tracking-wider">
                Deep Service Guide · Bangladesh Armed Forces
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-display">
                {guide.name}
              </h1>
              <div className="text-base sm:text-lg font-display text-stone-300">{guide.nativeName}</div>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed pt-1">
                {guide.tagline}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-black/75 backdrop-blur-sm border border-stone-800 lg:text-right shrink-0">
              <div className="text-[10px] font-mono text-stone-400 uppercase">Service Motto</div>
              <div className="text-xs font-semibold text-stone-100 italic mt-0.5">
                &ldquo;{guide.atAGlance.motto}&rdquo;
              </div>
              <div className="text-xs text-[#c5a059] font-display mt-0.5">
                {guide.atAGlance.nativeMotto}
              </div>
            </div>
          </div>
        </div>

        {/* Section Jump Strip */}
        <div className="p-3 sm:px-5 bg-[#0c1410] border-t border-stone-800 flex items-center gap-2 overflow-x-auto text-xs scrollbar-none">
          {[
            { id: 'guide-glance', label: '1. At a Glance' },
            { id: 'guide-have', label: '2. What We Have' },
            { id: 'guide-org', label: '3. How It Is Organised' },
            { id: 'guide-gain', label: '4. What We Gain' },
            { id: 'guide-future', label: '5. What We Will Do (2030)' },
            { id: 'guide-catalog', label: '6. Ranks, Uniforms & Roles' },
          ].map((sec) => (
            <button
              key={sec.id}
              onClick={() => scrollToSection(sec.id)}
              className="px-3 py-1.5 rounded-lg bg-stone-900/90 hover:bg-emerald-950 text-stone-300 hover:text-[#c5a059] border border-stone-800 whitespace-nowrap transition-colors cursor-pointer"
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION A: AT A GLANCE */}
      <section id="guide-glance" className="scroll-mt-20 space-y-5">
        <div className="border-b border-stone-800 pb-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
            Section 01 · Service Overview
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display mt-0.5">
            At a Glance
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-1.5">
            <div className="text-[11px] font-mono uppercase text-stone-500">Founded</div>
            <div className="text-sm font-semibold text-stone-100">{guide.atAGlance.founded}</div>
            <div className="text-[11px] text-stone-500 font-mono">
              Source: {guide.atAGlance.foundedSource}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-1.5">
            <div className="text-[11px] font-mono uppercase text-stone-500">Estimated Size</div>
            <div className="text-sm font-semibold text-emerald-300">{guide.atAGlance.size}</div>
            <div className="text-[11px] text-stone-500 font-mono">
              Source: {guide.atAGlance.sizeSource}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-1.5">
            <div className="text-[11px] font-mono uppercase text-stone-500">Headquarters</div>
            <div className="text-sm font-semibold text-stone-100">{guide.atAGlance.headquarters}</div>
            <div className="text-[11px] text-[#c5a059] font-mono">
              Chief: {guide.atAGlance.chiefTitle}
            </div>
          </div>

          {force.chief && (
            <div className="p-5 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-stone-500">Service Chief</div>
              <div className="flex items-start gap-3">
                {force.chief.portrait && (
                  <img
                    src={force.chief.portrait}
                    alt={`Portrait of ${force.chief.rank} ${force.chief.name}`}
                    loading="lazy"
                    className="w-20 h-24 object-cover object-top rounded-xl border border-stone-700 shrink-0"
                  />
                )}
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-semibold text-stone-100">
                    {force.chief.rank} {force.chief.name}
                  </div>
                  <div className="text-[11px] text-[#c5a059] font-mono">{force.chief.honours}</div>
                  <div className="text-xs text-stone-300">
                    {force.chief.title} — since {force.chief.since}
                  </div>
                </div>
              </div>
              {force.chief.bio && (
                <p className="text-[11px] text-stone-400 leading-relaxed">{force.chief.bio}</p>
              )}
              <div className="text-[11px] text-stone-500 font-mono">
                Source: {force.chief.source}
              </div>
              {force.chief.portraitCredit && (
                <div className="text-[10px] text-stone-500 font-mono leading-relaxed">
                  Portrait: {force.chief.portraitCredit}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#c5a059]" />
              <h3 className="text-base font-bold text-stone-100 font-display">Main Bases & Garrisons</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {guide.atAGlance.mainBases.map((base) => (
                <div
                  key={base}
                  className="p-3 rounded-xl bg-stone-900/60 border border-stone-800/80 text-xs text-stone-200 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{base}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <h3 className="text-base font-bold text-stone-100 font-display">1971 Heritage & Mission</h3>
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{force.overview}</p>
            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-300">
              <span className="font-semibold text-[#c5a059]">Core Role: </span>
              <span>{force.role}</span>
            </div>
          </div>
        </div>

        <ForceVectorPaletteViewer forceId={force.id} />
      </section>

      {/* SECTION B: WHAT WE HAVE */}
      <section id="guide-have" className="scroll-mt-20 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800 pb-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
              Section 02 · Real Inventory & Capabilities
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display mt-0.5">
              What We Have
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 mt-1">
              Key publicly documented units, ships, aircraft, vehicles, and systems grouped by role.
            </p>
          </div>

          {/* Group filter pills */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedInventoryGroup('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedInventoryGroup === 'all'
                  ? 'bg-[#c5a059] text-stone-950 font-bold'
                  : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
              }`}
            >
              All ({guide.whatWeHave.length})
            </button>
            {guide.whatWeHave.map((group) => (
              <button
                key={group.id}
                onClick={() => setSelectedInventoryGroup(group.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedInventoryGroup === group.id
                    ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700 font-semibold'
                    : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
                }`}
              >
                {group.title}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {visibleGroups.map((group) => (
            <div key={group.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 bg-[#0c1410] border border-stone-800/90 rounded-xl p-4">
                <h3 className="text-lg font-bold text-stone-100 font-display flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#c5a059]" />
                  <span>{group.title}</span>
                </h3>
                <p className="text-xs text-stone-400 max-w-2xl">{group.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.items.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl bg-[#090f0c] border border-stone-800 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-video bg-black/70 overflow-hidden relative">
                        <img
                          loading="lazy"
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/80 border border-stone-700 text-[10px] font-mono text-[#c5a059]">
                          {item.service}
                        </div>
                      </div>
                      <div className="p-4 space-y-2">
                        <h4 className="text-base font-bold text-stone-100 font-display leading-snug">
                          {item.name}
                        </h4>
                        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                          {item.role}
                        </p>
                        {item.photoNote && (
                          <p className="text-[11px] text-amber-300/90 italic">
                            Note: {item.photoNote}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 py-2.5 bg-stone-950/60 border-t border-stone-800/80 text-[11px] text-stone-500 space-y-0.5">
                      <div className="truncate">Photo: {item.photoCredit}</div>
                      <div className="truncate font-mono">Source: {item.source}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION C: HOW IT IS ORGANISED */}
      <section id="guide-org" className="scroll-mt-20 space-y-5">
        <div className="border-b border-stone-800 pb-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
            Section 03 · Chain of Command
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display mt-0.5">
            How It Is Organised
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-3xl">
            {guide.howItIsOrganised.intro}
          </p>
        </div>

        {/* Visual Hierarchy Diagram */}
        <div className="p-5 sm:p-7 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase pb-2">
            <Layers className="w-4 h-4" />
            <span>Command Structure Flow (Top to Ground Level)</span>
          </div>

          <div className="space-y-3">
            {guide.howItIsOrganised.levels.map((level, idx) => (
              <React.Fragment key={level.tier}>
                <div className="p-4 sm:p-5 rounded-xl bg-[#0c1410] border border-emerald-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 max-w-3xl">
                    <div className="w-9 h-9 rounded-lg bg-emerald-950 border border-emerald-700/70 flex items-center justify-center text-sm font-bold font-mono text-[#c5a059] shrink-0">
                      0{level.tier}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-stone-100 font-display">
                        {level.levelName}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                        {level.oneLineRole}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {level.examples.map((ex) => (
                          <span
                            key={ex}
                            className="px-2.5 py-0.5 rounded-md bg-stone-900 border border-stone-800 text-[11px] text-stone-300"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-stone-500 shrink-0 md:text-right">
                    Source: {level.source}
                  </div>
                </div>

                {idx < guide.howItIsOrganised.levels.length - 1 && (
                  <div className="flex justify-center">
                    <div className="w-8 h-8 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-[#c5a059]">
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D: WHAT WE GAIN */}
      <section id="guide-gain" className="scroll-mt-20 space-y-5">
        <div className="border-b border-stone-800 pb-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
            Section 04 · Service to Nation & World
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display mt-0.5">
            What We Gain
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            How this service contributes to peace, disaster rescue, national security, and officer training.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {guide.whatWeGain.map((card) => (
            <div
              key={card.id}
              className="rounded-2xl bg-[#090f0c] border border-stone-800 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-video bg-black/70 overflow-hidden relative">
                  <img
                    loading="lazy"
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090f0c] via-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-700/60 text-[10px] font-mono text-emerald-300 uppercase">
                      {card.category}
                    </span>
                    {card.highlightStat && (
                      <span className="px-2.5 py-0.5 rounded-md bg-black/80 border border-stone-700 text-[10px] font-mono text-[#c5a059]">
                        {card.highlightStat}
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="text-lg font-bold text-stone-100 font-display flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-[#c5a059] shrink-0" />
                    <span>{card.title}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{card.summary}</p>
                </div>
              </div>
              <div className="px-5 py-2.5 bg-stone-950/60 border-t border-stone-800/80 text-[11px] text-stone-500 flex flex-wrap justify-between gap-2">
                <span>Photo: {card.photoCredit}</span>
                <span className="font-mono">Source: {card.source}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION E: WHAT WE WILL DO (FORCES GOAL 2030) */}
      <section id="guide-future" className="scroll-mt-20 space-y-5">
        <div className="border-b border-stone-800 pb-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">
            Section 05 · Modernisation Roadmap
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 font-display mt-0.5">
            What We Will Do — Forces Goal 2030
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-3xl leading-relaxed">
            {guide.whatWeWillDo.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {guide.whatWeWillDo.plans.map((plan) => (
            <div
              key={plan.title}
              className="p-5 rounded-2xl bg-[#090f0c] border border-[#c5a059]/40 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-950/60 border border-[#c5a059]/40 text-[10px] font-mono font-bold text-[#c5a059] uppercase">
                  <Rocket className="w-3 h-3" />
                  <span>{plan.statusLabel}</span>
                </div>
                <div className="text-[11px] font-mono text-emerald-400 uppercase">{plan.category}</div>
                <h3 className="text-base font-bold text-stone-100 font-display leading-snug">
                  {plan.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{plan.summary}</p>
              </div>
              <div className="pt-3 border-t border-stone-800 text-[11px] font-mono text-stone-500">
                Source: {plan.source}
              </div>
            </div>
          ))}
        </div>

        {/* Named Sources Box */}
        <div className="p-5 rounded-2xl bg-[#0c1410] border border-stone-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-200 font-display">
            <BookOpen className="w-4 h-4 text-[#c5a059]" />
            <span>Public Sources for This Guide</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {guide.sources.map((src) =>
              src.url ? (
                <a
                  key={src.label}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs text-stone-300 hover:text-[#c5a059] transition-colors"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span
                  key={src.label}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-xs text-stone-400"
                >
                  {src.label}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* SECTION F: INTERACTIVE RANKS, EQUIPMENT, UNIFORMS, ROLES & BADGES */}
      <section id="guide-catalog" className="scroll-mt-20 space-y-6 pt-4 border-t border-stone-800">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
            Interactive Service Records
          </div>
          <h2 className="text-2xl font-bold text-stone-100 font-display">
            Explore {force.name} Ranks, Uniforms, Roles & Equipment
          </h2>
        </div>

        <div className="flex items-center gap-2 border-b border-stone-800 overflow-x-auto pb-2 text-xs scrollbar-none">
          {[
            { id: 'ranks', label: `Ranks (${forceRanks.length})`, icon: Award },
            { id: 'equipment', label: `Equipment (${forceEquipment.length})`, icon: Shield },
            { id: 'uniforms', label: `Uniforms (${forceUniforms.length})`, icon: Shirt },
            { id: 'roles', label: `Posts & Roles (${forcePosts.length})`, icon: Users },
            { id: 'badges', label: `Badges & Medals (${forceBadges.length})`, icon: Compass },
            { id: 'bases', label: `Key Bases (${force.keyBases.length})`, icon: MapPin },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl whitespace-nowrap cursor-pointer transition-all ${
                  isActive
                    ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Ranks */}
        {activeTab === 'ranks' && (
          <>
          <p className="text-[11px] text-stone-500 mb-4">
            Rank insignia shown here are schematic illustrations — not the official insignia.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {forceRanks.map((r) => (
              <div
                key={r.id}
                onClick={() => setSelectedRank(r)}
                className="group p-4 rounded-xl bg-[#090f0c] hover:bg-stone-900 border border-stone-800 hover:border-stone-700 cursor-pointer transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <InsigniaView rank={r} size="md" />
                  <div>
                    <div className="text-sm font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors">
                      {r.name}
                    </div>
                    <div className="text-xs text-[#c5a059] font-display">{r.nativeName}</div>
                    <div className="text-[11px] text-stone-400 font-mono mt-1">{r.careerLevel}</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] group-hover:translate-x-1 transition-all" />
              </div>
            ))}
          </div>
          </>
        )}

        {/* Tab 2: Equipment */}
        {activeTab === 'equipment' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {forceEquipment.map((eq) => (
              <div
                key={eq.id}
                onClick={() => setSelectedEquipment(eq)}
                className="group rounded-xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 overflow-hidden cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="h-44 overflow-hidden bg-black/60">
                  <img
                    loading="lazy"
                    src={eq.image}
                    alt={eq.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] font-mono text-emerald-400 uppercase">{eq.category}</div>
                    <h3 className="text-base font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors">
                      {eq.name}
                    </h3>
                    <p className="text-xs text-stone-400 line-clamp-2 mt-1 leading-relaxed">
                      {eq.generalPurpose}
                    </p>
                  </div>
                  <div className="text-[11px] text-stone-500 font-mono pt-2 border-t border-stone-800">
                    {eq.manufacturerOrigin}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Uniforms */}
        {activeTab === 'uniforms' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {forceUniforms.map((uni) => (
              <div
                key={uni.id}
                onClick={() => setSelectedUniform(uni)}
                className="group rounded-xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 overflow-hidden cursor-pointer transition-all"
              >
                <div className="h-48 overflow-hidden bg-black/60">
                  <img
                    loading="lazy"
                    src={uni.image}
                    alt={uni.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="text-[10px] font-mono text-emerald-400 uppercase">{uni.category}</div>
                  <h3 className="text-sm font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors">
                    {uni.name}
                  </h3>
                  <div className="flex gap-1.5 pt-1">
                    {uni.colorHexes.slice(0, 3).map((hex, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full border border-stone-700"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Roles */}
        {activeTab === 'roles' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {forcePosts.map((post) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="p-5 rounded-xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 cursor-pointer transition-all space-y-3"
              >
                <div>
                  <div className="text-[10px] font-mono text-stone-400 uppercase">{post.department}</div>
                  <h3 className="text-base font-bold text-stone-100 hover:text-[#c5a059] transition-colors">
                    {post.title}
                  </h3>
                  <div className="text-xs text-[#c5a059] font-mono mt-0.5">
                    Eligibility: {post.rankEligibility}
                  </div>
                </div>
                <p className="text-xs text-stone-300 line-clamp-2 leading-relaxed">
                  {post.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Tab 5: Badges */}
        {activeTab === 'badges' && (
          <>
          <p className="text-[11px] text-stone-500 mb-4">
            Gallantry medals show real photographs. Other badges are schematic illustrations — not the official insignia.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {forceBadges.map((badge) => (
              <div
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                className="p-4 rounded-xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 cursor-pointer transition-all flex items-center gap-3.5"
              >
                <InsigniaView badge={badge} size="md" />
                <div>
                  <div className="text-[10px] font-mono text-emerald-400 uppercase">{badge.category}</div>
                  <h3 className="text-sm font-bold text-stone-100">{badge.name}</h3>
                  <p className="text-xs text-stone-400 line-clamp-1 mt-0.5">{badge.meaning}</p>
                </div>
              </div>
            ))}
          </div>
          </>
        )}

        {/* Tab 6: Bases */}
        {activeTab === 'bases' && (
          <div className="p-6 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4">
            <h3 className="text-lg font-bold text-stone-100 font-display">Major Garrisons, Bases & Cantonments</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {force.keyBases.map((base, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-200 flex items-center gap-2.5"
                >
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-medium">{base}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
