import React from 'react';
import { useShowcase, ViewSection } from '../context/ShowcaseContext';
import { useLang, t } from '../utils/i18n';
import {
  LayoutDashboard,
  Shield,
  Award,
  Users,
  Shirt,
  Plane,
  Globe2,
  Compass,
  SlidersHorizontal,
  Bookmark,
  History,
  ChevronLeft,
  ChevronRight,
  Info,
  Anchor,
  Timer,
  Camera,
  UserCheck, Radar } from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed }) => {
  const {
    activeView,
    setActiveView,
    selectedForceId,
    navigateToForce,
    favorites,
    compareItems,
  } = useShowcase();

  const lang = useLang();
  const handleForceClick = (forceId: string) => {
    navigateToForce(forceId);
  };

  return (
    <aside
      className={`hidden xl:flex flex-col border-r border-stone-800/80 bg-[#060a08]/95 backdrop-blur-md transition-all duration-300 z-30 shrink-0 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Collapse Toggle Bar */}
      <div className="flex items-center justify-between p-3 border-b border-stone-800/80 text-stone-400">
        {!isCollapsed && (
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
            {t(lang, 'Showcase Modules', 'শোকেস বিভাগ')}
          </span>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer ml-auto"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav Links */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1 scrollbar-none">
        {/* Main Dashboard */}
        <button
          onClick={() => setActiveView('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'dashboard'
              ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
              : 'text-stone-300 hover:bg-stone-900 hover:text-white'
          }`}
          title="Command Dashboard"
        >
          <LayoutDashboard className="w-4 h-4 text-emerald-400 shrink-0" />
          {!isCollapsed && <span>{t(lang, 'Dashboard', 'ড্যাশবোর্ড')}</span>}
        </button>

        {/* 3D Army Guide Commander */}
        <button
          onClick={() => {
            if (activeView !== 'dashboard') {
              setActiveView('dashboard');
              setTimeout(() => {
                const el = document.getElementById('army-guide-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 120);
            } else {
              const el = document.getElementById('army-guide-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer text-stone-300 hover:bg-stone-900 hover:text-white"
          title="3D Army Guide — Commander Tanvir"
        >
          <div className="flex items-center gap-3">
            <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            {!isCollapsed && <span>{t(lang, 'Army Guide 3D', 'আর্মি গাইড 3D')}</span>}
          </div>
          {!isCollapsed && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono border border-emerald-800/60 font-bold">
              3D
            </span>
          )}
        </button>

        {/* Cinematic Personnel Experience */}
        <button
          onClick={() => setActiveView('personnel')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'personnel'
              ? 'bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/60 font-semibold'
              : 'text-stone-300 hover:bg-stone-900 hover:text-white'
          }`}
          title="Cinematic Personnel Experience — Army, Navy, Air Force characters"
        >
          <div className="flex items-center gap-3">
            <Users className="w-4 h-4 text-[#c5a059] shrink-0" />
            {!isCollapsed && <span>{t(lang, 'Personnel Experience', 'পার্সোনেল অভিজ্ঞতা')}</span>}
          </div>
          {!isCollapsed && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-950 text-[#c5a059] font-mono border border-amber-800/60 font-bold">
              NEW
            </span>
          )}
        </button>

        {/* Eyes in the Sky 2.0 */}
        <button
          onClick={() => setActiveView('eyes-in-the-sky')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'eyes-in-the-sky'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-400/60 font-semibold'
              : 'text-stone-300 hover:bg-stone-900 hover:text-white'
          }`}
          title="Eyes in the Sky — radar & surveillance explorer"
        >
          <div className="flex items-center gap-3">
            <Radar className="w-4 h-4 text-teal-300 shrink-0" />
            {!isCollapsed && <span>{t(lang, 'Eyes in the Sky', 'আকাশের চোখ')}</span>}
          </div>
          {!isCollapsed && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-950 text-teal-300 font-mono border border-teal-800/60 font-bold">
              2.0
            </span>
          )}
        </button>

        {/* Historical Archive & Museum Gallery */}
        <button
          onClick={() => setActiveView('archive')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'archive'
              ? 'bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/60 font-semibold'
              : 'text-stone-300 hover:bg-stone-900 hover:text-white'
          }`}
          title="Bangladesh Military Museum & Historical Archive"
        >
          <div className="flex items-center gap-3">
            <Camera className="w-4 h-4 text-[#c5a059] shrink-0" />
            {!isCollapsed && <span>{t(lang, 'Museum & Archive', 'জাদুঘর ও আর্কাইভ')}</span>}
          </div>
          {!isCollapsed && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-950 text-[#c5a059] font-mono border border-amber-800/60 font-bold">
              28 PICS
            </span>
          )}
        </button>

        {/* Forces Group */}
        <div className="pt-3 pb-1">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-mono text-stone-500 uppercase tracking-wider">
              {t(lang, 'Forces & Services', 'বাহিনী ও সেবা')}
            </div>
          )}
          <div className="space-y-0.5 mt-1">
            <button
              onClick={() => handleForceClick('army')}
              className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'force-detail' && selectedForceId === 'army'
                  ? 'bg-emerald-950 text-emerald-300 font-semibold border border-emerald-800/50'
                  : 'text-stone-400 hover:bg-stone-900 hover:text-stone-200'
              }`}
              title="Bangladesh Army"
            >
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              {!isCollapsed && <span className="truncate">{t(lang, 'Bangladesh Army', 'বাংলাদেশ সেনাবাহিনী')}</span>}
            </button>

            <button
              onClick={() => handleForceClick('navy')}
              className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'force-detail' && selectedForceId === 'navy'
                  ? 'bg-sky-950 text-sky-300 font-semibold border border-sky-800/50'
                  : 'text-stone-400 hover:bg-stone-900 hover:text-stone-200'
              }`}
              title="Bangladesh Navy"
            >
              <Anchor className="w-4 h-4 text-sky-400 shrink-0" />
              {!isCollapsed && <span className="truncate">{t(lang, 'Bangladesh Navy', 'বাংলাদেশ নৌবাহিনী')}</span>}
            </button>

            <button
              onClick={() => handleForceClick('air-force')}
              className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'force-detail' && selectedForceId === 'air-force'
                  ? 'bg-indigo-950 text-indigo-300 font-semibold border border-indigo-800/50'
                  : 'text-stone-400 hover:bg-stone-900 hover:text-stone-200'
              }`}
              title="Bangladesh Air Force"
            >
              <Plane className="w-4 h-4 text-indigo-400 shrink-0" />
              {!isCollapsed && <span className="truncate">{t(lang, 'Bangladesh Air Force', 'বাংলাদেশ বিমান বাহিনী')}</span>}
            </button>
          </div>
        </div>

        {/* Catalogs Group */}
        <div className="pt-3 pb-1">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-mono text-stone-500 uppercase tracking-wider">
              {t(lang, 'Catalogs & Explorer', 'তালিকা ও অন্বেষণ')}
            </div>
          )}
          <div className="space-y-0.5 mt-1">
            <button
              onClick={() => setActiveView('ranks')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'ranks'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Rank Explorer"
            >
              <Award className="w-4 h-4 text-[#c5a059] shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Rank Explorer', 'পদমর্যাদা')}</span>}
            </button>

            <button
              onClick={() => setActiveView('posts')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'posts'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Posts & Roles"
            >
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Posts & Roles', 'পদ ও দায়িত্ব')}</span>}
            </button>

            <button
              onClick={() => setActiveView('uniforms')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'uniforms'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Uniform Explorer"
            >
              <Shirt className="w-4 h-4 text-sky-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Uniforms', 'ইউনিফর্ম')}</span>}
            </button>

            <button
              onClick={() => setActiveView('badges')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'badges'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Badges & Insignia"
            >
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Badges & Insignia', 'ব্যাজ ও পদক')}</span>}
            </button>

            <button
              onClick={() => setActiveView('equipment')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'equipment'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Equipment Explorer"
            >
              <Plane className="w-4 h-4 text-indigo-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Equipment & Fleet', 'সরঞ্জাম ও নৌবহর')}</span>}
            </button>

            <button
              onClick={() => setActiveView('capabilities')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'capabilities'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Strategic Capabilities"
            >
              <Globe2 className="w-4 h-4 text-teal-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Capabilities', 'সক্ষমতা')}</span>}
            </button>

            <button
              onClick={() => setActiveView('history')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'history'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="History of the Armed Forces"
            >
              <History className="w-4 h-4 text-[#c5a059] shrink-0" />
              {!isCollapsed && <span>{t(lang, 'History', 'ইতিহাস')}</span>}
            </button>

            <button
              onClick={() => setActiveView('careers')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'careers'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Career & ISSB Explorer"
            >
              <Compass className="w-4 h-4 text-rose-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'Careers & ISSB', 'ক্যারিয়ার ও ISSB')}</span>}
            </button>

            <button
              onClick={() => setActiveView('simulator')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'simulator'
                  ? 'bg-rose-950/80 text-rose-200 border border-rose-700 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="ISSB Exam Simulator (Real-Time)"
            >
              <div className="flex items-center gap-3">
                <Timer className="w-4 h-4 text-rose-400 shrink-0" />
                {!isCollapsed && <span>{t(lang, 'Exam Simulator', 'পরীক্ষা সিমুলেটর')}</span>}
              </div>
              {!isCollapsed && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-mono border border-rose-800/60">
                  LIVE
                </span>
              )}
            </button>
          </div>
        </div>

        <button
          onClick={() => setActiveView('explore')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'explore'
              ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
              : 'text-stone-300 hover:bg-stone-900 hover:text-white'
          }`}
          title="Explore — complete guide, training directory, glossary"
        >
          <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
          {!isCollapsed && <span>{t(lang, 'Explore / Complete Guide', 'ঘুরে দেখুন / সম্পূর্ণ গাইড')}</span>}
        </button>

        {/* Workbench & Tools */}
        <div className="pt-3 pb-1 border-t border-stone-800/80">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-mono text-stone-500 uppercase tracking-wider">
              {t(lang, 'Workbench', 'ওয়ার্কবেঞ্চ')}
            </div>
          )}
          <div className="space-y-0.5 mt-1">
            <button
              onClick={() => setActiveView('compare')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'compare'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Comparison Matrix"
            >
              <div className="flex items-center gap-3">
                <SlidersHorizontal className="w-4 h-4 text-[#c5a059] shrink-0" />
                {!isCollapsed && <span>{t(lang, 'Compare', 'তুলনা')}</span>}
              </div>
              {compareItems.length > 0 && !isCollapsed && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#c5a059] text-stone-950 font-bold">
                  {compareItems.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveView('favorites')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'favorites'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-300 hover:bg-stone-900 hover:text-white'
              }`}
              title="Saved Favorites"
            >
              <div className="flex items-center gap-3">
                <Bookmark className="w-4 h-4 text-emerald-400 shrink-0" />
                {!isCollapsed && <span>{t(lang, 'Favorites', 'পছন্দের তালিকা')}</span>}
              </div>
              {favorites.length > 0 && !isCollapsed && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500 text-stone-950 font-bold">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveView('about')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                activeView === 'about'
                  ? 'bg-emerald-950 text-[#c5a059] border border-emerald-700/60 font-semibold'
                  : 'text-stone-400 hover:bg-stone-900 hover:text-stone-200'
              }`}
              title="About, FAQ & Privacy"
              aria-label="About, frequently asked questions and privacy"
            >
              <Info className="w-4 h-4 text-stone-400 shrink-0" />
              {!isCollapsed && <span>{t(lang, 'About & FAQ', 'সম্পর্কে ও প্রশ্নোত্তর')}</span>}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
