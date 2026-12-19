import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useShowcase, ViewSection } from '../context/ShowcaseContext';

// Lazy-loaded: the Three.js commander chunk loads only when the 3D tab opens,
// keeping the global guide panel light on first load.
const ArmyGuideCommander3D = lazy(() =>
  import('./ArmyGuideCommander3D').then((m) => ({ default: m.ArmyGuideCommander3D }))
);
import type { GuideAnimation } from './guideAnimations';
import { GUIDE_ANIMATIONS } from './guideAnimations';
import {
  MessageSquare,
  Shield,
  ChevronDown,
  ChevronUp,
  X,
  Volume2,
  VolumeX,
  Compass,
  Award,
  Plane,
  Camera,
  Timer,
  SlidersHorizontal,
  Bookmark,
  ExternalLink,
  Sparkles,
  UserCheck,
  Radio,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { SIMULATOR_QUESTIONS } from '../data/simulatorData';
import { useLang, t } from '../utils/i18n';

interface GuideDialogueContext {
  title: string;
  salutation: string;
  briefing: string;
  recommendedActions: {
    label: string;
    action: () => void;
    icon?: React.ReactNode;
  }[];
  intelTips: string[];
}

export const VirtualGuidePanel: React.FC = () => {
  const {
    activeView,
    setActiveView,
    selectedForceId,
    navigateToForce,
    setSelectedRank,
    setSelectedEquipment,
    ranks,
    equipment,
    uniforms,
    archivalExhibits,
    setSelectedUniform,
    setSelectedExhibit
  } = useShowcase();
  const lang = useLang();

  const [isOpen, setIsOpen] = useState<boolean>(() => {
    // Start minimised for new visitors so the panel never covers page
    // content. Only re-open automatically if this visitor explicitly
    // opened it before (saved 'false' = not minimised).
    try {
      const saved = localStorage.getItem('gobdarmy_guide_minimized');
      return saved === 'false';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<'briefing' | '3d-avatar' | 'faq'>('briefing');
  const [hasUnreadAlert, setHasUnreadAlert] = useState<boolean>(false);
  const [saluteTriggerCount, setSaluteTriggerCount] = useState<number>(0);
  // Enlarged 3D view: the 3D component asks the panel to grow when its
  // Expand control is used, otherwise the taller canvas just scrolls
  // inside the capped panel body and nothing visibly changes.
  const [avatarExpanded, setAvatarExpanded] = useState<boolean>(false);
  // Phone: launcher hides while scrolling down so it never covers card
  // text/headings, reappears on scroll up or shortly after scrolling
  // stops. Desktop (xl) always shows it via the xl: overrides below.
  const [launcherHidden, setLauncherHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let stopTimer = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastY + 8 && y > 320) setLauncherHidden(true);
      else if (y < lastY - 8) setLauncherHidden(false);
      lastY = y;
      window.clearTimeout(stopTimer);
      stopTimer = window.setTimeout(() => setLauncherHidden(false), 1400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.clearTimeout(stopTimer); };
  }, []);

  // Contextual animation for the 3D commander, driven by navigation.
  // `nonce` re-triggers the same animation when the visitor returns to
  // a view they already visited.
  const [guideAnim, setGuideAnim] = useState<{ name: GuideAnimation; nonce: number }>({
    name: 'welcome',
    nonce: 0,
  });
  const guideAnimNonce = useRef(0);
  const playGuideAnimation = (name: GuideAnimation) => {
    guideAnimNonce.current += 1;
    setGuideAnim({ name, nonce: guideAnimNonce.current });
  };

  // Which animation fits the view the visitor just opened?
  const animationForView = (view: ViewSection): GuideAnimation => {
    switch (view) {
      case 'dashboard':
        return 'welcome';
      case 'forces':
      case 'force-detail':
        return 'explain';
      case 'ranks':
        return 'explain';
      case 'equipment':
        return 'point';
      case 'simulator':
        return 'explain';
      case 'careers':
        return 'explain';
      case 'history':
        return 'think';
      case 'badges':
        return 'salute';
      case 'uniforms':
        return 'explain';
      case 'compare':
        return 'point';
      case 'archive':
        return 'think';
      case 'about':
        return 'goodbye';
      default:
        return 'idle';
    }
  };

  // When activeView changes, the commander reacts: matching animation +
  // subtle tactical radio cue if open. Never the same greeting twice —
  // the briefing text below is already contextual per view.
  const prevViewRef = useRef(activeView);
  useEffect(() => {
    if (prevViewRef.current === activeView) return;
    prevViewRef.current = activeView;
    // Navigating closes the panel so it never covers the new page
    // (especially on mobile). The saved open/minimised preference is
    // left as the visitor set it.
    setIsOpen(false);
    setAvatarExpanded(false);
    setHasUnreadAlert(false);
    playGuideAnimation(animationForView(activeView));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleToggleOpen(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Save minimize state to localStorage
  const handleToggleOpen = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    setHasUnreadAlert(false);
    try {
      localStorage.setItem('gobdarmy_guide_minimized', (!nextState).toString());
    } catch {
      // Ignore
    }
    soundEngine.playClick();
  };

  // Build Context-Aware Guide Intel
  const getContextIntel = (): GuideDialogueContext => {
    switch (activeView) {
      case 'dashboard':
        return {
          title: 'Central Command Dashboard',
          salutation: 'Greetings, citizen. Commander Tanvir reporting for duty.',
          briefing:
            'Welcome to GO BD ARMY. This tactical portal showcases the structure, equipment, uniforms, and historical legacy of Bangladesh Army, Navy, and Air Force. Use the 3D Army Guide or launch the ISSB exam simulator.',
          recommendedActions: [
            {
              label: 'Open 3D Army Guide',
              action: () => {
                const el = document.getElementById('army-guide-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else setActiveView('dashboard');
              },
              icon: <Radio className="w-3.5 h-3.5 text-[#c5a059]" />
            },
            {
              label: 'Launch ISSB Exam Battery',
              action: () => setActiveView('simulator'),
              icon: <Timer className="w-3.5 h-3.5 text-rose-400" />
            },
            {
              label: 'Inspect 28 Museum Artifacts',
              action: () => setActiveView('archive'),
              icon: <Camera className="w-3.5 h-3.5 text-amber-400" />
            }
          ],
          intelTips: [
            'Bangladesh is the 4th-largest contributor of uniformed personnel to UN Peacekeeping operations worldwide (UN, 31 July 2026), with nearly 190,000 peacekeepers having served in 54 missions since 1988.',
            'The armed forces trace their institutional heritage to the 1971 Liberation War (Mukti Bahini).'
          ]
        };

      case 'archive':
        return {
          title: 'Historical Archive & Museum Gallery',
          salutation: 'Entering the Bangladesh Military Museum Curatorial Wing.',
          briefing:
            'Here are 28 credited photographs detailing military history from 1971 to modern assets, each with source and licence. Open any card to read its curatorial notes.',
          recommendedActions: [
            {
              label: 'View a museum exhibit',
              action: () => { const x = archivalExhibits.find((e) => /mig-29/i.test(e.title)) ?? archivalExhibits[0]; if (x) setSelectedExhibit(x); },
              icon: <Plane className="w-3.5 h-3.5 text-indigo-400" />
            },
            {
              label: 'Inspect historic small arms exhibit',
              action: () => { const x = archivalExhibits.find((e) => /rifle|small arms/i.test(`${e.title} ${e.category}`)) ?? archivalExhibits[1] ?? archivalExhibits[0]; if (x) setSelectedExhibit(x); },
              icon: <Shield className="w-3.5 h-3.5 text-emerald-400" />
            }
          ],
          intelTips: [
            'Notice the 1971 Liberation War bolt-action and submachine guns displayed in the Hall of Valor.',
            'The museum exhibits both maritime gunboats and modern supersonic fighters side-by-side.'
          ]
        };

      case 'ranks':
        return {
          title: 'Rank Explorer & Epaulet Hierarchy',
          salutation: 'Reviewing Commissioned and Non-Commissioned Ranks.',
          briefing:
            'Bangladesh Army ranks are organized into Commissioned Officers, Junior Commissioned Officers (JCOs), and Other Ranks. Officer insignia feature the national Water Lily Crest, Crossed Sword-Batons, and Pips on shoulder boards.',
          recommendedActions: [
            {
              label: 'Inspect General (Four-Star) Rank',
              action: () => {
                const gen = ranks.find((r) => r.name === 'General');
                if (gen) setSelectedRank(gen);
              },
              icon: <Award className="w-3.5 h-3.5 text-[#c5a059]" />
            },
            {
              label: 'Compare Army vs Navy Ranks',
              action: () => setActiveView('compare'),
              icon: <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
            }
          ],
          intelTips: [
            'Second Lieutenant is the first commissioned rank awarded upon graduating from Bangladesh Military Academy (BMA) Bhatiary.',
            'General is the highest active rank held by the Chief of Army Staff (CAS).'
          ]
        };

      case 'equipment':
        return {
          title: 'Frontline Equipment & Combat Fleet',
          salutation: 'Armory & Fleet Inventory Systems Online.',
          briefing:
            'Our equipment catalog spans the Armored Corps (MBT-2000, VT-5 light tanks), Artillery (Nora B-52, WS-22 MLRS), Naval Surface Warfare (Type 056 Corvette, BNS Bangabandhu), and Air Fleet (MiG-29B, F-7 BGI).',
          recommendedActions: [
            {
              label: 'Inspect Type 59G Durjoy Tank',
              action: () => {
                const item = equipment.find((e) => e.name.includes('Durjoy'));
                if (item) setSelectedEquipment(item);
              },
              icon: <Shield className="w-3.5 h-3.5 text-emerald-400" />
            },
            {
              label: 'Inspect BAF MiG-29B Fighter',
              action: () => {
                const item = equipment.find((e) => e.name.includes('MiG-29'));
                if (item) setSelectedEquipment(item);
              },
              icon: <Plane className="w-3.5 h-3.5 text-indigo-400" />
            }
          ],
          intelTips: [
            'The VT-5 light tank was procured specifically to operate in riverine and soft terrain across southern Bangladesh.',
            'The Navy operates modern Ming-class diesel-electric attack submarines (BNS Nabajatra & Joyjatra).'
          ]
        };

      case 'uniforms':
        return {
          title: 'Uniforms & Tactical Camouflage',
          salutation: 'Inspecting Service Dress and Tactical Camouflage.',
          briefing:
            'Explore the Ceremonial Dress (Service No. 1), Working Dress (Khaki), and Digital Woodland Camouflage worn on frontline drills, counter-terrorism, and UN Peacekeeping missions.',
          recommendedActions: [
            {
              label: 'Examine combat camouflage uniform',
              action: () => { const u = uniforms.find((x) => /woodland|combat/i.test(x.name)) ?? uniforms[0]; if (u) setSelectedUniform(u); },
              icon: <Shield className="w-3.5 h-3.5 text-emerald-400" />
            }
          ],
          intelTips: [
            'Bangladesh Army personnel deployed under UN command wear the blue beret alongside the national shoulder flash.',
            'The Para-Commando Brigade sports the distinctive maroon beret and cheetah shoulder patch.'
          ]
        };

      case 'simulator': {
        const simTotalSeconds = SIMULATOR_QUESTIONS.reduce((s, q) => s + q.timeLimitSeconds, 0);
        return {
          title: 'ISSB Aptitude Examination Simulator',
          salutation: 'Officer Cadet Selection Battery Activated.',
          briefing:
            `Cadets face a timed battery of ${SIMULATOR_QUESTIONS.length} rapid IQ, tactical deduction, spatial sequencing, and military general knowledge questions (${simTotalSeconds} seconds in total). Practice keeping your heart rate steady and reading every scenario thoroughly. This is an independent practice tool, not an official ISSB assessment.`,
          recommendedActions: [
            {
              label: 'Review Career & BMA Pathways',
              action: () => setActiveView('careers'),
              icon: <Compass className="w-3.5 h-3.5 text-rose-400" />
            }
          ],
          intelTips: [
            'In the actual ISSB, psychological tests and group tasks (PBO, GTO) accompany aptitude screenings.',
            `Completing all ${SIMULATOR_QUESTIONS.length} questions with >80% accuracy indicates High Officer Potential.`
          ]
        };
      }

      case 'forces':
      case 'force-detail':
        return {
          title: 'Armed Forces Command Structure',
          salutation: 'Armed Forces Division (AFD) Protocol Active.',
          briefing:
            `Examining service branches of Bangladesh. The President of Bangladesh serves as Supreme Commander of the Armed Forces, coordinated under the Armed Forces Division in Dhaka Cantonment.`,
          recommendedActions: [
            {
              label: 'Switch to Bangladesh Army',
              action: () => navigateToForce('army'),
              icon: <Shield className="w-3.5 h-3.5 text-emerald-400" />
            },
            {
              label: 'Switch to Bangladesh Navy',
              action: () => navigateToForce('navy'),
              icon: <Compass className="w-3.5 h-3.5 text-sky-400" />
            },
            {
              label: 'Switch to Bangladesh Air Force',
              action: () => navigateToForce('air-force'),
              icon: <Plane className="w-3.5 h-3.5 text-indigo-400" />
            }
          ],
          intelTips: [
            'Armed Forces Day is celebrated nationwide on November 21st, commemorating the joint 1971 offensive.',
            'Each service maintains world-class training academies (BMA, BNA, BAF Academy).'
          ]
        };

      default:
        return {
          title: 'Tactical Defense Knowledge Base',
          salutation: 'Commander Tanvir standing by for tactical guidance.',
          briefing:
            'Use the left navigation sidebar to traverse between Ranks, Fleet, Careers, Badges, and Comparisons. All information is verified and sourced from official public defense records.',
          recommendedActions: [
            {
              label: 'Return to Command Dashboard',
              action: () => setActiveView('dashboard'),
              icon: <Shield className="w-3.5 h-3.5 text-[#c5a059]" />
            }
          ],
          intelTips: [
            'You can add items to your Comparison Matrix to evaluate hardware and rank specs side-by-side.',
            'Use Cmd+K to launch global search at any time.'
          ]
        };
    }
  };

  const intel = getContextIntel();

  // Frequently Asked Questions
  const faqs = [
    {
      q: 'What is the role of 1 Para-Commando Brigade (The Cheetahs)?',
      a: 'The 1 Para-Commando Brigade is an elite special forces unit specialized in counter-terrorism, airborne assault, covert reconnaissance, and hostage rescue. Operators undergo grueling physical training and earn the cheetah insignia and maroon beret.'
    },
    {
      q: 'How does someone join the Bangladesh Army as a Commissioned Officer?',
      a: 'Candidates apply for the BMA Long Course after completing HSC/A-Levels, undergo preliminary medical/viva, sit for the 4-day ISSB (Inter-Services Selection Board) evaluation, and complete 3 years of rigorous military training at Bangladesh Military Academy, Bhatiary, Chittagong.'
    },
    {
      q: 'What are the core pillars of Forces Goal 2030?',
      a: 'Forces Goal 2030 is the long-term defense modernization roadmap aimed at upgrading land armor, enhancing naval 3-dimensional capabilities (subsurface, surface, air), and modernizing air defense with multi-role fighters and radar.'
    },
    {
      q: 'Why does Bangladesh have such a high standing in UN Peacekeeping?',
      a: 'Bangladesh is the 4th-largest contributor of uniformed personnel to UN peacekeeping (UN, 31 July 2026), with nearly 190,000 peacekeepers having served in 54 missions since 1988, earning international respect for neutrality and discipline.'
    }
  ];

  return (
    <>
      {/* Floating Tactical Launcher Button (Visible when minimized) */}
      {!isOpen && (
        <aside aria-label="Tactical Guide Assistant" className={`guide-panel fixed bottom-20 right-3 xl:bottom-5 sm:right-5 z-40 transition-all duration-300 ${launcherHidden ? 'translate-y-24 opacity-0 pointer-events-none xl:translate-y-0 xl:opacity-100 xl:pointer-events-auto' : ''}`}>
          <button
            onClick={handleToggleOpen}
            className="group relative flex min-h-11 items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 rounded-2xl bg-[#090f0c] hover:bg-[#121c16] border border-[#c5a059]/80 text-stone-100 shadow-2xl shadow-black/80 hover:scale-105 transition-all cursor-pointer backdrop-blur-md"
            title="Open Army Guide Commander Assistant"
          >
            {/* Animated Ping Ring */}
            {hasUnreadAlert && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c5a059] opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#c5a059]" />
              </span>
            )}

            <div className="w-8 h-8 rounded-xl bg-emerald-950 border border-emerald-700/80 flex items-center justify-center text-[#c5a059] group-hover:border-[#c5a059] transition-colors">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="hidden sm:block text-left">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#c5a059]">
                GO BD ARMY
              </div>
              <div className="text-xs font-bold text-stone-100 flex items-center gap-1.5">
                <span>{t(lang, 'ARMY GUIDE', 'আর্মি গাইড')}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
            </div>
          </button>
        </aside>
      )}

      {/* Expanded Tactical Guide Assistant Panel */}
      {isOpen && (
        <aside aria-label="Tactical Guide Assistant" className={`guide-panel fixed bottom-20 right-3 left-3 sm:left-auto xl:bottom-4 sm:right-6 z-40 w-auto ${avatarExpanded ? 'sm:w-[560px] max-h-[92dvh]' : 'sm:w-[420px] max-h-[82dvh]'} flex flex-col rounded-2xl bg-[#070b09]/98 border border-emerald-900/80 shadow-2xl shadow-black/90 backdrop-blur-xl overflow-hidden transition-all duration-300`}>
          {/* Header Bar */}
          <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0a120e] border-b border-stone-800/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-700/60 flex items-center justify-center text-[#c5a059]">
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs font-bold font-display text-stone-100 flex items-center gap-1.5">
                  <span className="truncate">ARMY GUIDE // COMMANDER</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-950 text-emerald-300 font-mono border border-emerald-800">
                    LIVE
                  </span>
                </div>
                <div className="text-[10px] text-stone-400 font-mono">
                  Commander Tanvir · Bangladesh Army · Fictional guide
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setActiveTab('briefing');
                  handleToggleOpen();
                }}
                className="p-1.5 min-h-11 min-w-11 flex items-center justify-center shrink-0 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                title={t(lang, 'Minimise guide', 'গাইড ছোট করুন')} aria-label={t(lang, 'Minimise guide', 'গাইড ছোট করুন')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center border-b border-stone-800/80 bg-[#090e0b] px-2 pt-1 text-xs font-mono">
            <button
              onClick={() => {
                setActiveTab('briefing');
                soundEngine.playClick();
              }}
              className={`min-h-11 flex-1 py-2 text-center border-b-2 transition-colors cursor-pointer ${
                activeTab === 'briefing'
                  ? 'border-[#c5a059] text-[#c5a059] font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              {t(lang, 'Intel Briefing', 'ব্রিফিং')}
            </button>
            <button
              onClick={() => {
                setActiveTab('3d-avatar');
                soundEngine.playClick();
              }}
              className={`min-h-11 flex-1 py-2 text-center border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                activeTab === '3d-avatar'
                  ? 'border-[#c5a059] text-[#c5a059] font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#c5a059]" />
              <span>{t(lang, '3D Operator', '3D অপারেটর')}</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('faq');
                soundEngine.playClick();
              }}
              className={`min-h-11 flex-1 py-2 text-center border-b-2 transition-colors cursor-pointer ${
                activeTab === 'faq'
                  ? 'border-[#c5a059] text-[#c5a059] font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              {t(lang, 'Field Q&A', 'প্রশ্নোত্তর')}
            </button>
          </div>

          {/* Panel Scrollable Body — grows with the expanded 3D view */}
          <div className={`flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-4 ${avatarExpanded ? 'max-h-[70dvh]' : 'max-h-[55dvh]'} scrollbar-thin`}>
            {/* Tab 1: Contextual Briefing */}
            {activeTab === 'briefing' && (
              <div className="space-y-4">
                {/* Speech Bubble from Commander */}
                <div className="relative p-3.5 rounded-xl bg-[#0d1712] border border-emerald-900/60 shadow-inner space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#c5a059]">
                    <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    <span className="font-bold">{intel.title}</span>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed font-sans">
                    {intel.briefing}
                  </p>
                  <div className="pt-1 text-[11px] italic text-stone-400 border-t border-stone-800/60">
                    "{intel.salutation}"
                  </div>
                </div>

                {/* Service-specific introduction on force detail pages */}
                {activeView === 'force-detail' && (
                  <p className="text-xs text-emerald-200/90 leading-relaxed px-1">
                    {selectedForceId === 'navy'
                      ? 'This is the Bangladesh Navy — "In War and Peace Invincible at Sea". Ask me about its ships, submarines, and how to join as an officer cadet or sailor.'
                      : selectedForceId === 'air-force'
                        ? 'This is the Bangladesh Air Force — guarding the skies since Kilo Flight in 1971. Ask me about its fighters, trainers, and the BAFA officer route.'
                        : 'This is the Bangladesh Army — the land force of the Liberation War, and the largest contributor to UN peacekeeping. Ask me about its divisions, ranks, and the BMA officer route.'}
                  </p>
                )}

                {/* Recommended Direct Action Jumps */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                    Recommended Field Actions
                  </div>
                  <div className="space-y-1.5">
                    {intel.recommendedActions.map((rec, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          rec.action();
                          soundEngine.playClick();
                        }}
                        className="min-h-11 w-full flex items-center justify-between p-2.5 rounded-xl bg-stone-900/80 hover:bg-stone-800 border border-stone-800 hover:border-stone-700 text-left text-xs transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 text-stone-200 group-hover:text-white">
                          {rec.icon}
                          <span className="font-medium">{rec.label}</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#c5a059] group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick navigation — jumps to a view and the commander reacts */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                    Quick Navigation
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { label: 'Ranks', view: 'ranks' as ViewSection },
                        { label: 'Equipment', view: 'equipment' as ViewSection },
                        { label: 'Careers', view: 'careers' as ViewSection },
                        { label: 'ISSB Simulator', view: 'simulator' as ViewSection },
                        { label: 'Forces', view: 'forces' as ViewSection },
                        { label: 'History', view: 'history' as ViewSection },
                      ]
                    ).map((chip) => (
                      <button
                        key={chip.view}
                        onClick={() => {
                          setActiveView(chip.view);
                          soundEngine.playClick();
                        }}
                        className="min-h-11 px-2.5 py-1 rounded-full bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/70 text-[11px] font-mono text-emerald-200 transition-colors cursor-pointer"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tactical Tips */}
                {intel.intelTips.length > 0 && (
                  <div className="p-3 rounded-xl bg-black/40 border border-stone-800/80 space-y-2 text-[11px]">
                    <div className="font-mono text-emerald-400 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />
                      <span>{t(lang, 'Verified Defense Fact', 'যাচাই করা তথ্য')}</span>
                    </div>
                    <ul className="space-y-1 text-stone-400 list-disc list-inside">
                      {intel.intelTips.map((tip, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Dedicated Interactive 3D Avatar */}
            {activeTab === '3d-avatar' && (
              <div className="space-y-3">
                <div className="text-xs text-stone-400 leading-relaxed">
                  Interactive 3D Bangladesh Army Operator. Click and drag on the canvas to rotate 360°, toggle headgear between Service Green Beret and Para-Commando Helmet, and trigger the official salute.
                </div>
                <p className="text-[11px] font-mono text-stone-500">
                  Commander Tanvir is a fictional guide character — a procedural
                  3D figure, not a real officer and not an official insignia.
                </p>

                {/* Animation controls — also driven by navigation */}
                <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Guide animations">
                  {GUIDE_ANIMATIONS.map((a) => (
                    <button
                      key={a.name}
                      onClick={() => {
                        playGuideAnimation(a.name);
                        soundEngine.playClick();
                      }}
                      className={`min-h-11 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                        guideAnim.name === a.name
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-semibold'
                          : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>

                <div className="w-full">
                  <Suspense
                    fallback={
                      <div className="h-[280px] sm:h-[320px] rounded-2xl bg-stone-900/60 border border-stone-800 flex items-center justify-center text-xs text-stone-400">
                        Loading 3D Army Guide…
                      </div>
                    }
                  >
                    <ArmyGuideCommander3D
                      heightClass="h-[280px] sm:h-[320px]"
                      compact={true}
                      showControls={true}
                      interactiveTracking={true}
                      externalAnimation={guideAnim}
                      paused={activeTab !== '3d-avatar'}
                      onExpandChange={setAvatarExpanded}
                    />
                  </Suspense>
                </div>
              </div>
            )}

            {/* Tab 3: Defense FAQ */}
            {activeTab === 'faq' && (
              <div className="space-y-3">
                <div className="text-xs text-stone-400">
                  Direct answers to essential Bangladesh Defense and Army questions:
                </div>
                {faqs.map((f, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-stone-900/70 border border-stone-800 space-y-1.5"
                  >
                    <div className="text-xs font-semibold text-[#c5a059] flex items-start gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                      <span>{f.q}</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed pl-5">
                      {f.a}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="p-3 bg-[#0a120e] border-t border-stone-800/80 flex items-center justify-between text-[11px] text-stone-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{t(lang, 'Armed Forces Public Intel', 'সশস্ত্র বাহিনীর সর্বজনীন তথ্য')}</span>
            </div>
            <button
              onClick={() => {
                // The old handler only opened the 3D tab and played a
                // sound — it never triggered the salute animation.
                setActiveTab('3d-avatar');
                playGuideAnimation('salute');
                soundEngine.playSaluteAcknowledge();
              }}
              className="text-[#c5a059] hover:underline cursor-pointer flex min-h-11 items-center gap-1 px-2 -mr-2"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t(lang, 'Salute', 'সালাম')}</span>
            </button>
          </div>
        </aside>
      )}
    </>
  );
};
