/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useLang, t } from './utils/i18n';
import { ShowcaseProvider, useShowcase } from './context/ShowcaseContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';

// Modals

// Views
import { DashboardView } from './views/DashboardView';


// Phase 8 performance: route/modal code-split. Dashboard + shell stay in the
// initial bundle; Three.js/Personnel and every other view load on demand.
const lazyNamed = <P extends object>(load: () => Promise<any>, name: string) => lazy(() => load().then((m) => ({ default: m[name] as React.ComponentType<P> })));
const ForcesView = lazyNamed(() => import('./views/ForcesView'), 'ForcesView');
const ForceDetailView = lazyNamed(() => import('./views/ForceDetailView'), 'ForceDetailView');
const RanksView = lazyNamed(() => import('./views/RanksView'), 'RanksView');
const PostsView = lazyNamed(() => import('./views/PostsView'), 'PostsView');
const UniformsView = lazyNamed(() => import('./views/UniformsView'), 'UniformsView');
const BadgesView = lazyNamed(() => import('./views/BadgesView'), 'BadgesView');
const EquipmentView = lazyNamed(() => import('./views/EquipmentView'), 'EquipmentView');
const CapabilitiesView = lazyNamed(() => import('./views/CapabilitiesView'), 'CapabilitiesView');
const CareersView = lazyNamed(() => import('./views/CareersView'), 'CareersView');
const CompareView = lazyNamed(() => import('./views/CompareView'), 'CompareView');
const FavoritesView = lazyNamed(() => import('./views/FavoritesView'), 'FavoritesView');
const AdminView = lazyNamed(() => import('./views/AdminView'), 'AdminView');
const AptitudeSimulator = lazyNamed<{ onClose: () => void }>(() => import('./components/AptitudeSimulator'), 'AptitudeSimulator');
const AboutView = lazyNamed(() => import('./views/AboutView'), 'AboutView');
const HistoryView = lazyNamed(() => import('./views/HistoryView'), 'HistoryView');
const ExploreView = lazyNamed(() => import('./views/ExploreView'), 'ExploreView');
const PersonnelView = lazyNamed(() => import('./views/PersonnelView'), 'PersonnelView');
const InstitutionsExplorerView = lazyNamed(() => import('./views/InstitutionsExplorerView'), 'InstitutionsExplorerView');
const MuseumArchiveGallery = lazyNamed(() => import('./components/MuseumArchiveGallery'), 'MuseumArchiveGallery');
const RankDetailModal = lazyNamed(() => import('./components/modals/RankDetailModal'), 'RankDetailModal');
const PostDetailModal = lazyNamed(() => import('./components/modals/PostDetailModal'), 'PostDetailModal');
const UniformViewerModal = lazyNamed(() => import('./components/modals/UniformViewerModal'), 'UniformViewerModal');
const BadgeDetailModal = lazyNamed(() => import('./components/modals/BadgeDetailModal'), 'BadgeDetailModal');
const EquipmentDetailModal = lazyNamed(() => import('./components/modals/EquipmentDetailModal'), 'EquipmentDetailModal');
const CareerDetailModal = lazyNamed(() => import('./components/modals/CareerDetailModal'), 'CareerDetailModal');
const ArchivalExhibitModal = lazyNamed(() => import('./components/modals/ArchivalExhibitModal'), 'ArchivalExhibitModal');
const GlobalSearchModal = lazyNamed(() => import('./components/GlobalSearchModal'), 'GlobalSearchModal');
const VirtualGuidePanel = lazyNamed(() => import('./components/VirtualGuidePanel'), 'VirtualGuidePanel');
const ViewFallback = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-stone-400" role="status">
    Loading… · লোড হচ্ছে…
  </div>
);

const MainContent: React.FC = () => {
  const { activeView, setActiveView, hasLocalChanges, resetAllData,
    setSelectedRank, setSelectedPost, setSelectedUniform, setSelectedBadge,
    setSelectedEquipment, setSelectedCareer, setSelectedExhibit,
    selectedRank, selectedPost, selectedUniform, selectedBadge,
    selectedEquipment, selectedCareer, selectedExhibit, isSearchOpen, setIsSearchOpen } = useShowcase();
  const lang = useLang();
  // Escape closes any open detail modal (search + rank use ModalShell too).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setSelectedRank(null); setSelectedPost(null); setSelectedUniform(null);
      setSelectedBadge(null); setSelectedEquipment(null); setSelectedCareer(null);
      setSelectedExhibit(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Search modal is code-split and mounts only when open, so the shortcut
  // lives in the shell (Phase 8 performance).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setIsSearchOpen(!isSearchOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  return (
    <div className="min-h-screen bg-[#060907] text-stone-100 flex flex-col font-sans selection:bg-[#c5a059]/30 selection:text-white">
      {/* Top Bar */}
      <Navbar />

      {/* Main Workspace: Sidebar + Viewport */}
      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar isCollapsed={sidebarCollapsed} setIsCollapsed={setSidebarCollapsed} />

        {/* Viewport Content */}
        <main id="app-main" className="flex-1 overflow-y-auto pb-16 xl:pb-0">
          {hasLocalChanges && activeView !== 'admin' && (
            <div className="mx-4 sm:mx-6 lg:mx-8 mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-700/60 bg-amber-950/40 px-3 py-2 text-[11px] text-amber-200">
              <span>{t(lang, 'Local changes on this device are active — the published catalogue may differ here.', 'এই ডিভাইসে স্থানীয় পরিবর্তন চালু আছে — প্রকাশিত তালিকা এখানে ভিন্ন হতে পারে।')}</span>
              <button onClick={resetAllData} className="underline font-semibold cursor-pointer">
                {t(lang, 'Restore published catalogue', 'প্রকাশিত তালিকা ফিরিয়ে আনুন')}
              </button>
            </div>
          )}
          <Suspense fallback={<ViewFallback />}>
          {activeView === 'dashboard' && <DashboardView />}
          {activeView === 'archive' && <MuseumArchiveGallery />}
          {activeView === 'forces' && <ForcesView />}
          {activeView === 'force-detail' && <ForceDetailView />}
          {activeView === 'ranks' && <RanksView />}
          {activeView === 'posts' && <PostsView />}
          {activeView === 'uniforms' && <UniformsView />}
          {activeView === 'badges' && <BadgesView />}
          {activeView === 'equipment' && <EquipmentView />}
          {activeView === 'capabilities' && <CapabilitiesView />}
          {activeView === 'careers' && <CareersView />}
          {activeView === 'simulator' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
              <AptitudeSimulator onClose={() => setActiveView('careers')} />
            </div>
          )}
          {activeView === 'compare' && <CompareView />}
          {activeView === 'favorites' && <FavoritesView />}
          {activeView === 'admin' && <AdminView />}
          {activeView === 'about' && <AboutView />}
          {activeView === 'history' && <HistoryView />}
          {activeView === 'explore' && <ExploreView />}
          {activeView === 'personnel' && <PersonnelView />}
          {activeView === 'institutions' && <InstitutionsExplorerView />}
          </Suspense>

          {/* Footer */}
          <footer className="border-t border-stone-800/80 bg-[#050806] py-10 px-4 sm:px-6 lg:px-8 mt-16 text-xs text-stone-400">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <div className="text-sm font-bold text-stone-200 font-display">
                  GO BD <span className="text-[#c5a059]">ARMY</span>
                </div>
                <p className="text-stone-500">
                  {t(lang, 'Interactive Bangladesh Armed Forces showcase & encyclopedia. Verified public information.', 'বাংলাদেশ সশস্ত্র বাহিনীর ইন্টারঅ্যাক্টিভ শোকেস ও বিশ্বকোষ। যাচাই করা সর্বজনীন তথ্য।')}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 text-stone-400">
                <button
                  onClick={() => setActiveView('archive')}
                  className="hover:text-stone-200 cursor-pointer text-[#c5a059]"
                >
                  {t(lang, 'Museum & Archive', 'জাদুঘর ও আর্কাইভ')}
                </button>
                <button
                  onClick={() => setActiveView('forces')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'Forces', 'বাহিনী')}
                </button>
                <button
                  onClick={() => setActiveView('ranks')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'Ranks', 'পদমর্যাদা')}
                </button>
                <button
                  onClick={() => setActiveView('equipment')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'Equipment', 'সরঞ্জাম')}
                </button>
                <button
                  onClick={() => setActiveView('capabilities')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'Capabilities', 'সক্ষমতা')}
                </button>
                <button
                  onClick={() => setActiveView('history')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'History', 'ইতিহাস')}
                </button>
                <button
                  onClick={() => setActiveView('explore')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'Explore', 'ঘুরে দেখুন')}
                </button>
                <button
                  onClick={() => setActiveView('about')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'About & FAQ', 'সম্পর্কে ও প্রশ্নোত্তর')}
                </button>
                <button
                  onClick={() => setActiveView('careers')}
                  className="hover:text-stone-200 cursor-pointer"
                >
                  {t(lang, 'Careers', 'ক্যারিয়ার')}
                </button>
              </div>
            </div>

            <div className="max-w-7xl mx-auto pt-6 mt-6 border-t border-stone-900 text-center text-stone-600 text-[11px] font-mono">
              {t(lang, 'Go BD Army · Bangladesh Armed Forces Guide · Independent educational showcase, not an official source. Verify facts against official sources.', 'Go BD Army · বাংলাদেশ সশস্ত্র বাহিনী গাইড · স্বাধীন শিক্ষামূলক শোকেস, অফিসিয়াল উৎস নয়। তথ্য অফিসিয়াল উৎসে যাচাই করুন।')}
            </div>
          </footer>
        </main>
      </div>

      {/* Global Modals & Dialogs */}
      <Suspense fallback={null}>
        {selectedRank && <RankDetailModal />}
        {selectedPost && <PostDetailModal />}
        {selectedUniform && <UniformViewerModal />}
        {selectedBadge && <BadgeDetailModal />}
        {selectedEquipment && <EquipmentDetailModal />}
        {selectedCareer && <CareerDetailModal />}
        {selectedExhibit && <ArchivalExhibitModal />}
        {isSearchOpen && <GlobalSearchModal />}
      </Suspense>

      {/* 3D Army Guide Commander Virtual Assistant */}
      <Suspense fallback={null}><VirtualGuidePanel /></Suspense>

      {/* Floating Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ShowcaseProvider>
      <MainContent />
    </ShowcaseProvider>
  );
}
