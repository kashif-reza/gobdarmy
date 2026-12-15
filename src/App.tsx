/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useLang, t } from './utils/i18n';
import { ShowcaseProvider, useShowcase } from './context/ShowcaseContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { GlobalSearchModal } from './components/GlobalSearchModal';

// Modals
import { RankDetailModal } from './components/modals/RankDetailModal';
import { PostDetailModal } from './components/modals/PostDetailModal';
import { UniformViewerModal } from './components/modals/UniformViewerModal';
import { BadgeDetailModal } from './components/modals/BadgeDetailModal';
import { EquipmentDetailModal } from './components/modals/EquipmentDetailModal';
import { CareerDetailModal } from './components/modals/CareerDetailModal';
import { ArchivalExhibitModal } from './components/modals/ArchivalExhibitModal';

// Views
import { DashboardView } from './views/DashboardView';
import { ForcesView } from './views/ForcesView';
import { ForceDetailView } from './views/ForceDetailView';
import { RanksView } from './views/RanksView';
import { PostsView } from './views/PostsView';
import { UniformsView } from './views/UniformsView';
import { BadgesView } from './views/BadgesView';
import { EquipmentView } from './views/EquipmentView';
import { CapabilitiesView } from './views/CapabilitiesView';
import { CareersView } from './views/CareersView';
import { CompareView } from './views/CompareView';
import { FavoritesView } from './views/FavoritesView';
import { AdminView } from './views/AdminView';
import { AptitudeSimulator } from './components/AptitudeSimulator';
import { AboutView } from './views/AboutView';
import { HistoryView } from './views/HistoryView';
import { ExploreView } from './views/ExploreView';
import { PersonnelView } from './views/PersonnelView';
import { MuseumArchiveGallery } from './components/MuseumArchiveGallery';
import { VirtualGuidePanel } from './components/VirtualGuidePanel';

const MainContent: React.FC = () => {
  const { activeView, setActiveView, hasLocalChanges, resetAllData,
    setSelectedRank, setSelectedPost, setSelectedUniform, setSelectedBadge,
    setSelectedEquipment, setSelectedCareer, setSelectedExhibit } = useShowcase();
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

  return (
    <div className="min-h-screen bg-[#060907] text-stone-100 flex flex-col font-sans selection:bg-[#c5a059]/30 selection:text-white">
      {/* Top Bar */}
      <Navbar />

      {/* Main Workspace: Sidebar + Viewport */}
      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar isCollapsed={sidebarCollapsed} setIsCollapsed={setSidebarCollapsed} />

        {/* Viewport Content */}
        <main id="app-main" className="flex-1 overflow-y-auto">
          {hasLocalChanges && activeView !== 'admin' && (
            <div className="mx-4 sm:mx-6 lg:mx-8 mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-700/60 bg-amber-950/40 px-3 py-2 text-[11px] text-amber-200">
              <span>{t(lang, 'Local changes on this device are active — the published catalogue may differ here.', 'এই ডিভাইসে স্থানীয় পরিবর্তন চালু আছে — প্রকাশিত তালিকা এখানে ভিন্ন হতে পারে।')}</span>
              <button onClick={resetAllData} className="underline font-semibold cursor-pointer">
                {t(lang, 'Restore published catalogue', 'প্রকাশিত তালিকা ফিরিয়ে আনুন')}
              </button>
            </div>
          )}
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
      <RankDetailModal />
      <PostDetailModal />
      <UniformViewerModal />
      <BadgeDetailModal />
      <EquipmentDetailModal />
      <CareerDetailModal />
      <ArchivalExhibitModal />
      <GlobalSearchModal />

      {/* 3D Army Guide Commander Virtual Assistant */}
      <VirtualGuidePanel />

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
